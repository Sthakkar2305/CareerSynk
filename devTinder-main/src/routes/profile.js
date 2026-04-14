const express = require("express");
const { userAuth } = require("../middlewares/auth");
const { validateEditProfileData } = require("../utils/validation");
const validator = require("validator");
const bcrypt = require("bcrypt");
const profileRouter = express.Router();

profileRouter.get("/profile/view", userAuth, async (req, res) => {
  try {
    const user = req.user;
    res.json({ message: "Profile Data Fatched Successfully!", user });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

profileRouter.patch("/profile/edit", userAuth, async (req, res) => {
  try {
    if (!validateEditProfileData(req)) {
      throw new Error("You Can't Update This Field");
    }
    const loggedInUser = req.user;
    Object.keys(req.body).forEach((key) => {
      loggedInUser[key] = req.body[key];
    });
    await loggedInUser.save();
    res.json({
      message: `${loggedInUser.firstName}, Your Profile Updated Successfully`,
      data: loggedInUser,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

profileRouter.patch("/profile/password", userAuth, async (req, res) => {
  try {
    const user = req.user;
    const { oldPassword, newPassword } = req.body;
    const isValidPassword = await user.validatePassword(oldPassword);
    if (!isValidPassword) {
      throw new Error("Old Password is Incorrect");
    } else if (oldPassword === newPassword) {
      throw new Error("New Password should be different from Old Password");
    } else if (!validator.isStrongPassword(newPassword)) {
      throw new Error("Please Enter Strong Password");
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: "Password Updated Successfully" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});
module.exports = profileRouter;
