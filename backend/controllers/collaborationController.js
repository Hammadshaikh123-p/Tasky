const Task = require("../models/Task");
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

    return await Task.findOne(filter);
};

// Add Subtask
exports.addSubtask = async (req, res) => {
    try {
        const task = await getAccessibleTask(req);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const { title } = req.body;

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Subtask title is required"
            });
        }

        task.subtasks.push({
            title: title.trim(),
            completed: false
        });

        await task.save();

        res.status(201).json({
            message: "Subtask added successfully",
            task
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to add subtask"
        });
    }
};

// Update Subtask
exports.updateSubtask = async (req, res) => {
    try {
        const task = await getAccessibleTask(req);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const subtask = task.subtasks.id(
            req.params.subtaskId
        );

        if (!subtask) {
            return res.status(404).json({
                message: "Subtask not found"
            });
        }

        if (typeof req.body.completed !== "boolean") {
            return res.status(400).json({
                message: "Completed must be true or false"
            });
        }

        subtask.completed = req.body.completed;

        await task.save();

        res.json({
            message: "Subtask updated successfully",
            task
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update subtask"
        });
    }
};

// Delete Subtask
exports.deleteSubtask = async (req, res) => {
    try {
        const task = await getAccessibleTask(req);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const subtask = task.subtasks.id(
            req.params.subtaskId
        );

        if (!subtask) {
            return res.status(404).json({
                message: "Subtask not found"
            });
        }

        subtask.deleteOne();

        await task.save();

        res.json({
            message: "Subtask deleted successfully",
            task
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete subtask"
        });
    }
};

// Add Comment
exports.addComment = async (req, res) => {
    try {
        const task = await getAccessibleTask(req);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const { message } = req.body;

        if (typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                message: "Comment is required"
            });
        }

        task.comments.push({
            user: req.user._id,
            message: message.trim()
        });

        await task.save();

        await task.populate(
            "comments.user",
            "name email role"
        );

        res.status(201).json({
            message: "Comment added successfully",
            task
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to add comment"
        });
    }
};