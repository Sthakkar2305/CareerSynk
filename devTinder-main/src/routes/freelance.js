const express = require("express");
const { userAuth } = require("../middlewares/auth");
const FreelancePost = require("../models/freelancePost");

const freelanceRouter = express.Router();

const POST_SAFE_USER_DATA =
  "firstName lastName photoUrl about skills isPremium resume";

freelanceRouter.get("/freelance-posts", userAuth, async (req, res) => {
  try {
    const posts = await FreelancePost.find({})
      .populate("userId", POST_SAFE_USER_DATA)
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      message: "Freelance posts fetched successfully",
      data: posts,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

freelanceRouter.post("/freelance-posts", userAuth, async (req, res) => {
  try {
    const { title, description, budget = "", timeline = "", skills = [] } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res
        .status(400)
        .json({ message: "Title and description are required" });
    }

    if (!Array.isArray(skills) || skills.length > 8) {
      return res
        .status(400)
        .json({ message: "Please add up to 8 relevant skills" });
    }

    const post = await FreelancePost.create({
      userId: req.user._id,
      title: title.trim(),
      description: description.trim(),
      budget: budget.trim(),
      timeline: timeline.trim(),
      skills: skills
        .map((skill) => String(skill || "").trim())
        .filter(Boolean)
        .slice(0, 8),
    });

    const populatedPost = await FreelancePost.findById(post._id)
      .populate("userId", POST_SAFE_USER_DATA)
      .lean();

    res.status(201).json({
      message: "Freelance post created successfully",
      data: populatedPost,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = freelanceRouter;
