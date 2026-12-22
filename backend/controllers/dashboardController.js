const Task = require("../models/Task");
const User = require("../models/User");

// Dashboard Statistics
exports.getStats = async (req, res) => {
    try {
        const isManager = req.user.role === "manager";

        const filter = isManager
            ? {}
            : { assignedTo: req.user._id };

        const tasks = await Task.find(filter);
        const now = new Date();

        const total = tasks.length;

        const completed = tasks.filter(
            t => t.status === "completed"
        ).length;

        const overdue = tasks.filter(
            t => t.status !== "completed" &&
            (t.dueDate < now || t.status === "overdue")
        ).length;

        const pending = tasks.filter(
            t => t.status === "pending" &&
            t.dueDate >= now
        ).length;

        const inProgress = tasks.filter(
            t => t.status === "in-progress" &&
            t.dueDate >= now
        ).length;

        const totalEmployees = isManager
            ? await User.countDocuments({ role: "employee" })
            : 0;

        const completionRate = total
            ? Math.round((completed / total) * 100)
            : 0;

        res.json({
            total,
            pending,
            inProgress,
            completed,
            overdue,
            totalEmployees,
            completionRate
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch dashboard statistics"
        });
    }
};

// Employee Performance Reports
exports.getEmployeePerformance = async (req, res) => {
    try {
        const employees = await User.find({
            role: "employee"
        }).select("name email");

        const tasks = await Task.find();
        const now = new Date();

        const reports = employees.map(employee => {
            const assigned = tasks.filter(
                task => task.assignedTo.equals(employee._id)
            );

            const completed = assigned.filter(
                task => task.status === "completed"
            ).length;

            const overdue = assigned.filter(
                task => task.status !== "completed" &&
                (task.dueDate < now ||
                 task.status === "overdue")
            ).length;

            return {
                employeeId: employee._id,
                name: employee.name,
                email: employee.email,
                totalTasks: assigned.length,
                completedTasks: completed,
                remainingTasks: assigned.length - completed,
                overdueTasks: overdue,
                completionRate: assigned.length
                    ? Math.round(
                        completed / assigned.length * 100
                    )
                    : 0
            };
        });

        res.json(reports);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch employee reports"
        });
    }
};