import { Router } from "express";
import mongoose from "mongoose";
import Transaction from "../models/Transaction.js";
import auth from "../middleware/auth.js";

const router = Router();
router.use(auth);
const validTypes = ["income", "expense"];
const validPayload = ({ description, amount, category, type, date }) =>
  Boolean(description?.trim()) &&
  description.trim().length <= 160 &&
  Boolean(category?.trim()) &&
  category.trim().length <= 50 &&
  validTypes.includes(type) &&
  Number.isFinite(Number(amount)) &&
  Number(amount) > 0 &&
  (!date || Number.isFinite(new Date(date).getTime()));

router.get("/", async (req, res) => {
  const filter = {};
  if (validTypes.includes(req.query.type)) filter.type = req.query.type;
  const transactions = await Transaction.find({ userId: req.userId, ...filter }).sort({ date: -1, createdAt: -1 });
  res.json({ transactions });
});

router.post("/", async (req, res) => {
  if (!validPayload(req.body)) return res.status(400).json({ message: "Enter a valid description, amount, category, type and date." });
  const { description, amount, category, type, date } = req.body;
  const transaction = await Transaction.create({ userId: req.userId, description: description.trim(), amount: Number(amount), category: category.trim(), type, date: date ? new Date(date) : new Date() });
  res.status(201).json({ transaction });
});

router.put("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid transaction ID." });
  if (!validPayload(req.body)) return res.status(400).json({ message: "Please provide valid transaction details." });
  const { description, amount, category, type, date } = req.body;
  const transaction = await Transaction.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, { description: description.trim(), amount: Number(amount), category: category.trim(), type, date: date ? new Date(date) : new Date() }, { new: true, runValidators: true });
  if (!transaction) return res.status(404).json({ message: "Transaction not found." });
  res.json({ transaction });
});

router.delete("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid transaction ID." });
  const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!transaction) return res.status(404).json({ message: "Transaction not found." });
  res.json({ message: "Transaction deleted." });
});
export default router;
