const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
  getGroupBalance,
} = require("../controllers/balance.controller");

router.get(
  "/groups/:groupId/balance",
  authMiddleware,
  getGroupBalance
);

module.exports = router;