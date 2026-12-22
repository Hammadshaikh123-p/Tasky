const Task = require("../models/Task");

const updateOverdueTasks = async () => {
    try {
        await Task.updateMany(
            {
                dueDate: { $lt: new Date() },
                status: {
                    $in: ["pending", "in-progress"]
                }
            },
            {
                $set: { status: "overdue" }
            }
        );

    } catch (error) {
        console.error(
            "Overdue update error:",
            error.message
        );
    }
};

module.exports = updateOverdueTasks;
