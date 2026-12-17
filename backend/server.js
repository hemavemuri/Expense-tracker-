import "express-async-errors";
import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import transactionRoutes from "./routes/transactions.js";
import auth from "./middleware/auth.js";
import Transaction from "./models/Transaction.js";

const app = express();
app.set("trust proxy", 1);
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173").split(",").map((s) => s.trim());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.get("/", (_req, res) => res.json({ name: "Expense Tracker API", status: "ok" }));
app.get("/api/health", (_req, res) => res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" }));
app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);
app.get("/api/dashboard/summary", auth, async (req, res) => {
  const transactions = await Transaction.find({ userId: req.userId });
  const income = transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expenses = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const byCategory = {};
  transactions.filter((t) => t.type === "expense").forEach((t) => { byCategory[t.category] = (byCategory[t.category] || 0) + t.amount; });
  res.json({ income, expenses, balance: income - expenses, count: transactions.length, byCategory });
});
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.code === 11000) return res.status(409).json({ message: "An account with this email already exists." });
  if (err.name === "ValidationError" || err.name === "CastError") return res.status(400).json({ message: "Please check the submitted details." });
  res.status(500).json({ message: "Something went wrong. Please try again." });
});

const port = process.env.PORT || 4000;
if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
  console.error("Missing MONGODB_URI or JWT_SECRET environment variable.");
  process.exit(1);
}
try {
  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(port, () => console.log(`Expense Tracker API listening on ${port}`));
} catch (error) { console.error("Database connection failed:", error.message); process.exit(1); }
