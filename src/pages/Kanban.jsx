import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    DndContext,
    useDraggable,
    useDroppable,
    PointerSensor,
    KeyboardSensor,
    useSensor,
    useSensors
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { CalendarDays, GripVertical } from "lucide-react";
import api from "../api/axios";
import toast from "react-hot-toast";
import "./Kanban.css";

const columns = [
    { id: "pending", title: "Pending", color: "#f59e0b" },
    { id: "in-progress", title: "In Progress", color: "#2563eb" },
    { id: "completed", title: "Completed", color: "#16a34a" },
    { id: "overdue", title: "Overdue", color: "#dc2626" }
];

function TaskCard({ task, onStatusChange, saving }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        isDragging
    } = useDraggable({
        id: task._id,
        disabled: saving
    });

    const style = {
        transform: CSS.Translate.toString(transform),
        zIndex: isDragging ? 100 : 1,
        position: "relative",
        opacity: isDragging ? 0.8 : 1
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className="kanban-task"
        >
            <div className="kanban-task-top">
                <span className={`task-badge ${task.priority}`}>
                    {task.priority}
                </span>

                <button
                    className="drag-handle"
                    aria-label="Drag task"
                    {...listeners}
                    {...attributes}
                >
                    <GripVertical size={19} />
                </button>
            </div>

            <Link
                to={`/tasks/${task._id}`}
                className="kanban-task-title"
            >
                {task.title}
            </Link>

            <p>{task.description || "No description"}</p>

            <div className="kanban-task-footer">
                <div className="kanban-date">
                    <CalendarDays size={14} />
                    {new Date(task.dueDate).toLocaleDateString()}
                </div>

                <div
                    className="kanban-avatar"
                    title={task.assignedTo?.name || "Unassigned"}
                >
                    {task.assignedTo?.name?.charAt(0) || "U"}
                </div>
            </div>

            <select
                className="kanban-status-select"
                aria-label="Task status"
                value={task.status}
                disabled={saving}
                onChange={e =>
                    onStatusChange(task._id, e.target.value)
                }
            >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                {task.status === "overdue" && (
                    <option value="overdue" disabled>Overdue</option>
                )}
            </select>
        </div>
    );
}

function KanbanColumn({ column, tasks, onStatusChange, saving }) {
    const { setNodeRef, isOver } = useDroppable({
        id: column.id,
        disabled: column.id === "overdue" || saving
    });

    return (
        <div
            ref={setNodeRef}
            className={`kanban-column ${isOver ? "drag-over" : ""}`}
        >
            <div className="kanban-column-heading">
                <span
                    className="status-dot"
                    style={{ background: column.color }}
                />

                <h3>{column.title}</h3>

                <span className="kanban-count">
                    {tasks.length}
                </span>
            </div>

            <div className="kanban-task-list">
                {tasks.map(task => (
                    <TaskCard
                        key={task._id}
                        task={task}
                        onStatusChange={onStatusChange}
                        saving={saving}
                    />
                ))}

                {!tasks.length && (
                    <div className="kanban-empty">
                        No tasks
                    </div>
                )}
            </div>
        </div>
    );
}

export default function Kanban() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5
            }
        }),
        useSensor(KeyboardSensor)
    );

    const fetchTasks = async () => {
        try {
            const response = await api.get("/tasks");
            setTasks(response.data);
            setError("");
        } catch {
            setError("Failed to load tasks");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const updateStatus = async (taskId, newStatus) => {
        if (saving || newStatus === "overdue") return;

        const task = tasks.find(item => item._id === taskId);

        if (!task || task.status === newStatus) return;

        setSaving(true);

        try {
            await api.put(`/tasks/${taskId}`, {
                status: newStatus
            });

            await fetchTasks();
            toast.success("Task status updated");
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to update task"
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDragEnd = ({ active, over }) => {
        if (!over) return;

        updateStatus(active.id, over.id);
    };

    if (loading) return <p>Loading Kanban board...</p>;

    if (error) return <p>{error}</p>;

    return (
        <div className="kanban-page">

            <div className="tasks-heading">
                <div>
                    <h1>Kanban Board</h1>
                    <p>Drag and drop tasks to update their status.</p>
                </div>

                <span className="kanban-total">
                    {tasks.length} Total Tasks
                </span>
            </div>

            <DndContext
                sensors={sensors}
                onDragEnd={handleDragEnd}
            >
                <div className="kanban-board">
                    {columns.map(column => (
                        <KanbanColumn
                            key={column.id}
                            column={column}
                            tasks={tasks.filter(
                                task => task.status === column.id
                            )}
                            onStatusChange={updateStatus}
                            saving={saving}
                        />
                    ))}
                </div>
            </DndContext>

        </div>
    );
}