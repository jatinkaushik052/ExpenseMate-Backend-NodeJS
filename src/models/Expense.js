const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
    {
        // Group
        group: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Group",
            required: true,
        },

        // Who Paid
        paidBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        // Expense Title
        title: {
            type: String,
            required: true,
            trim: true,
        },

        // Optional Description
        description: {
            type: String,
            default: "",
            trim: true,
        },

        // Total Expense Amount
        amount: {
            type: Number,
            required: true,
            min: 1,
        },

        // Category
        category: {
            type: String,
            enum: [
                "Food",
                "Travel",
                "Hotel",
                "Fuel",
                "Shopping",
                "Bills",
                "Other",
            ],
            default: "Other",
        },

        // Expense Status
        status: {
            type: String,
            enum: ["PENDING", "APPROVED", "REJECTED"],
            default: "PENDING",
        },

        // Expense Participants
        participants: [

            {
                user: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                },

                shareAmount: {
                    type: Number,
                    required: true,
                },

                percentage: {
                    type: Number,
                    default: 0,
                }
            }

        ],

        // Approval List
        approvals: [
            {
                user: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                    required: true,
                },

                status: {
                    type: String,
                    enum: ["PENDING", "APPROVED", "REJECTED"],
                    default: "PENDING",
                },
                billImage: {
                    type: String,
                    default: "",
                },
                splitType: {
                    type: String,
                    enum: ["EQUAL", "UNEQUAL", "PERCENTAGE"],
                    default: "EQUAL",
                },
                currency: {
                    type: String,
                    default: "INR",
                },
                comment: {
                    type: String,
                    default: "",
                },

                approvedAt: {
                    type: Date,
                },
            },
        ],
        approvalSummary: {
            approvedCount: {
                type: Number,
                default: 0,
            },
            totalMembers: {
                type: Number,
                default: 0,
            }
        },
    },
    {
        timestamps: true,
    },

);

module.exports = mongoose.model("Expense", expenseSchema);