const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
  createExpense,getGroupExpenses,  approveExpense,rejectExpense,updateExpense, deleteExpense,
} = require("../controllers/expense.controller");

router.post(
  "/groups/:groupId/expenses",
  authMiddleware,
  createExpense
);
router.get(
  "/groups/:groupId/expenses",
  authMiddleware,
  getGroupExpenses
);
router.patch(
  "/expenses/:expenseId/approve",
  authMiddleware,
  approveExpense
);
router.patch(
  "/expenses/:expenseId/reject",
  authMiddleware,
  rejectExpense
);
router.put(
  "/expenses/:expenseId",
  authMiddleware,
  updateExpense
);
router.delete(
  "/expenses/:expenseId",
  authMiddleware,
  deleteExpense
);
module.exports = router;