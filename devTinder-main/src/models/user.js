const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { isValidPhotoUrl, isValidResume } = require("../utils/validation");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      minlength: 3,
      maxlength: 20,
    },
    lastName: {
      type: String,
      required: true,
      minlength: 3,
      maxlength: 20,
    },
    emailId: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate(value) {
        if (!validator.isEmail(value)) {
          throw new Error("Email is invalid");
        }
      },
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      validate(value) {
        if (!validator.isStrongPassword(value)) {
          throw new Error("Password is too weak");
        }
      },
    },
    // --- ADDED FOR PASSWORD RESET ---
    resetPasswordToken: {
      type: String,
    },
    resetPasswordExpires: {
      type: Date,
    },
    // --------------------------------
    age: {
      type: Number,
      min: 18,
    },
    gender: {
      type: String,
      lowercase: true,
      enum: {
        values: ["male", "female", "other"],
        message: `{VALUE} is not a valid gender`,
      },
    },
    isPremium: {
      type: Boolean,
      default: false,
    },
    membershipType: {
      type: String,
      default: null,
      enum: {
        values: ["silver", "gold"],
        message: `{VALUE} is not a valid membership type`,
      },
    },
    membershipExpiresAt: {
      type: Date,
      default: null, // Will store the expiration date of the membership
    },
    photoUrl: {
      type: String,
      default:
        "https://upload.wikimedia.org/wikipedia/commons/7/72/Default-welcomer.png",
      validate(value) {
        if (!isValidPhotoUrl(value)) {
          throw new Error("Invalid profile image");
        }
      },
    },
    about: {
      type: String,
      default: "This is a default bio",
    },
    skills: {
      type: [String],
    },
    resume: {
      type: {
        fileName: {
          type: String,
          required: true,
        },
        dataUrl: {
          type: String,
          required: true,
        },
        mimeType: {
          type: String,
          required: true,
        },
        size: {
          type: Number,
          required: true,
        },
      },
      default: null,
      validate(value) {
        if (!isValidResume(value)) {
          throw new Error("Please upload a valid resume file");
        }
      },
    },
    isOnline: { type: Boolean, default: false },
    lastSeen: { type: Date, default: null },
  },
  {
    timestamps: true,
  }
);

userSchema.pre("save", function (next) {
  const user = this;

  if (user.isModified("membershipType") && user.membershipType) {
    const now = new Date();
    let durationMonths;

    if (user.membershipType === "silver") {
      durationMonths = 3; 
    } else if (user.membershipType === "gold") {
      durationMonths = 6; 
    }

    user.membershipExpiresAt = new Date(
      now.setMonth(now.getMonth() + durationMonths)
    );
    user.isPremium = true; 
  }

  if (user.isModified("membershipType") && !user.membershipType) {
    user.isPremium = false;
    user.membershipExpiresAt = null;
  }

  next();
});

userSchema.methods.checkMembershipExpiration = async function () {
  const user = this;
  const now = new Date();

  if (user.membershipExpiresAt && now > user.membershipExpiresAt) {
    user.isPremium = false;
    user.membershipType = null;
    user.membershipExpiresAt = null;
    await user.save(); 
  }

  return {
    isPremium: user.isPremium,
    membershipType: user.membershipType,
    membershipExpiresAt: user.membershipExpiresAt,
  };
};

userSchema.methods.getJWT = async function () {
  const user = this;
  const token = await jwt.sign({ _id: user._id }, process.env.JWT_SECRET);
  return token;
};

userSchema.methods.validatePassword = async function (passwordInputByUser) {
  const user = this;
  const passwordHash = user.password;
  const isPasswordValid = await bcrypt.compare(
    passwordInputByUser,
    passwordHash
  );
  return isPasswordValid;
};

module.exports = mongoose.model("User", userSchema);
