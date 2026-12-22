const mongoose = require("mongoose");

const attachmentSchema = new mongoose.Schema(
    {
        task: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Task",
            required: true
        },

        fileName: {
            type: String,
            required: true
        },

        mimeType: {
            type: String,
            required: true
        },

        data: {
            type: Buffer,
            required: true,
            select: false
        },

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "Attachment",
    attachmentSchema
);