import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import cloudinary from "../config/cloudinary.js";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const googleLogin = async (req, res) => {
  try {
    const { token, credential } = req.body;
    const idToken = token || credential; // handle both cases

    if (!idToken) {
      return res.status(400).json({ message: "Token is required" });
    }

    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;

    let user = await User.findOne({ googleId });

    if (!user) {
      const uploadResult = await cloudinary.uploader.upload(picture, {
        folder: "profile_images",
        public_id: `user_${googleId}`,
      });

      user = await User.create({
        googleId,
        name,
        email,
        profilePicture: uploadResult.secure_url,
        isVerified: true,
        masterkey: { status: false, pin: null },
      });
    }

    const accessToken = jwt.sign(
      {
        id: user._id,
        name: user.name,
        email: user.email,
        isVerified: user.isVerified,
        masterkey: user.masterkey,
        profilePicture: user.profilePicture,
      },
      process.env.JWT_SECRET,
      { expiresIn: "30d" }
    );

    const refreshToken = jwt.sign(
      { id: user._id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "30d" }
    );

    user.accessToken = accessToken;
    user.refreshToken = refreshToken;
    user.tokenExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    await user.save();

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      path: "/",
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      message: "Login successful",
      user,
    });
  } catch (error) {
    console.error("Google login error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const logout = async (req, res) => {
  try {
    const token = req.cookies.accessToken;

    if (!token) {
      return res.status(401).json({ message: "No access token found" });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    const userId = decoded.id;
    if (!userId) {
      return res.status(401).json({ message: "Invalid token payload" });
    }

    await User.findByIdAndUpdate(userId, {
      $set: {
        accessToken: null,
        refreshToken: null,
        tokenExpiry: null,
      },
    });

    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getUser = async (req, res) => {
  try {
    const token = req.cookies.accessToken;

    if (!token) {
      return res.status(401).json({ message: "No access token found" });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(403).json({ message: "Invalid or expired token" });
    }

    const user = await User.findById(decoded.id).select(
      "-accessToken -refreshToken -__v"
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Optional: Check token expiry in DB
    if (user.tokenExpiry && user.tokenExpiry < new Date()) {
      return res.status(403).json({ message: "Token expired" });
    }

    res.status(200).json({ user });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
