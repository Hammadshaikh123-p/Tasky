import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Calendar as BigCalendar,
    dateFnsLocalizer
} from "react-big-calendar";

import {
    format,
    parse,
    startOfWeek,
    getDay,
    addDays
} from "date-fns";

import { enUS } from "date-fns/locale";
import api from "../api/axios";

import "react-big-calendar/lib/css/react-big-calendar.css";
import "./Calendar.css";

const locales = {
    "en-US": enUS
};

const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales
});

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

export default function Calendar() {
    const navigate = useNavigate();

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [date, setDate] = useState(new Date());
    const [view, setView] = useState("month");

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const response = await api.get("/tasks");
                setTasks(response.data);
            } catch {
                setError("Failed to load calendar tasks");
            } finally {
                setLoading(false);
            }
        };

        fetchTasks();
    }, []);

    const events = tasks
        .filter(task => task.startDate && task.dueDate)
        .map(task => ({
            id: task._id,
            title: task.title,
            start: toLocalDate(task.startDate),
            end: addDays(toLocalDate(task.dueDate), 1),
            allDay: true,
            status: task.status
        }));

    const eventStyleGetter = (event) => ({
        style: {
            backgroundColor:
                statusColors[event.status] || "#4f46e5",
            border: "none",
            borderRadius: "5px",
            color: "white",
            padding: "4px 7px",
            fontSize: "12px"
        }
    });

    if (loading) return <p>Loading calendar...</p>;

    if (error) return <p>{error}</p>;

    return (
        <div className="calendar-page">

            <div className="tasks-heading">
                <div>
                    <h1>Calendar</h1>
                    <p>
                        View task schedules and upcoming deadlines.
                    </p>
                </div>
            </div>

            <div className="calendar-legend">

                {Object.entries(statusColors).map(
                    ([status, color]) => (
                        <div
                            className="calendar-legend-item"
                            key={status}
                        >
                            <span
                                style={{ backgroundColor: color }}
                            />

                            {status.replace("-", " ")}
                        </div>
                    )
                )}

            </div>

            <div className="calendar-container">

                <BigCalendar
                    localizer={localizer}
                    events={events}
                    startAccessor="start"
                    endAccessor="end"
                    date={date}
                    view={view}
                    onNavigate={setDate}
                    onView={setView}
                    views={["month", "week", "day", "agenda"]}
                    eventPropGetter={eventStyleGetter}
                    onSelectEvent={event =>
                        navigate(`/tasks/${event.id}`)
                    }
                    popup
                    style={{ height: 650 }}
                />

            </div>

        </div>
    );
}