const express = require("express");
const stripe = require("../utils/stripe");
const User = require("../models/user");
const Payment = require("../models/payment");
const { userAuth } = require("../middlewares/auth");
const {
  MEMBERSHIP_PRICING,
  applyPremiumMembership,
  isValidMembershipType,
} = require("../services/paymentService");

const paymentRouter = express.Router();

const getPaymentUpsert = (session) => ({
  userId: session.metadata.userId,
  provider: "stripe",
  stripeSessionId: session.id,
  stripePaymentIntentId:
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id || null,
  membershipType: session.metadata.membershipType,
  status: session.payment_status === "paid" ? "paid" : "created",
  amount: session.amount_total ?? MEMBERSHIP_PRICING[session.metadata.membershipType],
  currency: session.currency || "inr",
  orderId: session.id,
  receipt: session.id,
  checkoutUrl: session.url || null,
  notes: {
    emailId: session.customer_details?.email || session.customer_email || null,
    membershipType: session.metadata.membershipType,
  },
  providerPayload: {
    customerEmail: session.customer_email || null,
    paymentStatus: session.payment_status,
  },
});

const finalizeStripeCheckout = async (session) => {
  if (session.payment_status !== "paid") {
    throw new Error("Payment not completed");
  }

  const userId = session.metadata?.userId;
  const membershipType = session.metadata?.membershipType;

  if (!userId || !isValidMembershipType(membershipType)) {
    throw new Error("Invalid Stripe session metadata");
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new Error("User not found");
  }

  applyPremiumMembership(user, membershipType);

  const paymentData = getPaymentUpsert(session);

  await Promise.all([
    user.save(),
    Payment.findOneAndUpdate(
      { stripeSessionId: session.id },
      paymentData,
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ),
  ]);

  return user;
};

// ===========================
// CREATE CHECKOUT SESSION
// ===========================

paymentRouter.post("/payment/create", userAuth, async (req, res) => {
  try {
    const { membershipType } = req.body;
    const user = req.user;

    if (!isValidMembershipType(membershipType)) {
      return res.status(400).json({ message: "Invalid membership type" });
    }

    const price = MEMBERSHIP_PRICING[membershipType];

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: user.emailId,
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: { name: "CareerSync Premium" },
            unit_amount: price,
          },
          quantity: 1,
        },
      ],
      metadata: {
        userId: user._id.toString(),
        membershipType,
      },
      client_reference_id: user._id.toString(),
      success_url: `${process.env.CLIENT_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/premium`,
    });

    await Payment.findOneAndUpdate(
      { stripeSessionId: session.id },
      getPaymentUpsert(session),
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.json({
      checkoutUrl: session.url,
      sessionId: session.id,
    });
  } catch (error) {
    console.error("Stripe Error:", error.message);
    res.status(500).json({ message: error.message });
  }
});

// ===========================
// VERIFY CURRENT PREMIUM STATUS
// ===========================

paymentRouter.get("/premium/verify", userAuth, async (req, res) => {
  try {
    const user = req.user;
    await user.checkMembershipExpiration();
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===========================
// VERIFY CHECKOUT SESSION
// ===========================

paymentRouter.post("/payment/verify-session", userAuth, async (req, res) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({ message: "sessionId is required" });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["payment_intent"],
    });

    if (session.metadata?.userId !== req.user._id.toString()) {
      return res.status(403).json({ message: "This checkout session does not belong to you" });
    }

    const user = await finalizeStripeCheckout(session);

    res.json({ user });
  } catch (error) {
    console.error("Verify Session Error:", error);
    res.status(500).json({ message: error.message });
  }
});

const stripeWebhookHandler = async (req, res) => {
  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    return res.status(503).json({ message: "Stripe webhook secret is not configured" });
  }

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      req.headers["stripe-signature"],
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    console.error("Stripe webhook signature error:", error.message);
    return res.status(400).send(`Webhook Error: ${error.message}`);
  }

  try {
    if (event.type === "checkout.session.completed") {
      await finalizeStripeCheckout(event.data.object);
    }

    res.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook processing error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  paymentRouter,
  stripeWebhookHandler,
};
