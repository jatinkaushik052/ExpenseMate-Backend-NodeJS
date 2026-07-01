const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {
    // Read Authorization Header
    const authHeader = req.headers.authorization;

    // Check if header exists
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Authorization token is missing.",
      });
    }

    // Expected format:
    // Bearer xxxxxxxxxxxxxxxxx

    const token = authHeader.split(" ")[1];

    // Verify Token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Save decoded data in request
    req.user = decoded;

    // Continue to next middleware/controller
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};

module.exports = authMiddleware;