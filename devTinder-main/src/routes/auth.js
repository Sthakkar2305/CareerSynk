const express = require("express");
const User = require("../models/user");
const { validateSignUpData, isAcceptableGmailAddress } = require("../utils/validation");
const bcrypt = require("bcrypt");
const crypto = require("crypto"); // <-- Added for tokens
const nodemailer = require("nodemailer"); // <-- Added for SMTP email
const authRouter = express.Router();

const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    expires: new Date(Date.now() + 60 * 60 * 24 * 7 * 1000),
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "None" : "Lax",
    path: "/",
  };
};

authRouter.post("/signup", async (req, res) => {
  try {
    validateSignUpData(req);
    const { firstName, lastName, emailId, password } = req.body;

    const passwordHash = await bcrypt.hash(password, 10);

    const user = new User({
      firstName,
      lastName,
      emailId,
      password: passwordHash,
    });

    const savedUser = await user.save();
    const token = await savedUser.getJWT();
    // sending token in cookie
    res.cookie("token", token, getCookieOptions());
    res.json({ message: "User saved successfully", data: savedUser });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    const { emailId, password } = req.body;
    // checking wheather emailId exists or not in DB
    const user = await User.findOne({ emailId: emailId });
    if (!user) {
      throw new Error("Invalid credentials");
    }
    // checking password
    const isPasswordValid = await user.validatePassword(password);
    if (isPasswordValid) {
      // generating token
      await user.checkMembershipExpiration();
      const token = await user.getJWT();
      // sending token in cookie
      res.cookie("token", token, getCookieOptions());
      res.json({ message: "Login Successfull", user });
    } else {
      throw new Error("Invalid credentials");
    }
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

authRouter.post("/logout", async (req, res) => {
  res.cookie("token", null, {
    expires: new Date(Date.now()),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
    path: "/",
  });
  res.json({ message: "Logged out successfully" });
});

// ==========================================
// NEW FEATURES: FORGOT & RESET PASSWORD
// ==========================================

authRouter.post("/forgot-password", async (req, res) => {
  try {
    const { emailId } = req.body;

    if (!isAcceptableGmailAddress(emailId)) {
      return res
        .status(400)
        .json({ message: "Please enter the Gmail address used for your account." });
    }
    
    // 1. Check if user exists
    const user = await User.findOne({ emailId });
    if (!user) {
      return res.status(404).json({ message: "No account found with that email address." });
    }

    // 2. Generate secure token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // 3. Save token and 5-minute expiration to user document
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 5 * 60 * 1000;
    await user.save();

    const resetBaseUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const resetLink = `${resetBaseUrl}/reset-password/${resetToken}`;

    // 4. Configure SMTP Transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.SMTP_EMAIL,
        pass: process.env.SMTP_PASSWORD,
      },
    });

    // 5. Define the Email Design
    const mailOptions = {
      from: `"CareerSync Team" <${process.env.SMTP_EMAIL}>`,
      to: user.emailId,
      subject: "CareerSync - Password Reset Request",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
          <h2 style="color: #a855f7;">Password Reset Request</h2>
          <p>Hello ${user.firstName},</p>
          <p>We received a request to reset your password for your CareerSync account.</p>
          <p>Please click the button below to set a new password. This link is valid for 5 minutes.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetLink}" style="background: linear-gradient(to right, #a855f7, #ec4899); color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
              Reset My Password
            </a>
          </div>
          <p style="font-size: 12px; color: #777;">If you did not request this, please ignore this email. Your password will remain unchanged.</p>
        </div>
      `,
    };

    // 6. Send the Email
    await transporter.sendMail(mailOptions);

    res.json({ message: "If that email exists, a real reset link has been sent to your inbox!" });
  } catch (err) {
    console.error("SMTP Error:", err);
    res.status(500).json({ message: "Failed to send email. Please check your SMTP credentials." });
  }
});

authRouter.post("/reset-password/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;

    // Find user by token AND ensure it hasn't expired
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }, 
    });

    if (!user) {
      return res.status(400).json({ message: "Password reset token is invalid or has expired." });
    }

    // Hash the new password and update
    const passwordHash = await bcrypt.hash(newPassword, 10);
    user.password = passwordHash;
    
    // Clear the tokens from the database
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    
    await user.save();

    res.json({ message: "Password has been reset successfully. You can now log in." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = authRouter;
