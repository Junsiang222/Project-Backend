const express = require("express");
const router = express.Router();

const Stripe = require("stripe");
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

const Booking = require("../models/booking");

const dayjs = require("dayjs");
const customParseFormat = require("dayjs/plugin/customParseFormat");

dayjs.extend(customParseFormat);


// ======================================================
// Create Stripe Checkout Session
// ======================================================

router.post("/create-checkout-session/:bookingId", async (req, res) => {
  try {
    console.log("=================================");
    console.log("💳 Creating Stripe Checkout");
    console.log("Booking ID:", req.params.bookingId);

    console.log(
      "Stripe Key:",
      process.env.STRIPE_SECRET_KEY ? "Loaded ✅" : "Missing ❌"
    );

    console.log("Client URL:", process.env.CLIENT_URL);
    console.log("=================================");

    const booking = await Booking.findById(req.params.bookingId)
      .populate("court")
      .populate("user");

    console.log("Booking:", booking);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    console.log("Court:", booking.court);
    console.log("Court price:", booking.court?.price);
    console.log("Start time:", booking.startTime);
    console.log("End time:", booking.endTime);

    const start = dayjs(booking.startTime, "HH:mm");
    const end = dayjs(booking.endTime, "HH:mm");

    const hours = end.diff(start, "hour");

    const courtPrice = booking.court?.price ?? 0;

    const price = hours * courtPrice;

    console.log("Hours:", hours);
    console.log("Court price:", courtPrice);
    console.log("Final price:", price);

    if (price <= 0) {
      return res.status(400).json({
        message: "Invalid booking price",
        hours,
        courtPrice,
        price,
      });
    }

    if (!process.env.STRIPE_SECRET_KEY) {
      return res.status(500).json({
        message: "STRIPE_SECRET_KEY is missing",
      });
    }

    if (!process.env.CLIENT_URL) {
      return res.status(500).json({
        message: "CLIENT_URL is missing",
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],

      mode: "payment",

      line_items: [
        {
          price_data: {
            currency: "myr",

            product_data: {
              name: `${booking.court?.name || "Court"} - ${booking.date}`,
            },

            unit_amount: Math.round(price * 100),
          },

          quantity: 1,
        },
      ],

      success_url:
        `${process.env.CLIENT_URL}/payment/success` +
        `?session_id={CHECKOUT_SESSION_ID}`,

      cancel_url:
        `${process.env.CLIENT_URL}/payment/cancel` +
        `?bookingId=${booking._id}`,
    });

    console.log("Stripe Session Created:", session.id);

    booking.stripeSessionId = session.id;

    await booking.save();

    console.log("✅ Checkout session created successfully");

    res.status(200).json({
      url: session.url,
    });

  } catch (error) {
    console.error("=================================");
    console.error("❌ STRIPE CHECKOUT ERROR");
    console.error(error);
    console.error("Message:", error.message);
    console.error("=================================");

    res.status(500).json({
      message: "Failed to create checkout session",
      error: error.message,
    });
  }
});


// ======================================================
// Verify Payment
// ======================================================

router.get("/verify/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;

    console.log("=================================");
    console.log("🔍 Verifying Stripe Payment");
    console.log("Session ID:", sessionId);
    console.log("=================================");

    // --------------------------------------------------
    // Get Stripe Checkout Session
    // --------------------------------------------------

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    console.log("Stripe payment status:", session.payment_status);
    console.log("Stripe session status:", session.status);

    // --------------------------------------------------
    // Find booking using Stripe session ID
    // --------------------------------------------------

    const booking = await Booking.findOne({
      stripeSessionId: sessionId,
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found for this Stripe session",
      });
    }

    // --------------------------------------------------
    // Payment successful
    // --------------------------------------------------

    if (session.payment_status === "paid") {

      booking.status = "paid";

      await booking.save();

      console.log("✅ Payment successful");
      console.log("Booking status changed to PAID");

      // --------------------------------------------------
      // Create notifications
      // --------------------------------------------------

      try {
        const Notification = require("../models/notification");

        const populatedBooking = await booking.populate("court", "name");

        const message =
          `Payment successful for ${populatedBooking.court.name} ` +
          `on ${booking.date} ` +
          `(${booking.startTime} - ${booking.endTime})`;

        // Notification for user
        await Notification.create({
          recipient: booking.user,
          booking: booking._id,
          type: "booking_paid",
          message,
        });

        // Notification for admin
        await Notification.create({
          forAdmin: true,
          booking: booking._id,
          type: "booking_paid",
          message: `New paid booking: ${message}`,
        });

        console.log("🔔 Notifications created");

      } catch (notificationError) {

        console.error(
          "⚠️ Notification creation failed:",
          notificationError.message
        );

        // Notification failure should NOT make payment fail
      }

    } else {

      booking.status = "failed";

      await booking.save();

      console.log("❌ Payment not completed");
    }

    // --------------------------------------------------
    // Return updated booking
    // --------------------------------------------------

    res.status(200).json(booking);

  } catch (error) {

    console.error("=================================");
    console.error("❌ VERIFY PAYMENT ERROR");
    console.error(error);
    console.error("=================================");

    res.status(500).json({
      message: "Failed to verify payment",
      error: error.message,
    });
  }
});


// ======================================================
// Export Router
// ======================================================

module.exports = router;