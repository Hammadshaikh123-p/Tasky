const Task = require("../models/Task");
const Attachment = require("../models/Attachment");
const mongoose = require("mongoose");

// Check task access
const getAccessibleTask = async (req) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return null;
    }

    const filter = { _id: req.params.id };

    if (req.user.role !== "manager") {
        filter.assignedTo = req.user._id;
    }

    return Task.findOne(filter);
};

// Upload Attachment
exports.uploadAttachment = async (req, res) => {
    try {
        const task = await getAccessibleTask(req);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Please select a file"
            });
        }

        const attachment = await Attachment.create({
            task: task._id,
            fileName: req.file.originalname,
            mimeType: req.file.mimetype,
            data: req.file.buffer,
            uploadedBy: req.user._id
        });

        res.status(201).json({
            message: "Attachment uploaded successfully",
            attachment: {
                _id: attachment._id,
                fileName: attachment.fileName,
                mimeType: attachment.mimeType,
                uploadedBy: attachment.uploadedBy
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "File upload failed"
        });
    }
};

// Get Attachments
exports.getAttachments = async (req, res) => {
    try {
        const task = await getAccessibleTask(req);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const attachments = await Attachment.find({
            task: task._id
        }).populate("uploadedBy", "name email");

        res.json(attachments);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch attachments"
        });
    }
};

// Download Attachment
exports.downloadAttachment = async (req, res) => {
    try {
        const task = await getAccessibleTask(req);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const attachment = await Attachment.findOne({
            _id: req.params.attachmentId,
            task: task._id
        }).select("+data");

        if (!attachment) {
            return res.status(404).json({
                message: "Attachment not found"
            });
        }

        res.attachment(attachment.fileName);
        res.setHeader(
            "Content-Type",
            "application/octet-stream"
        );
        res.setHeader(
            "X-Content-Type-Options",
            "nosniff"
        );

        res.send(attachment.data);

    } catch (error) {
        res.status(500).json({
            message: "Download failed"
        });
    }
};

// Delete Attachment
exports.deleteAttachment = async (req, res) => {
    try {
        const task = await getAccessibleTask(req);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const attachment = await Attachment.findOne({
            _id: req.params.attachmentId,
            task: task._id
        });

        if (!attachment) {
            return res.status(404).json({
                message: "Attachment not found"
            });
        }

        if (
            req.user.role !== "manager" &&
            !attachment.uploadedBy.equals(req.user._id)
        ) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        await attachment.deleteOne();

        res.json({
            message: "Attachment deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete attachment"
        });
    }
};