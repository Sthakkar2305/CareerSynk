const express = require("express");
const { userAuth } = require("../middlewares/auth");
const ConnectionRequest = require("../models/connectionRequest");
const User = require("../models/user");
const userRouter = express.Router();

const USER_SAFE_DATA =
  "firstName lastName photoUrl about skills gender age isPremium lastSeen isOnline resume";

userRouter.get("/user/requests/received", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;
    const connectionRequest = await ConnectionRequest.find({
      toUserId: loggedInUser._id,
      status: "interested",
    }).populate("fromUserId", USER_SAFE_DATA);
    
    res.json({
      message: "Data Fetched Successfully",
      data: connectionRequest,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

userRouter.get("/user/connections", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;

    const connectionRequest = await ConnectionRequest.find({
      $or: [
        { toUserId: loggedInUser._id, status: "accepted" },
        { fromUserId: loggedInUser._id, status: "accepted" },
      ],
    })
      .populate("fromUserId", USER_SAFE_DATA)
      .populate("toUserId", USER_SAFE_DATA);

    const data = connectionRequest
      .map((row) => {
        if (!row.fromUserId || !row.toUserId) {
          return null;
        }

        if (row.fromUserId._id.toString() === loggedInUser._id.toString()) {
          return row.toUserId;
        }

        return row.fromUserId;
      })
      .filter(Boolean);

    res.json({
      message: "Data Fetched Successfully",
      data: data,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

userRouter.get("/feed", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = page * limit - limit;

    const connectionRequests = await ConnectionRequest.find({
      $or: [{ fromUserId: loggedInUser._id }, { toUserId: loggedInUser._id }],
    }).select("fromUserId toUserId");

    const hideUserFromFeed = new Set();
    connectionRequests.forEach((req) => {
      hideUserFromFeed.add(req.fromUserId.toString());
      hideUserFromFeed.add(req.toUserId.toString());
    });

    const users = await User.find({
      $and: [
        { _id: { $nin: Array.from(hideUserFromFeed) } },
        { _id: { $ne: loggedInUser._id } },
      ],
    })
      .select(USER_SAFE_DATA)
      .skip(skip)
      .limit(limit)
      .lean();

    const userSkills = (loggedInUser.skills || []).map(s => s.toLowerCase());

    const sortedUsers = users.map(user => {
      const targetSkills = (user.skills || []).map(s => s.toLowerCase());
      const commonSkills = userSkills.filter(skill => targetSkills.includes(skill));
      
      return { ...user, matchCount: commonSkills.length };
    }).sort((a, b) => b.matchCount - a.matchCount);

    res.json({
      message: "Data Fetched Successfully",
      user: sortedUsers,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

userRouter.get("/find/user/:targetUserId", userAuth, async (req, res) => {
  try {
    const { targetUserId } = req.params;
    const user = await User.findById(targetUserId).select(USER_SAFE_DATA);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({
      message: "Data Fetched Successfully",
      user,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = userRouter;
