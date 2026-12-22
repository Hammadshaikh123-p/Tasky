import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Bell,
    Clock,
    AlertCircle,
    ArrowRight,
    RefreshCw
} from "lucide-react";
import api from "../api/axios";
import "./Notifications.css";

export default function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [filter, setFilter] = useState("all");

    const fetchNotifications = async () => {
        setLoading(true);

        try {
            const response = await api.get("/notifications");

            setNotifications(response.data);
            setError("");

        } catch {
            setError("Failed to load notifications");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();

        const interval = setInterval(
            fetchNotifications,
            60000
        );

        return () => clearInterval(interval);
    }, []);

    const isOverdue = (item) =>
        item.type === "overdue" ||
        new Date(item.dueDate) < new Date();

    const overdueCount = notifications.filter(
        isOverdue
    ).length;

    const upcomingCount =
        notifications.length - overdueCount;

    const filteredNotifications = notifications.filter(
        item => {
            if (filter === "overdue") return isOverdue(item);
            if (filter === "upcoming") return !isOverdue(item);
            return true;
        }
    );

    return (
        <div className="notifications-page">

            <div className="tasks-heading">
                <div>
                    <h1>Notifications</h1>
                    <p>
                        Stay updated with task deadlines.
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={fetchNotifications}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            <div className="notification-stats">

                <div className="notification-stat">
                    <div className="notification-icon purple">
                        <Bell size={23} />
                    </div>

                    <div>
                        <p>Total Notifications</p>
                        <h2>{notifications.length}</h2>
                    </div>
                </div>

                <div className="notification-stat">
                    <div className="notification-icon orange">
                        <Clock size={23} />
                    </div>

                    <div>
                        <p>Upcoming Deadlines</p>
                        <h2>{upcomingCount}</h2>
                    </div>
                </div>

                <div className="notification-stat">
                    <div className="notification-icon red">
                        <AlertCircle size={23} />
                    </div>

                    <div>
                        <p>Overdue Tasks</p>
                        <h2>{overdueCount}</h2>
                    </div>
                </div>

            </div>

            <div className="notification-panel">

                <div className="notification-tabs">

                    {[
                        ["all", "All"],
                        ["upcoming", "Upcoming"],
                        ["overdue", "Overdue"]
                    ].map(([value, label]) => (
                        <button
                            key={value}
                            className={
                                filter === value ? "active" : ""
                            }
                            onClick={() => setFilter(value)}
                        >
                            {label}
                        </button>
                    ))}

                </div>

                {error && (
                    <p className="notification-empty">
                        {error}
                    </p>
                )}

                {loading && !notifications.length && (
                    <p className="notification-empty">
                        Loading notifications...
                    </p>
                )}

                {!loading &&
                    !error &&
                    !filteredNotifications.length && (
                        <div className="notification-empty">
                            <Bell size={42} />
                            <h3>You're all caught up!</h3>
                            <p>No notifications found.</p>
                        </div>
                    )}

                {filteredNotifications.map(item => (
                    <div
                        className="notification-row"
                        key={item.id || item._id || item.taskId}
                    >

                        <div className={
                            `notification-icon ${
                                isOverdue(item) ? "red" : "orange"
                            }`
                        }>
                            {isOverdue(item)
                                ? <AlertCircle size={22} />
                                : <Clock size={22} />}
                        </div>

                        <div className="notification-content">

                            <h3>{item.title}</h3>

                            <p>{item.message}</p>

                            <small>
                                Due: {
                                    new Date(item.dueDate)
                                        .toLocaleDateString()
                                }
                            </small>

                        </div>

                        <Link
                            className="notification-link"
                            to={`/tasks/${item.taskId}`}
                        >
                            View Task
                            <ArrowRight size={16} />
                        </Link>

                    </div>
                ))}

            </div>

        </div>
    );
}