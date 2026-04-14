const test = require("node:test");
const assert = require("node:assert/strict");

const {
  MEMBERSHIP_PRICING,
  applyPremiumMembership,
  calculateMembershipExpiry,
  isValidMembershipType,
} = require("../src/services/paymentService");

test("membership pricing exposes the supported plans", () => {
  assert.equal(MEMBERSHIP_PRICING.silver, 30000);
  assert.equal(MEMBERSHIP_PRICING.gold, 70000);
  assert.equal(isValidMembershipType("silver"), true);
  assert.equal(isValidMembershipType("platinum"), false);
});

test("calculateMembershipExpiry adds the correct duration", () => {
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

test("applyPremiumMembership updates the user object for premium access", () => {
  const user = { isPremium: false, membershipType: null, membershipExpiresAt: null };
  const now = new Date("2026-03-31T00:00:00.000Z");

  applyPremiumMembership(user, "gold", now);

  assert.equal(user.isPremium, true);
  assert.equal(user.membershipType, "gold");
  assert.equal(user.membershipExpiresAt.toISOString(), "2026-09-27T00:00:00.000Z");
});

test("calculateMembershipExpiry rejects unsupported plans", () => {
  assert.throws(() => calculateMembershipExpiry("platinum"), /Invalid membership type/);
});
