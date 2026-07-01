const Group = require("../models/Group");
const User = require("../models/User");
const Invitation = require("../models/Invitation");

const inviteMember = async (req, res) => {
  try {
    // ==========================
    // Read Request Data
    // ==========================

    const { groupId } = req.params;
    const { email } = req.body;
    const loggedInUser = req.user.id;

    // ==========================
    // Validation
    // ==========================

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    // ==========================
    // Find Group
    // ==========================

    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found.",
      });
    }

    // ==========================
    // Check Logged In User Role
    // ==========================

    const currentMember = group.members.find(
      (member) => member.user.toString() === loggedInUser
    );

    if (!currentMember) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this group.",
      });
    }

    if (
      currentMember.role !== "OWNER" &&
      currentMember.role !== "ADMIN"
    ) {
      return res.status(403).json({
        success: false,
        message: "Only OWNER or ADMIN can invite members.",
      });
    }

    // ==========================
    // Find User By Email
    // ==========================

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // ==========================
    // Cannot Invite Yourself
    // ==========================

    if (user._id.toString() === loggedInUser) {
      return res.status(400).json({
        success: false,
        message: "You cannot invite yourself.",
      });
    }

    // ==========================
    // Already Member
    // ==========================

    const alreadyMember = group.members.some(
      (member) => member.user.toString() === user._id.toString()
    );

    if (alreadyMember) {
      return res.status(400).json({
        success: false,
        message: "User is already a member of this group.",
      });
    }

    // ==========================
    // Invitation Already Exists
    // ==========================

    const invitationExists = await Invitation.findOne({
      group: groupId,
      invitedUser: user._id,
      status: "PENDING",
    });

    if (invitationExists) {
      return res.status(400).json({
        success: false,
        message: "Invitation already sent.",
      });
    }

    // ==========================
    // Create Invitation
    // ==========================

    const invitation = await Invitation.create({
      group: groupId,
      invitedBy: loggedInUser,
      invitedUser: user._id,
    });

    // ==========================
    // Success Response
    // ==========================

    return res.status(201).json({
      success: true,
      message: "Invitation sent successfully.",
      data: invitation,
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};
const getMyInvitations = async (req, res) => {
  try {
    const userId = req.user.id;

    const invitations = await Invitation.find({
      invitedUser: userId,
      status: "PENDING",
    })
      .populate("group", "groupName")
      .populate("invitedBy", "name email");

    return res.status(200).json({
      success: true,
      count: invitations.length,
      data: invitations,
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};
const acceptInvitation = async (req, res) => {
  try {

    const { invitationId } = req.params;

    const loggedInUser = req.user.id;

    const invitation = await Invitation.findById(invitationId);

    if (!invitation) {

      return res.status(404).json({
        success: false,
        message: "Invitation not found.",
      });

    }

    if (invitation.invitedUser.toString() !== loggedInUser) {

      return res.status(403).json({
        success: false,
        message: "You are not authorized.",
      });

    }

    if (invitation.status === "ACCEPTED") {

      return res.status(400).json({
        success: false,
        message: "Invitation already accepted.",
      });

    }

    const group = await Group.findById(invitation.group);

    if (!group) {

      return res.status(404).json({
        success: false,
        message: "Group not found.",
      });

    }

    const alreadyMember = group.members.some(

      (member)=>

      member.user.toString()===loggedInUser

    );

    if(alreadyMember){

      return res.status(400).json({

        success:false,

        message:"You are already a member."

      });

    }

    group.members.push({

      user:loggedInUser,

      role:"MEMBER"

    });

    await group.save();

    invitation.status="ACCEPTED";

    await invitation.save();

    return res.status(200).json({

      success:true,

      message:"Invitation accepted successfully."

    });

  } catch (error) {

    return res.status(500).json({

      success:false,

      message:error.message

    });

  }
};
const rejectInvitation = async (req, res) => {
  try {

    const { invitationId } = req.params;
    const loggedInUser = req.user.id;

    // Find Invitation
    const invitation = await Invitation.findById(invitationId);

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: "Invitation not found.",
      });
    }

    // Security Check
    if (invitation.invitedUser.toString() !== loggedInUser) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized.",
      });
    }

    // Already Rejected
    if (invitation.status === "REJECTED") {
      return res.status(400).json({
        success: false,
        message: "Invitation already rejected.",
      });
    }

    // Already Accepted
    if (invitation.status === "ACCEPTED") {
      return res.status(400).json({
        success: false,
        message: "Invitation already accepted.",
      });
    }

    invitation.status = "REJECTED";

    await invitation.save();

    return res.status(200).json({
      success: true,
      message: "Invitation rejected successfully.",
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};
module.exports = {
  inviteMember,
  getMyInvitations,
    acceptInvitation,
    rejectInvitation,
};