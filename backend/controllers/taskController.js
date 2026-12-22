const Task = require("../models/Task");
const User = require("../models/User");
const mongoose = require("mongoose");

// Create Task - Manager Only
exports.createTask = async (req, res) => {
    try {
        const {
            title,
            description,
            assignedTo,
            priority,
            startDate,
            dueDate
        } = req.body;

        if (!title || !assignedTo || !startDate || !dueDate) {
            return res.status(400).json({
                message: "Required fields are missing"
            });
        }

        if (!mongoose.isValidObjectId(assignedTo)) {
            return res.status(400).json({
                message: "Invalid employee ID"
            });
        }

        const employee = await User.findOne({
            _id: assignedTo,
            role: "employee"
        });

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        const start = new Date(startDate);
        const due = new Date(dueDate);

        if (isNaN(start.getTime()) ||
            isNaN(due.getTime()) ||
            due < start) {
            return res.status(400).json({
                message: "Invalid task dates"
            });
        }

        const task = await Task.create({
            title,
            description,
            assignedTo,
            priority,
            startDate,
            dueDate,
            createdBy: req.user._id
        });

        res.status(201).json({
            message: "Task created successfully",
            task
        });

    } catch (error) {
        res.status(error.name === "ValidationError" ? 400 : 500).json({
            message: "Task creation failed"
        });
    }
};

// Get Tasks
exports.getTasks = async (req, res) => {
    try {
        const filter = req.user.role === "manager"
            ? {}
            : { assignedTo: req.user._id };

        const tasks = await Task.find(filter)
            .populate("assignedTo", "name email role")
            .populate("createdBy", "name email")
            .populate("comments.user", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json(tasks);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch tasks"
        });
    }
};

// Update Task
exports.updateTask = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        if (req.user.role === "manager") {
            const fields = [
                "title",
                "description",
                "priority",
                "status",
                "startDate",
                "dueDate"
            ];

            fields.forEach(field => {
                if (req.body[field] !== undefined) {
                    task[field] = req.body[field];
                }
            });

            if (req.body.assignedTo !== undefined) {
                if (!mongoose.isValidObjectId(req.body.assignedTo)) {
                    return res.status(400).json({
                        message: "Invalid employee ID"
                    });
                }

                const employee = await User.findOne({
                    _id: req.body.assignedTo,
                    role: "employee"
                });

                if (!employee) {
                    return res.status(404).json({
                        message: "Employee not found"
                    });
                }

                task.assignedTo = employee._id;
            }

        } else {
            if (!task.assignedTo.equals(req.user._id)) {
                return res.status(403).json({
                    message: "Access denied"
                });
            }

            const allowedStatuses = [
                "pending",
                "in-progress",
                "completed"
            ];

            if (!allowedStatuses.includes(req.body.status)) {
                return res.status(400).json({
                    message: "Invalid status"
                });
            }

            task.status = req.body.status;
        }

        if (task.dueDate < task.startDate) {
            return res.status(400).json({
                message: "Due date cannot be before start date"
            });
        }

        await task.save();

        res.status(200).json({
            message: "Task updated successfully",
            task
        });

    } catch (error) {
        const invalid = ["ValidationError", "CastError"]
            .includes(error.name);

        res.status(invalid ? 400 : 500).json({
            message: "Task update failed"
        });
    }
};

// Delete Task - Manager Only
exports.deleteTask = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const task = await Task.findByIdAndDelete(
            req.params.id
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Task deletion failed"
        });
    }
};