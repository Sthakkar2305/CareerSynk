const express = require("express");
const { userAuth } = require("../middlewares/auth");
const Chat = require("../models/chat");
const { getAcceptedConnection } = require("../services/chatAccess");

const chatRouter = express.Router();

chatRouter.get("/chat/:targetUserId", userAuth, async (req, res) => {
  const userId = req.user._id;
  const { targetUserId } = req.params;

  try {
    await getAcceptedConnection({ currentUserId: userId, targetUserId });

    let chat = await Chat.findOne({
      participants: { $all: [userId, targetUserId] },
    }).populate({
      path: "messages.senderId",
      select: "firstName lastName photoUrl",
    });
    
    if (!chat) {
      chat = new Chat({
        participants: [userId, targetUserId],
        messages: [],
      });
      await chat.save();
    }

    res.json(chat);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = chatRouter;
