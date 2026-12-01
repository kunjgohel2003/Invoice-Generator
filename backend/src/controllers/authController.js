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
    const currentUsername = String(
      req.body?.currentUsername || req.user?.username || ""
    )
      .trim()
      .toLowerCase();
    const newUsername = String(req.body?.newUsername || "")
      .trim()
      .toLowerCase();
    const currentPassword =
      req.body?.currentPassword !== undefined
        ? String(req.body.currentPassword)
        : undefined;
    const newPassword =
      req.body?.newPassword !== undefined
        ? String(req.body.newPassword)
        : undefined;

    if (!currentUsername) {
      return res.status(400).json({ error: "Current username is required" });
    }

    if (!newUsername && newPassword === undefined) {
      return res
        .status(400)
        .json({ error: "Please provide a new username or a new password" });
    }

    const user = await User.findOne({ username: currentUsername });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    let updatedUsername = user.username;
    const messages = [];

    // 1. Handle Username Change
    if (newUsername && newUsername !== currentUsername) {
      const existing = await User.findOne({ username: newUsername });
      if (existing) {
        return res
          .status(409)
          .json({ error: "This username is already taken. Please choose another." });
      }

      user.username = newUsername;
      updatedUsername = newUsername;

      // Cascade username change across user's records
      const [{ default: Invoice }, { default: Project }, { default: Task }] =
        await Promise.all([
          import("../models/Invoice.js"),
          import("../models/Project.js"),
          import("../models/Task.js"),
        ]);

      await Promise.all([
        Invoice.updateMany(
          { username: currentUsername },
          { $set: { username: newUsername } }
        ),
        Project.updateMany(
          { username: currentUsername },
          { $set: { username: newUsername } }
        ),
        Task.updateMany(
          { username: currentUsername },
          { $set: { username: newUsername } }
        ),
      ]);

      messages.push("Username updated successfully");
    }

    // 2. Handle Password Change
    if (newPassword !== undefined) {
      if (!currentPassword) {
        return res.status(400).json({ error: "Current password is required" });
      }

      const isCurrentValid = await user.comparePassword(currentPassword);
      if (!isCurrentValid) {
        return res.status(401).json({ error: "Current password is incorrect" });
      }

      if (currentPassword === newPassword) {
        return res.status(400).json({
          error: "The current password and new password cannot be the same",
        });
      }

      if (newPassword.length < 6) {
        return res
          .status(400)
          .json({ error: "New password must be at least 6 characters" });
      }

      user.password = newPassword;
      messages.push("Password updated successfully");
    }

    await user.save();

    const token = generateToken({ id: user._id, username: updatedUsername });
    return res.status(200).json({
      success: true,
      message: messages.join(" and ") || "Profile updated successfully",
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
