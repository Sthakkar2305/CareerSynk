const User = require("../models/user");
const ConnectionRequest = require("../models/connectionRequest");

const getAcceptedConnection = async ({
  currentUserId,
  targetUserId,
  UserModel = User,
  ConnectionRequestModel = ConnectionRequest,
}) => {
  if (!currentUserId || !targetUserId) {
    throw new Error("Both users are required to open chat.");
  }

  if (currentUserId.toString() === targetUserId.toString()) {
    throw new Error("You cannot chat with yourself.");
  }

  const [currentUser, targetUser, connection] = await Promise.all([
    UserModel.findById(currentUserId).select("firstName lastName isPremium"),
    UserModel.findById(targetUserId).select(
      "firstName lastName isPremium isOnline lastSeen photoUrl"
    ),
    ConnectionRequestModel.findOne({
      $or: [
        { fromUserId: currentUserId, toUserId: targetUserId },
        { fromUserId: targetUserId, toUserId: currentUserId },
      ],
      status: "accepted",
    }),
  ]);

  if (!currentUser || !targetUser) {
    throw new Error("User not found.");
  }

  if (!connection) {
    throw new Error("You can only chat with accepted connections.");
  }

  if (!currentUser.isPremium || !targetUser.isPremium) {
    throw new Error("Chat is available only for premium members.");
  }

  return { currentUser, targetUser, connection };
};

module.exports = {
  getAcceptedConnection,
};
