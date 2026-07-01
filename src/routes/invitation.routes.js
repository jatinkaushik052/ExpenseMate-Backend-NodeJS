const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
  inviteMember,getMyInvitations,acceptInvitation,rejectInvitation
} = require("../controllers/invitation.controller");

router.post(
  "/groups/:groupId/invite",
  authMiddleware,
  inviteMember
);

router.get(
  "/invitations",
  authMiddleware,
  getMyInvitations
);
router.put(

"/invitations/:invitationId/accept",

authMiddleware,

acceptInvitation

);
router.put(
  "/invitations/:invitationId/reject",
  authMiddleware,
  rejectInvitation
);
module.exports = router;