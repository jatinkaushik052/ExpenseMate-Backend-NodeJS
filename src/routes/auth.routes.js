const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth.middleware");
const { registerUser, loginUser, getProfile } = require("../controllers/auth.controller");

// Register
router.post("/register", registerUser);
router.post("/login", loginUser);
router.get(
    "/profile",
    authMiddleware,
    getProfile
);
module.exports = router;