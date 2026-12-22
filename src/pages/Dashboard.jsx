import { useEffect, useState } from "react";
import {
    ClipboardList,
    CheckCircle2,
    Clock,
    Hourglass,
    AlertCircle,
    Users
} from "lucide-react";

import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";

import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import "./Dashboard.css";

export default function Dashboard() {
    const { user, isManager } = useAuth();

    const [stats, setStats] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const [statsRes, tasksRes] = await Promise.all([
                    api.get("/dashboard/stats"),
                    api.get("/tasks")
                ]);

                setStats(statsRes.data);
                setTasks(tasksRes.data);

            } catch {
                setError("Failed to load dashboard data");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    if (loading) {
        return <p>Loading dashboard...</p>;
    }

    if (error) {
        return <p className="dashboard-error">{error}</p>;
    }

    const cards = [
        {
            title: "Total Tasks",
            value: stats.total,
            icon: ClipboardList,
            color: "#4f46e5"
        },
        {
            title: "Completed",
            value: stats.completed,
            icon: CheckCircle2,
            color: "#16a34a"
        },
        {
            title: "In Progress",
            value: stats.inProgress,
            icon: Clock,
            color: "#2563eb"
        },
        {
            title: "Pending",
            value: stats.pending,
            icon: Hourglass,
            color: "#d97706"
        },
        {
            title: "Overdue",
            value: stats.overdue,
            icon: AlertCircle,
            color: "#dc2626"
        },
        ...(isManager ? [{
            title: "Employees",
            value: stats.totalEmployees,
            icon: Users,
            color: "#9333ea"
        }] : [])
    ];

    const chartData = [
        { name: "Completed", value: stats.completed, color: "#16a34a" },
        { name: "In Progress", value: stats.inProgress, color: "#2563eb" },
        { name: "Pending", value: stats.pending, color: "#f59e0b" },
        { name: "Overdue", value: stats.overdue, color: "#dc2626" }
    ].filter(item => item.value > 0);

    return (
        <div className="dashboard-page">

            <div className="dashboard-welcome">
                <h1>Welcome, {user?.name}! 👋</h1>
                <p>Here's what's happening in your workspace.</p>
            </div>

            <div className="stats-grid">
                {cards.map(({ title, value, icon: Icon, color }) => (
                    <div className="stat-card" key={title}>
                        <div
                            className="stat-icon"
                            style={{
                                color,
                                backgroundColor: `${color}15`
                            }}
                        >
                            <Icon size={24} />
                        </div>

                        <p>{title}</p>
                        <h2>{value}</h2>
                    </div>
                ))}
            </div>

            <div className="dashboard-charts">

                <div className="dashboard-card">
                    <h3>Task Overview</h3>

                    {chartData.length ? (
                        <ResponsiveContainer width="100%" height={280}>
                            <PieChart>
                                <Pie
                                    data={chartData}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius={60}
                                    outerRadius={95}
                                    paddingAngle={4}
                                >
                                    {chartData.map(item => (
                                        <Cell
                                            key={item.name}
                                            fill={item.color}
                                        />
                                    ))}
                                </Pie>

                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="empty-message">
                            No tasks available
                        </p>
                    )}
                </div>

                <div className="dashboard-card">
                    <h3>Completion Rate</h3>

                    <div className="completion-number">
                        {stats.completionRate}%
                    </div>

                    <div className="completion-track">
                        <div
                            className="completion-fill"
                            style={{
                                width: `${stats.completionRate}%`
                            }}
                        />
                    </div>

                    <p className="completion-text">
                        {stats.completed} of {stats.total} tasks completed
                    </p>
                </div>

            </div>

            <div className="dashboard-card">
                <h3>Recent Tasks</h3>

                <div className="table-wrapper">
                    <table className="dashboard-table">
                        <thead>
                            <tr>
                                <th>Task Name</th>
                                <th>Assigned To</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Due Date</th>
                            </tr>
                        </thead>

                        <tbody>
                            {tasks.slice(0, 5).map(task => (
                                <tr key={task._id}>
                                    <td>{task.title}</td>
                                    <td>{task.assignedTo?.name || "—"}</td>

                                    <td>
                                        <span className={`task-badge ${task.priority}`}>
                                            {task.priority}
                                        </span>
                                    </td>

                                    <td>
                                        <span className={`task-badge ${task.status}`}>
                                            {task.status}
                                        </span>
                                    </td>

                                    <td>
                                        {new Date(task.dueDate).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}

                            {!tasks.length && (
                                <tr>
                                    <td colSpan={5} className="empty-message">
                                        No tasks found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    );
}