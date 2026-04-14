const assert = require("node:assert/strict");

const {
  MEMBERSHIP_PRICING,
  applyPremiumMembership,
  calculateMembershipExpiry,
  isValidMembershipType,
} = require("../src/services/paymentService");
const { getAcceptedConnection } = require("../src/services/chatAccess");
const { buildConnectionsAssistantMessages } = require("../src/services/openRouterService");
const parseCookies = require("../src/utils/parseCookies");
const {
  isAcceptableGmailAddress,
  isValidPhotoUrl,
  isValidResume,
} = require("../src/utils/validation");

const tests = [];

const addTest = (name, handler) => {
  tests.push({ name, handler });
};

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

addTest("membership pricing exposes the supported plans", () => {
  assert.equal(MEMBERSHIP_PRICING.silver, 30000);
  assert.equal(MEMBERSHIP_PRICING.gold, 70000);
  assert.equal(isValidMembershipType("silver"), true);
  assert.equal(isValidMembershipType("platinum"), false);
});

addTest("calculateMembershipExpiry adds the correct duration", () => {
  const startDate = new Date("2026-01-01T00:00:00.000Z");

  assert.equal(
    calculateMembershipExpiry("silver", startDate).toISOString(),
    "2026-04-01T00:00:00.000Z"
  );
  assert.equal(
    calculateMembershipExpiry("gold", startDate).toISOString(),
    "2026-06-30T00:00:00.000Z"
  );
});

addTest("applyPremiumMembership updates the user object for premium access", () => {
  const user = { isPremium: false, membershipType: null, membershipExpiresAt: null };
  const now = new Date("2026-03-31T00:00:00.000Z");

  applyPremiumMembership(user, "gold", now);

  assert.equal(user.isPremium, true);
  assert.equal(user.membershipType, "gold");
  assert.equal(user.membershipExpiresAt.toISOString(), "2026-09-27T00:00:00.000Z");
});

addTest("calculateMembershipExpiry rejects unsupported plans", () => {
  assert.throws(() => calculateMembershipExpiry("platinum"), /Invalid membership type/);
});

addTest("getAcceptedConnection allows accepted premium users", async () => {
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

addTest("getAcceptedConnection rejects non-premium chat access", async () => {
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

addTest("getAcceptedConnection rejects missing accepted connections", async () => {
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

addTest("parseCookies reads cookie header pairs", () => {
  assert.deepEqual(parseCookies("token=abc123; theme=dark"), {
    token: "abc123",
    theme: "dark",
  });
});

addTest("parseCookies decodes encoded values and ignores malformed segments", () => {
  assert.deepEqual(parseCookies("token=hello%20world; invalid-cookie; user=42"), {
    token: "hello world",
    user: "42",
  });
});

addTest("connections assistant messages include user prompt and context", () => {
  const messages = buildConnectionsAssistantMessages({
    prompt: "Who should I message first?",
    user: { firstName: "Asha", isPremium: true, skills: ["React"] },
    connections: [{ firstName: "Ravi", isPremium: true, skills: ["Node.js"] }],
  });

  assert.equal(messages.length, 4);
  assert.equal(messages[3].content, "Who should I message first?");
  assert.match(messages[1].content, /Asha/);
  assert.match(messages[2].content, /Ravi/);
});

addTest("gmail validation accepts realistic gmail addresses", () => {
  assert.equal(isAcceptableGmailAddress("realperson123@gmail.com"), true);
});

addTest("gmail validation rejects obvious placeholder or non-gmail addresses", () => {
  assert.equal(isAcceptableGmailAddress("xyz@gmail.com"), false);
  assert.equal(isAcceptableGmailAddress("someone@yahoo.com"), false);
});

addTest("profile image validation accepts URLs and image data URLs", () => {
  assert.equal(isValidPhotoUrl("https://example.com/avatar.png"), true);
  assert.equal(isValidPhotoUrl("data:image/png;base64,abc123"), true);
  assert.equal(isValidPhotoUrl("data:application/pdf;base64,abc123"), false);
});

addTest("resume validation accepts supported files and rejects invalid payloads", () => {
  assert.equal(
    isValidResume({
      fileName: "resume.pdf",
      dataUrl: "data:application/pdf;base64,abc123",
      mimeType: "application/pdf",
      size: 1024,
    }),
    true
  );

  assert.equal(
    isValidResume({
      fileName: "resume.txt",
      dataUrl: "data:text/plain;base64,abc123",
      mimeType: "text/plain",
      size: 1024,
    }),
    false
  );
});

const run = async () => {
  let failed = 0;

  for (const { name, handler } of tests) {
    try {
      await handler();
      console.log(`PASS ${name}`);
    } catch (error) {
      failed += 1;
      console.error(`FAIL ${name}`);
      console.error(error);
    }
  }

  if (failed > 0) {
    process.exitCode = 1;
    console.error(`\n${failed} test(s) failed.`);
    return;
  }

  console.log(`\nAll ${tests.length} tests passed.`);
};

run();
