import { Router } from "express";
import Transaction from "../models/Transaction.js";
import auth from "../middleware/auth.js";

const router = Router();
router.use(auth);
const validTypes = ["income", "expense"];

router.get("/", async (req, res) => {
  const filter = {};
  if (validTypes.includes(req.query.type)) filter.type = req.query.type;
  const transactions = await Transaction.find({ userId: req.userId, ...filter }).sort({ date: -1, createdAt: -1 });
  res.json({ transactions });
});

router.post("/", async (req, res) => {
  const { description, amount, category, type, date } = req.body;
  if (!description?.trim() || !category?.trim() || !validTypes.includes(type) || !Number.isFinite(Number(amount)) || Number(amount) <= 0) return res.status(400).json({ message: "Enter a description, valid amount, category and transaction type." });
  const transaction = await Transaction.create({ userId: req.userId, description: description.trim(), amount: Number(amount), category: category.trim(), type, date: date ? new Date(date) : new Date() });
  res.status(201).json({ transaction });
});

router.put("/:id", async (req, res) => {
  const { description, amount, category, type, date } = req.body;
  if (!description?.trim() || !category?.trim() || !validTypes.includes(type) || !Number.isFinite(Number(amount)) || Number(amount) <= 0) return res.status(400).json({ message: "Please provide valid transaction details." });
  const transaction = await Transaction.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, { description: description.trim(), amount: Number(amount), category: category.trim(), type, date: date ? new Date(date) : new Date() }, { new: true, runValidators: true });
  if (!transaction) return res.status(404).json({ message: "Transaction not found." });
  res.json({ transaction });
});

router.delete("/:id", async (req, res) => {
  const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!transaction) return res.status(404).json({ message: "Transaction not found." });
  res.json({ message: "Transaction deleted." });
});
export default router;
