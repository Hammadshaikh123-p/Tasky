import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import {
    addDays,
    differenceInCalendarDays,
    format
} from "date-fns";
import api from "../api/axios";
import "./Gantt.css";

const statusColors = {
    pending: "#f59e0b",
    "in-progress": "#2563eb",
    completed: "#16a34a",
    overdue: "#dc2626"
};

const toLocalDate = (value) => {
    const [year, month, day] = value
        .slice(0, 10)
        .split("-")
        .map(Number);

    return new Date(year, month - 1, day);
};

export default function Gantt() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [filter, setFilter] = useState("all");

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const response = await api.get("/tasks");
                setTasks(response.data);
            } catch {
                setError("Failed to load tasks");
            } finally {
                setLoading(false);
            }
        };

        fetchTasks();
    }, []);

    const filteredTasks = tasks.filter(task =>
        task.startDate &&
        task.dueDate &&
        (filter === "all" || task.status === filter)
    );

    const today = toLocalDate(format(new Date(), "yyyy-MM-dd"));

    const startDate = filteredTasks.length
        ? new Date(Math.min(
            ...filteredTasks.map(task =>
                toLocalDate(task.startDate).getTime()
            )
        ))
        : today;

    const endDate = filteredTasks.length
        ? new Date(Math.max(
            ...filteredTasks.map(task =>
                toLocalDate(task.dueDate).getTime()
            )
        ))
        : addDays(today, 6);

    const totalDays = Math.max(
        7,
        differenceInCalendarDays(endDate, startDate) + 1
    );

    const days = Array.from(
        { length: totalDays },
        (_, index) => addDays(startDate, index)
    );

    const dayWidth = 65;
    const timelineWidth = totalDays * dayWidth;

    if (loading) return <p>Loading Gantt chart...</p>;

    if (error) return <p>{error}</p>;

    return (
        <div className="gantt-page">

            <div className="tasks-heading">
                <div>
                    <h1>Gantt Chart</h1>
                    <p>
                        Visualize task timelines and project deadlines.
                    </p>
                </div>

                <select
                    className="gantt-filter"
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                >
                    <option value="all">All Tasks</option>
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="overdue">Overdue</option>
                </select>
            </div>

            <div className="gantt-legend">
                {Object.entries(statusColors).map(
                    ([status, color]) => (
                        <div key={status}>
                            <span
                                style={{ backgroundColor: color }}
                            />
                            {status.replace("-", " ")}
                        </div>
                    )
                )}
            </div>

            <div className="gantt-container">

                <div className="gantt-scroll">

                    <div
                        className="gantt-table"
                        style={{
                            width: 240 + timelineWidth
                        }}
                    >

                        <div className="gantt-header">

                            <div className="gantt-task-label">
                                Task Name
                            </div>

                            <div className="gantt-days">

                                {days.map((day, index) => (
                                    <div
                                        key={index}
                                        className={
                                            `gantt-day ${
                                                format(day, "yyyy-MM-dd") ===
                                                format(today, "yyyy-MM-dd")
                                                    ? "gantt-today"
                                                    : ""
                                            }`
                                        }
                                        style={{ width: dayWidth }}
                                    >
                                        <strong>
                                            {format(day, "dd")}
                                        </strong>

                                        <small>
                                            {format(day, "MMM")}
                                        </small>
                                    </div>
                                ))}

                            </div>

                        </div>

                        {filteredTasks.map(task => {
                            const offset =
                                differenceInCalendarDays(
                                    toLocalDate(task.startDate),
                                    startDate
                                );

                            const duration =
                                differenceInCalendarDays(
                                    toLocalDate(task.dueDate),
                                    toLocalDate(task.startDate)
                                ) + 1;

                            return (
                                <div
                                    className="gantt-row"
                                    key={task._id}
                                >

                                    <div className="gantt-task-label">

                                        <Link
                                            to={`/tasks/${task._id}`}
                                        >
                                            {task.title}
                                        </Link>

                                        <small>
                                            {task.assignedTo?.name ||
                                                "Unassigned"}
                                        </small>

                                    </div>

                                    <div
                                        className="gantt-timeline"
                                        style={{
                                            width: timelineWidth,
                                            backgroundSize:
                                                `${dayWidth}px 100%`
                                        }}
                                    >

                                        <Link
                                            to={`/tasks/${task._id}`}
                                            className="gantt-bar"
                                            title={
                                                `${task.title} - ${duration} days`
                                            }
                                            style={{
                                                left: offset * dayWidth + 4,
                                                width: Math.max(
                                                    20,
                                                    duration * dayWidth - 8
                                                ),
                                                backgroundColor:
                                                    statusColors[task.status] ||
                                                    "#4f46e5"
                                            }}
                                        >
                                            {duration}d
                                        </Link>

                                    </div>

                                </div>
                            );
                        })}

                    </div>

                </div>

                {!filteredTasks.length && (
                    <div className="gantt-empty">
                        <CalendarDays size={40} />
                        <p>No scheduled tasks found.</p>
                    </div>
                )}

            </div>

        </div>
    );
}