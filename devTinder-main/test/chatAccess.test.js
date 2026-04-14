const test = require("node:test");
const assert = require("node:assert/strict");

const { getAcceptedConnection } = require("../src/services/chatAccess");

const createUserModel = (users) => ({
  findById(userId) {
    return {
      async select() {
        return users[userId] || null;
      },
    };
  },
});

const createConnectionModel = (connection) => ({
  async findOne() {
    return connection;
  },
});

test("getAcceptedConnection allows accepted premium users", async () => {
  const result = await getAcceptedConnection({
    currentUserId: "user-1",
    targetUserId: "user-2",
    UserModel: createUserModel({
      "user-1": { _id: "user-1", isPremium: true, firstName: "Ana" },
      "user-2": { _id: "user-2", isPremium: true, firstName: "Sam" },
    }),
    ConnectionRequestModel: createConnectionModel({ status: "accepted" }),
  });

  assert.equal(result.currentUser.firstName, "Ana");
  assert.equal(result.targetUser.firstName, "Sam");
});

test("getAcceptedConnection rejects non-premium chat access", async () => {
  await assert.rejects(
    getAcceptedConnection({
      currentUserId: "user-1",
      targetUserId: "user-2",
      UserModel: createUserModel({
        "user-1": { _id: "user-1", isPremium: false },
        "user-2": { _id: "user-2", isPremium: true },
      }),
      ConnectionRequestModel: createConnectionModel({ status: "accepted" }),
    }),
    /premium members/
  );
});

test("getAcceptedConnection rejects missing accepted connections", async () => {
  await assert.rejects(
    getAcceptedConnection({
      currentUserId: "user-1",
      targetUserId: "user-2",
      UserModel: createUserModel({
        "user-1": { _id: "user-1", isPremium: true },
        "user-2": { _id: "user-2", isPremium: true },
      }),
      ConnectionRequestModel: createConnectionModel(null),
    }),
    /accepted connections/
  );
});
