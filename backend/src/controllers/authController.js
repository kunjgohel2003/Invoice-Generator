import User from "../models/User.js";
import { generateToken } from "../utils/jwt.js";
import bcrypt from "bcryptjs";

export async function register(req, res, next) {
  try {
    const { username, password, hintQuestion, hintAnswer } = req.body || {};
    const cleanUser = String(username || "").trim().toLowerCase();
    const cleanPass = String(password || "");

    if (!cleanUser || !cleanPass) {
      return res.status(400).json({ error: "Username and password are required" });
    }

    const existing = await User.findOne({ username: cleanUser });
    if (existing) {
      return res.status(409).json({ error: "This username is already taken. Please choose another." });
    }

    const user = await User.create({
      username: cleanUser,
      password: cleanPass,
      hintQuestion: hintQuestion || "Who is your favorite school friend?",
      hintAnswer: hintAnswer || "",
    });

    const token = generateToken({ id: user._id, username: user.username });
    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: {
        username: user.username,
        hintQuestion: user.hintQuestion,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { username, password } = req.body || {};
    const cleanUser = String(username || "").trim().toLowerCase();
    const cleanPass = String(password || "");

    if (!cleanUser || !cleanPass) {
      return res.status(400).json({ error: "Username and password are required" });
    }

    const user = await User.findOne({ username: cleanUser });
    if (!user) {
      return res.status(401).json({ error: "No account found with this username. Please verify your username or sign up." });
    }

    const isMatch = await user.comparePassword(cleanPass);
    if (!isMatch) {
      return res.status(401).json({ error: "Incorrect password. Please try again." });
    }

    const token = generateToken({ id: user._id, username: user.username });
    return res.status(200).json({
      success: true,
      message: "Logged in successfully",
      token,
      user: {
        username: user.username,
        hintQuestion: user.hintQuestion,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getHint(req, res, next) {
  try {
    const username = String(req.query.username || "").trim().toLowerCase();
    if (!username) {
      return res.status(400).json({ error: "Username query parameter is required" });
    }

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(404).json({ error: "No account found with this username" });
    }

    return res.status(200).json({
      username: user.username,
      hintQuestion: user.hintQuestion || "Who is your favorite school friend?",
    });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { username, hintAnswer, newPassword } = req.body || {};
    const cleanUser = String(username || "").trim().toLowerCase();
    const cleanAnswer = String(hintAnswer || "").trim().toLowerCase();
    const cleanPass = String(newPassword || "");

    if (!cleanUser || !cleanAnswer || !cleanPass) {
      return res.status(400).json({ error: "Username, security answer, and new password are required" });
    }

    const user = await User.findOne({ username: cleanUser });
    if (!user) {
      return res.status(404).json({ error: "Account not found" });
    }

    if ((user.hintAnswer || "").trim().toLowerCase() !== cleanAnswer) {
      return res.status(403).json({ error: "Incorrect security answer" });
    }

    user.password = cleanPass;
    await user.save();

    return res.status(200).json({ success: true, message: "Password updated successfully" });
  } catch (err) {
    next(err);
  }
}

export async function updateUsername(req, res, next) {
  try {
    const currentUsername = String(req.body?.currentUsername || req.user?.username || "").trim().toLowerCase();
    const newUsername = String(req.body?.newUsername || "").trim().toLowerCase();

    if (!currentUsername || !newUsername) {
      return res.status(400).json({ error: "Current username and new username are required" });
    }

    if (currentUsername === newUsername) {
      return res.status(200).json({ success: true, username: newUsername });
    }

    const existing = await User.findOne({ username: newUsername });
    if (existing) {
      return res.status(409).json({ error: "This username is already taken. Please choose another." });
    }

    const user = await User.findOneAndUpdate(
      { username: currentUsername },
      { $set: { username: newUsername } },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Also update associated invoices
    await (await import("../models/Invoice.js")).default.updateMany(
      { username: currentUsername },
      { $set: { username: newUsername } }
    );

    const token = generateToken({ id: user._id, username: user.username });
    return res.status(200).json({
      success: true,
      message: "Username updated successfully",
      token,
      user: {
        username: user.username,
        hintQuestion: user.hintQuestion,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteAccount(req, res, next) {
  try {
    const reqUser = req.user?.username;
    const targetUser = String(req.body?.username || req.query.username || reqUser || "").trim().toLowerCase();

    if (!targetUser) {
      return res.status(400).json({ error: "Username is required" });
    }

    if (reqUser && reqUser !== targetUser) {
      return res.status(403).json({ error: "You can only delete your own account" });
    }

    await User.deleteOne({ username: targetUser });
    // Remove all invoices belonging to this user
    await (await import("../models/Invoice.js")).default.deleteMany({ username: targetUser });
    // Remove all projects and tasks
    await (await import("../models/Project.js")).default.deleteMany({ username: targetUser });
    await (await import("../models/Task.js")).default.deleteMany({ username: targetUser });

    return res.status(200).json({ success: true, message: "Account and associated data deleted permanently" });
  } catch (err) {
    next(err);
  }
}
