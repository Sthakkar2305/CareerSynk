const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    provider: {
      type: String,
      enum: ["stripe"],
      default: "stripe",
    },
    stripeSessionId: {
      type: String,
      index: true,
      sparse: true,
    },
    stripePaymentIntentId: {
      type: String,
      default: null,
    },
    membershipType: {
      type: String,
      enum: ["silver", "gold"],
      required: true,
    },
    paymentID: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      required: true,
      enum: ["created", "paid", "failed", "cancelled"],
    },
    orderId: {
      type: String,
      default: null,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      required: true,
    },
    receipt: {
      type: String,
      default: null,
    },
    checkoutUrl: {
      type: String,
      default: null,
    },
    notes: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    providerPayload: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

paymentSchema.index({ userId: 1, stripeSessionId: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model("Payment", paymentSchema);
