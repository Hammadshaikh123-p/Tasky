const Task = require("../models/Task");

exports.getNotifications = async (req, res) => {
    try {
        const now = new Date();

        const next24Hours = new Date(
            now.getTime() + 24 * 60 * 60 * 1000
        );

        const filter = {
            status: { $ne: "completed" },
            dueDate: { $lte: next24Hours }
        };

        if (req.user.role !== "manager") {
            filter.assignedTo = req.user._id;
        }

        const tasks = await Task.find(filter)
            .populate("assignedTo", "name email")
            .sort({ dueDate: 1 });

        const notifications = tasks.map(task => {
            const overdue = task.dueDate < now;

            return {
                id: task._id,
                taskId: task._id,
                title: task.title,
                type: overdue ? "overdue" : "deadline",
                message: overdue
                    ? `${task.title} is overdue`
                    : `${task.title} is due within 24 hours`,
                dueDate: task.dueDate,
                assignedTo: task.assignedTo
            };
        });

        res.status(200).json(notifications);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch notifications"
        });
    }
};