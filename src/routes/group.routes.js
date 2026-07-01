const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
  createGroup,getMyGroups,getGroupById
} = require("../controllers/group.controller");

router.post(
  "/",
  authMiddleware,
  createGroup
);
router.get(
    "/",
    authMiddleware,
    getMyGroups
);
router.get(
    "/:groupId",
    authMiddleware,
    getGroupById
);

module.exports = router;