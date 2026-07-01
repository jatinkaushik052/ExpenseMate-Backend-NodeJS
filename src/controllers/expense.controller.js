const mongoose = require("mongoose");

const Expense = require("../models/Expense");
const Group = require("../models/Group");

const {
  calculateEqualSplit,
  calculateUnequalSplit,
  calculatePercentageSplit,
} = require("../utils/expenseSplit");

/**
 * =====================================================
 * Create Expense
 * POST /api/groups/:groupId/expenses
 * =====================================================
 */

const createExpense = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    // ==========================
    // Start Transaction
    // ==========================

    session.startTransaction();

    // ==========================
    // Read Request Data
    // ==========================

    const { groupId } = req.params;

    const loggedInUser = req.user.id;

    const {
      title,
      description,
      amount,
      category,
      splitType,
      participants,
      billImage,
      currency,
    } = req.body;

    // ==========================
    // Required Validation
    // ==========================

    if (
      !title ||
      !amount ||
      !splitType ||
      !participants
    ) {
      await session.abortTransaction();

      return res.status(400).json({
        success: false,
        message: "Required fields are missing.",
      });
    }

    // ==========================
    // Amount Validation
    // ==========================

    if (Number(amount) <= 0) {
      await session.abortTransaction();

      return res.status(400).json({
        success: false,
        message: "Amount must be greater than zero.",
      });
    }

    // ==========================
    // Participants Validation
    // ==========================

    if (
      !Array.isArray(participants) ||
      participants.length === 0
    ) {
      await session.abortTransaction();

      return res.status(400).json({
        success: false,
        message: "Participants are required.",
      });
    }

    // ==========================
    // Duplicate Participants
    // ==========================

    const participantIds = participants.map(
      (participant) => participant.user
    );

    const uniqueParticipants = [...new Set(participantIds)];

    if (participantIds.length !== uniqueParticipants.length) {
      await session.abortTransaction();

      return res.status(400).json({
        success: false,
        message: "Duplicate participants are not allowed.",
      });
    }

    // ==========================
    // Validate Split Type
    // ==========================

    const allowedSplitTypes = [
      "EQUAL",
      "UNEQUAL",
      "PERCENTAGE",
    ];

    if (!allowedSplitTypes.includes(splitType)) {
      await session.abortTransaction();

      return res.status(400).json({
        success: false,
        message: "Invalid split type.",
      });
    }

    // ==========================
    // Validate Category
    // ==========================

    const allowedCategories = [
      "Food",
      "Travel",
      "Hotel",
      "Fuel",
      "Shopping",
      "Bills",
      "Other",
    ];

    if (
      category &&
      !allowedCategories.includes(category)
    ) {
      await session.abortTransaction();

      return res.status(400).json({
        success: false,
        message: "Invalid category.",
      });
    }

    // ==========================
    // Find Group
    // ==========================

    const group = await Group.findById(groupId).session(
      session
    );

    if (!group) {
      await session.abortTransaction();

      return res.status(404).json({
        success: false,
        message: "Group not found.",
      });
    }

    // ==========================
    // Logged In User Must Be Member
    // ==========================

    const isMember = group.members.some(
      (member) =>
        member.user.toString() === loggedInUser
    );

    if (!isMember) {
      await session.abortTransaction();

      return res.status(403).json({
        success: false,
        message: "You are not a member of this group.",
      });
    }

    // ==========================
    // Creator Must Be Participant
    // ==========================

    if (!participantIds.includes(loggedInUser)) {
      await session.abortTransaction();

      return res.status(400).json({
        success: false,
        message:
          "Expense creator must be included in participants.",
      });
    }

    // ==========================
    // Validate All Participants
    // ==========================

    const groupMemberIds = group.members.map(
      (member) => member.user.toString()
    );

    const invalidParticipants = participantIds.filter(
      (id) => !groupMemberIds.includes(id)
    );

    if (invalidParticipants.length > 0) {
      await session.abortTransaction();

      return res.status(400).json({
        success: false,
        message:
          "One or more participants are not group members.",
      });
    }

    // ==========================
    // Part 2 Starts Here...
    // ==========================
        // ==========================
    // Calculate Participant Data
    // ==========================

    let participantData = [];

    switch (splitType) {

      case "EQUAL":
        participantData = calculateEqualSplit(
          Number(amount),
          participants
        );
        break;

      case "UNEQUAL":
        participantData = calculateUnequalSplit(
          Number(amount),
          participants
        );
        break;

      case "PERCENTAGE":
        participantData = calculatePercentageSplit(
          Number(amount),
          participants
        );
        break;

      default:
        await session.abortTransaction();

        return res.status(400).json({
          success: false,
          message: "Invalid split type.",
        });

    }

    // ==========================
    // Create Approval Array
    // ==========================

    const approvalData = participantData.map((participant) => ({

      user: participant.user,

      status:
        participant.user.toString() === loggedInUser
          ? "APPROVED"
          : "PENDING",

      approvedAt:
        participant.user.toString() === loggedInUser
          ? new Date()
          : null,

      comment: ""

    }));


    // ==========================
    // Approval Summary
    // ==========================

    const approvalSummary = {

      approvedCount: 1,

      totalMembers: participantData.length

    };


    // ==========================
    // Expense Status
    // ==========================

    let expenseStatus = "PENDING";

    if (approvalSummary.approvedCount === approvalSummary.totalMembers) {

      expenseStatus = "APPROVED";

    }


    // ==========================
    // Create Expense Object
    // ==========================

    const expenseData = {

      group: groupId,

      paidBy: loggedInUser,

      title: title.trim(),

      description: description ? description.trim() : "",

      amount: Number(amount),

      currency: currency || "INR",

      category: category || "Other",

      billImage: billImage || "",

      splitType,

      status: expenseStatus,

      participants: participantData,

      approvals: approvalData,

      approvalSummary

    };


    // ==========================
    // Save Expense
    // ==========================

    const expense = await Expense.create(

      [expenseData],

      { session }

    );


    // ==========================
    // Commit Transaction
    // ==========================

    await session.commitTransaction();


    // ==========================
    // Success Response
    // ==========================

    return res.status(201).json({

      success: true,

      message: "Expense created successfully.",

      data: expense[0]

    });

  } catch (error) {

    // ==========================
    // Rollback Transaction
    // ==========================

    await session.abortTransaction();

    return res.status(500).json({

      success: false,

      message: error.message

    });

  } finally {

    // ==========================
    // End Session
    // ==========================

    session.endSession();

  }

};

const approveExpense = async (req, res) => {
  try {

    const { expenseId } = req.params;

    const loggedInUser = req.user.id;

    // ==========================
    // Find Expense
    // ==========================

    const expense = await Expense.findById(expenseId);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found.",
      });
    }

    // ==========================
    // Check User Exists in Approval List
    // ==========================

    const approval = expense.approvals.find(
      (item) => item.user.toString() === loggedInUser
    );

    if (!approval) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to approve this expense.",
      });
    }

    // ==========================
    // Already Approved
    // ==========================

    if (approval.status === "APPROVED") {
      return res.status(400).json({
        success: false,
        message: "Expense already approved.",
      });
    }

    // ==========================
    // Already Rejected
    // ==========================

    if (approval.status === "REJECTED") {
      return res.status(400).json({
        success: false,
        message: "You have already rejected this expense.",
      });
    }

    // ==========================
    // Approve
    // ==========================

    approval.status = "APPROVED";
    approval.approvedAt = new Date();

    // ==========================
    // Update Summary
    // ==========================

    expense.approvalSummary.approvedCount += 1;

    // ==========================
    // Check Everyone Approved
    // ==========================

    const allApproved = expense.approvals.every(
      (item) => item.status === "APPROVED"
    );

    if (allApproved) {
      expense.status = "APPROVED";
    }

    await expense.save();

    return res.status(200).json({
      success: true,
      message: "Expense approved successfully.",
      data: expense,
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};
const getGroupExpenses = async (req, res) => {

  try {

    const { groupId } = req.params;

    const loggedInUser = req.user.id;

    // ==========================
    // Check Group Exists
    // ==========================

    const group = await Group.findById(groupId);

    if (!group) {

      return res.status(404).json({

        success: false,

        message: "Group not found."

      });

    }

    // ==========================
    // Check Member
    // ==========================

    const isMember = group.members.some(

      member => member.user.toString() === loggedInUser

    );

    if (!isMember) {

      return res.status(403).json({

        success: false,

        message: "You are not a member of this group."

      });

    }

    // ==========================
    // Fetch Expenses
    // ==========================

    const expenses = await Expense.find({

      group: groupId

    })
      .populate("paidBy", "name email")
      .populate("participants.user", "name email")
      .sort({ createdAt: -1 });

    // ==========================
    // Response
    // ==========================

    return res.status(200).json({

      success: true,

      count: expenses.length,

      data: expenses

    });

  } catch (error) {

    return res.status(500).json({

      success: false,

      message: error.message

    });

  }

};
const rejectExpense = async (req, res) => {
  try {

    const { expenseId } = req.params;
    const { comment } = req.body;

    const loggedInUser = req.user.id;

    // ==========================
    // Find Expense
    // ==========================

    const expense = await Expense.findById(expenseId);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found.",
      });
    }

    // ==========================
    // Already Rejected
    // ==========================

    if (expense.status === "REJECTED") {
      return res.status(400).json({
        success: false,
        message: "Expense is already rejected.",
      });
    }

    // ==========================
    // Find Approval
    // ==========================

    const approval = expense.approvals.find(
      (item) => item.user.toString() === loggedInUser
    );

    if (!approval) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to reject this expense.",
      });
    }

    // ==========================
    // Already Approved
    // ==========================

    if (approval.status === "APPROVED") {
      return res.status(400).json({
        success: false,
        message: "You have already approved this expense.",
      });
    }

    // ==========================
    // Already Rejected
    // ==========================

    if (approval.status === "REJECTED") {
      return res.status(400).json({
        success: false,
        message: "You have already rejected this expense.",
      });
    }

    // ==========================
    // Reject Expense
    // ==========================

    approval.status = "REJECTED";
    approval.comment = comment || "";
    approval.approvedAt = new Date();

    expense.status = "REJECTED";

    await expense.save();

    return res.status(200).json({
      success: true,
      message: "Expense rejected successfully.",
      data: expense,
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};
const updateExpense = async (req, res) => {

  try {

    const { expenseId } = req.params;

    const loggedInUser = req.user.id;

    const {
      title,
      description,
      amount,
      category
    } = req.body;

    // ==========================
    // Find Expense
    // ==========================

    const expense = await Expense.findById(expenseId);

    if (!expense) {

      return res.status(404).json({
        success: false,
        message: "Expense not found."
      });

    }

    // ==========================
    // Only Creator Can Update
    // ==========================

    if (expense.paidBy.toString() !== loggedInUser) {

      return res.status(403).json({
        success: false,
        message: "Only expense creator can update."
      });

    }

    // ==========================
    // Approved Expense Lock
    // ==========================

    if (expense.status === "APPROVED") {

      return res.status(400).json({
        success: false,
        message: "Approved expense cannot be updated."
      });

    }

    // ==========================
    // Update Fields
    // ==========================

    if (title) expense.title = title;

    if (description !== undefined)
      expense.description = description;

    if (amount)
      expense.amount = Number(amount);

    if (category)
      expense.category = category;

    // ==========================
    // Reset Approval Workflow
    // ==========================

    expense.status = "PENDING";

    expense.approvals.forEach((item) => {

      if (item.user.toString() === loggedInUser) {

        item.status = "APPROVED";
        item.approvedAt = new Date();

      } else {

        item.status = "PENDING";
        item.approvedAt = null;

      }

      item.comment = "";

    });

    expense.approvalSummary.approvedCount = 1;

    await expense.save();

    return res.status(200).json({

      success: true,

      message: "Expense updated successfully.",

      data: expense

    });

  } catch (error) {

    return res.status(500).json({

      success: false,

      message: error.message

    });

  }

};
const deleteExpense = async (req, res) => {

  try {

    const { expenseId } = req.params;

    const loggedInUser = req.user.id;

    // ==========================
    // Find Expense
    // ==========================

    const expense = await Expense.findById(expenseId);

    if (!expense) {

      return res.status(404).json({
        success: false,
        message: "Expense not found."
      });

    }

    // ==========================
    // Find Group
    // ==========================

    const group = await Group.findById(expense.group);

    if (!group) {

      return res.status(404).json({
        success: false,
        message: "Group not found."
      });

    }

    // ==========================
    // Find Current Member
    // ==========================

    const currentMember = group.members.find(
      (member) => member.user.toString() === loggedInUser
    );

    if (!currentMember) {

      return res.status(403).json({
        success: false,
        message: "You are not a member of this group."
      });

    }

    // ==========================
    // Permission Check
    // ==========================

    const isCreator =
      expense.paidBy.toString() === loggedInUser;

    const isAdmin =
      currentMember.role === "OWNER" ||
      currentMember.role === "ADMIN";

    if (!isCreator && !isAdmin) {

      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this expense."
      });

    }

    // ==========================
    // Delete Expense
    // ==========================

    await Expense.findByIdAndDelete(expenseId);

    return res.status(200).json({

      success: true,

      message: "Expense deleted successfully."

    });

  } catch (error) {

    return res.status(500).json({

      success: false,

      message: error.message

    });

  }

};
module.exports = {
  createExpense,
  getGroupExpenses,
  approveExpense,
  rejectExpense,
  updateExpense,
    deleteExpense
};