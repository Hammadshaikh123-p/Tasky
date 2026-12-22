const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        assignedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        priority: {
            type: String,
            enum: ["low", "medium", "high", "urgent"],
            default: "medium"
        },

        status: {
            type: String,
            enum: ["pending", "in-progress", "completed", "overdue"],
            default: "pending"
        },

        startDate: {
            type: Date,
            required: true
        },

        dueDate: {
            type: Date,
            required: true
        },

        subtasks: [
            {
                title: {
                    type: String,
                    required: true,
                    trim: true
                },
                completed: {
                    type: Boolean,
                    default: false
                }
            }
        ],

        comments: [
            {
                user: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                    required: true
                },
                message: {
                    type: String,
                    required: true,
                    trim: true
                },
                createdAt: {
                    type: Date,
                    default: Date.now
                }
            }
        ],

        attachments: [
            {
                fileName: String,
                fileUrl: String,
                uploadedBy: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User"
                },
                uploadedAt: {
                    type: Date,
                    default: Date.now
                }
            }
        ]
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Task", taskSchema);