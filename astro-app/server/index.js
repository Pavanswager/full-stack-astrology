import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User, Message } from "./models.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("MongoDB error:", err.message));

app.get("/", (req, res) => {
  res.send("Astro server is running");
});

// ---------- REGISTER ----------
app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password, role, experience, speciality, languages, about } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: "Please fill all required fields" });
    }
    if (role !== "client" && role !== "astrologer") {
      return res.status(400).json({ error: "Role must be client or astrologer" });
    }
    if (role === "astrologer" && (!experience || !speciality || !languages || !about)) {
      return res.status(400).json({ error: "Astrologers must fill all profile fields" });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const data = { name, email, password: hashed, role };
    if (role === "astrologer") {
      Object.assign(data, { experience, speciality, languages, about });
    }
    await User.create(data);

    res.json({ message: "Registered successfully" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// ---------- LOGIN ----------
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: (email || "").toLowerCase() });
    if (!user) {
      return res.status(400).json({ error: "Wrong email or password" });
    }

    const ok = await bcrypt.compare(password || "", user.password);
    if (!ok) {
      return res.status(400).json({ error: "Wrong email or password" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: { id: user._id, name: user.name, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// ---------- AUTH CHECK ----------
function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.replace("Bearer ", "");

  try {
    const data = jwt.verify(token, process.env.JWT_SECRET);
    req.user = data;
    next();
  } catch (err) {
    res.status(401).json({ error: "Please login first" });
  }
}

// ---------- USERS LIST ----------
app.get("/api/users", auth, async (req, res) => {
  try {
    if (req.user.role === "client") {
      const astrologers = await User.find({ role: "astrologer" }).select("-password");
      return res.json(astrologers);
    }

    const clientIds = await Message.distinct("sender", { receiver: req.user.id });
    const clients = await User.find({ _id: { $in: clientIds } }).select("name");
    res.json(clients);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// ---------- GET CONVERSATION ----------
app.get("/api/messages/:userId", auth, async (req, res) => {
  try {
    const me = req.user.id;
    const other = req.params.userId;

    const messages = await Message.find({
      $or: [
        { sender: me, receiver: other },
        { sender: other, receiver: me },
      ],
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// ---------- SEND MESSAGE ----------
app.post("/api/messages", auth, async (req, res) => {
  try {
    const { receiver, text } = req.body;

    if (!receiver || !text || !text.trim()) {
      return res.status(400).json({ error: "Message cannot be empty" });
    }

    const other = await User.findById(receiver);
    if (!other) {
      return res.status(400).json({ error: "User not found" });
    }

    if (other.role === req.user.role) {
      return res.status(400).json({ error: "Chat is only between a client and an astrologer" });
    }

    const message = await Message.create({
      sender: req.user.id,
      receiver,
      text: text.trim(),
    });

    res.json(message);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

if (!process.env.VERCEL) {
  app.listen(5000, () => console.log("Server on http://localhost:5000"));
}

export default app;
