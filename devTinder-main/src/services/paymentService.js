const MEMBERSHIP_PRICING = Object.freeze({
  silver: 30000,
  gold: 70000,
});

const MEMBERSHIP_DURATION_DAYS = Object.freeze({
  silver: 90,
  gold: 180,
});

const isValidMembershipType = (membershipType) =>
  Object.prototype.hasOwnProperty.call(MEMBERSHIP_PRICING, membershipType);

const calculateMembershipExpiry = (membershipType, now = new Date()) => {
  if (!isValidMembershipType(membershipType)) {
    throw new Error("Invalid membership type");
  }

  const expiresAt = new Date(now);
  expiresAt.setDate(expiresAt.getDate() + MEMBERSHIP_DURATION_DAYS[membershipType]);
  return expiresAt;
};

const applyPremiumMembership = (user, membershipType, now = new Date()) => {
  user.isPremium = true;
  user.membershipType = membershipType;
  user.membershipExpiresAt = calculateMembershipExpiry(membershipType, now);
  return user;
};

module.exports = {
  MEMBERSHIP_PRICING,
  MEMBERSHIP_DURATION_DAYS,
  applyPremiumMembership,
  calculateMembershipExpiry,
  isValidMembershipType,
};
