const Expense = require("../models/Expense");
const Group = require("../models/Group");

/**
 * =====================================================
 * Get Group Balance
 * GET /api/groups/:groupId/balance
 * =====================================================
 */

const getGroupBalance = async (req, res) => {
  try {
    const { groupId } = req.params;
    const loggedInUser = req.user.id;

    // ==========================
    // Check Group Exists
    // ==========================

    const group = await Group.findById(groupId).populate(
      "members.user",
      "name email"
    );

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found.",
      });
    }

    // ==========================
    // Check User is Member
    // ==========================

    const isMember = group.members.some(
      (member) => member.user._id.toString() === loggedInUser
    );

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this group.",
      });
    }

    // ==========================
    // Get Approved Expenses
    // ==========================

    const expenses = await Expense.find({
      group: groupId,
      status: "APPROVED",
    });

    // ==========================
    // Balance Object
    // ==========================

    const balances = {};

    // Initialize Every Member

    group.members.forEach((member) => {
      balances[member.user._id.toString()] = {
        userId: member.user._id,
        name: member.user.name,
        email: member.user.email,
        paid: 0,
        share: 0,
        balance: 0,
      };
    });

    // ==========================
    // Calculate Paid & Share
    // ==========================

    expenses.forEach((expense) => {
      const payerId = expense.paidBy.toString();

      balances[payerId].paid += expense.amount;

      expense.participants.forEach((participant) => {
        const userId = participant.user.toString();

        balances[userId].share += participant.shareAmount;
      });
    });

    // ==========================
    // Final Balance
    // ==========================

    Object.values(balances).forEach((member) => {
      member.balance = member.paid - member.share;
    });

    // ==========================
    // Build Summary
    // ==========================

    const summary = Object.values(balances).map((member) => ({
      userId: member.userId,
      name: member.name,
      email: member.email,
      paid: member.paid,
      share: member.share,
      balance: member.balance,
      status:
        member.balance > 0
          ? "GET"
          : member.balance < 0
          ? "GIVE"
          : "SETTLED",
    }));

    return res.status(200).json({
      success: true,
      totalExpenses: expenses.length,
      data: summary,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getGroupBalance,
};