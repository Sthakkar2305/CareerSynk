const socket = require("socket.io");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const Chat = require("../models/chat");
const User = require("../models/user");
const parseCookies = require("./parseCookies");
const { getAcceptedConnection } = require("../services/chatAccess");

const getSecretRoomId = (userId, targetUserId) => {
  return crypto
    .createHash("sha256")
    .update([userId, targetUserId].sort().join("$"))
    .digest("hex");
};

const initializeSocket = (server) => {
  const io = socket(server, {
    cors: {
      origin: [
        "https://devtinder-web.vercel.app",
        "https://devtinder-dhruv.vercel.app",
        "http://localhost:5173",
      ],
      credentials: true,
    },
  });

  io.use(async (socketConnection, next) => {
    try {
      const cookies = parseCookies(socketConnection.handshake.headers.cookie || "");
      const token = cookies.token;

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decodedMessage = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decodedMessage._id).select(
        "firstName lastName photoUrl isPremium isOnline lastSeen"
      );

      if (!user) {
        return next(new Error("Authentication required"));
      }

      socketConnection.user = user;
      next();
    } catch (error) {
      next(new Error("Authentication required"));
    }
  });

  io.on("connection", (socket) => {
    let currentUserId = socket.user._id.toString();
    let currentRoomId = null;

    // Join Chat
    socket.on("joinChat", async ({ targetUserId }) => {
      try {
        const { targetUser } = await getAcceptedConnection({
          currentUserId,
          targetUserId,
        });

        const roomId = getSecretRoomId(currentUserId, targetUserId);
        socket.join(roomId);

        currentRoomId = roomId;

        await User.findByIdAndUpdate(currentUserId, { isOnline: true, lastSeen: null });

        io.to(roomId).emit("userStatus", { userId: currentUserId, status: "online" });
        socket.emit("userStatus", {
          userId: targetUserId,
          status: targetUser.isOnline ? "online" : "offline",
          lastSeen: targetUser.lastSeen,
        });
      } catch (err) {
        socket.emit("connectionError", { message: err.message || "Failed to join chat." });
      }
    });

    // Send Message (Now with Photo Support)
    socket.on("sendMessage", async ({ targetUserId, text, fileData, fileType }) => {
      try {
        await getAcceptedConnection({ currentUserId, targetUserId });

        const roomId = getSecretRoomId(currentUserId, targetUserId);
        let chat = await Chat.findOne({
          participants: { $all: [currentUserId, targetUserId] },
        });

        if (!chat) {
          chat = new Chat({
            participants: [currentUserId, targetUserId],
            messages: [],
          });
        }

        const message = {
          senderId: currentUserId,
          text: text || "",
          fileData: fileData || null,
          fileType: fileType || null,
          createdAt: new Date(),
        };

        chat.messages.push(message);
        await chat.save();

        const messageData = {
          senderId: currentUserId,
          firstName: socket.user.firstName,
          lastName: socket.user.lastName,
          text: message.text,
          fileData: message.fileData,
          fileType: message.fileType,
          createdAt: message.createdAt,
          _id: message._id,
        };

        io.to(roomId).emit("messageReceived", messageData);
      } catch (err) {
        console.error("Error in sendMessage:", err);
        socket.emit("connectionError", {
          message: err.message || "Unable to send the message.",
        });
      }
    });

    // Disconnect
    socket.on("disconnect", async () => {
      if (currentUserId && currentRoomId) {
        const lastSeen = new Date();
        await User.findByIdAndUpdate(currentUserId, { isOnline: false, lastSeen });
        io.to(currentRoomId).emit("userStatus", { userId: currentUserId, status: "offline", lastSeen });
      }
    });
  });
};

module.exports = initializeSocket;
