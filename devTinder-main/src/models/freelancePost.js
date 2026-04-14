const mongoose = require("mongoose");

const freelancePostSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    budget: {
      type: String,
      default: "",
      trim: true,
      maxlength: 40,
    },
    timeline: {
      type: String,
      default: "",
      trim: true,
      maxlength: 60,
    },
    skills: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("FreelancePost", freelancePostSchema);
