const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const nodemailer = require("nodemailer");

// In-memory store for reset tokens
const resetTokens = new Map();

// Login user
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      console.log("User not found");
      return res.status(400).json({ message: "Invalid credentials" });
    }

    console.log("Found User:", user);

    // Compare entered password with hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    console.log("Entered Password:", password);
    console.log("Hashed Password from DB:", user.password);
    console.log("Password Match Result:", isMatch);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id, userType: user.userType, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(200).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        userType: user.userType,
      },
    });
  } catch (error) {
    console.error("Server Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Forgot Password
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Generate a reset token
    const resetToken = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: "1h" });
    resetTokens.set(resetToken, { email, expires: Date.now() + 3600000 }); // 1 hour expiration

    // Send reset email
    const resetUrl = `http://localhost:3000/reset-password/${resetToken}`;
    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: "chenuli530@gmail.com",
        pass: "cmjruatqsjrigxmf",
      },
    });

    const mailOptions = {
      from: "chenuli530@gmail.com",
      to: email,
      subject: "Password Reset Request - EverCare Elder Home",
      html: `
        <h2>Password Reset Request</h2>
        <p>You requested a password reset for your EverCare Elder Home account.</p>
        <p>Please click the link below to reset your password:</p>
        <a href="${resetUrl}" style="color: #16a34a; text-decoration: underline;">Reset Password</a>
        <p>This link will expire in 1 hour.</p>
        <p>If you did not request this, please ignore this email.</p>
        <p>Best regards,<br/>EverCare Elder Home Team</p>
      `,
    };

    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: "Password reset email sent successfully" });
  } catch (error) {
    console.error("Error in forgot password:", error);
    res.status(500).json({ message: "Error sending reset email", error: error.message });
  }
};

// Reset Password
exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    console.log("Reset Password Request - Token:", token);
    console.log("Reset Password Request - New Password:", password);

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const tokenData = resetTokens.get(token);

    if (!tokenData || tokenData.expires < Date.now()) {
      return res.status(400).json({ message: "Invalid or expired reset token" });
    }

    const user = await User.findOne({ email: tokenData.email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Hash and update the new password directly
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    console.log("Hashed Password Before Update:", hashedPassword);

    await User.updateOne({ email: tokenData.email }, { password: hashedPassword });
    const updatedUser = await User.findOne({ email: tokenData.email });
    console.log("User After Update:", updatedUser);

    // Clean up the token
    resetTokens.delete(token);

    res.status(200).json({ message: "Password reset successfully" });
  } catch (error) {
    console.error("Error resetting password:", error);
    res.status(500).json({ message: "Error resetting password", error: error.message });
  }
};