import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import toast from "react-hot-toast";
import "./Tasks.css";
import { Link } from "react-router-dom";

const initialForm = {
    title: "",
    description: "",
    assignedTo: "",
    priority: "medium",
    status: "pending",
    startDate: "",
    dueDate: ""
};

export default function Tasks() {
    const { isManager } = useAuth();

    const [tasks, setTasks] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");
    const [modal, setModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(initialForm);
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchTasks = async () => {
        try {
            const response = await api.get("/tasks");
            setTasks(response.data);
        } catch {
            toast.error("Failed to load tasks");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();

        if (isManager) {
            api.get("/employees")
                .then(res => setEmployees(res.data))
                .catch(() => toast.error("Failed to load employees"));
        }
    }, [isManager]);

    const openCreate = () => {
        setEditing(null);
        setForm(initialForm);
        setModal(true);
    };

    const openEdit = (task) => {
        setEditing(task._id);

        setForm({
            title: task.title,
            description: task.description || "",
            assignedTo: task.assignedTo?._id || "",
            priority: task.priority,
            status: task.status,
            startDate: task.startDate?.slice(0, 10),
            dueDate: task.dueDate?.slice(0, 10)
        });

        setModal(true);
    };

    const handleChange = (e) => {
        setForm(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);

        try {
            if (editing) {
                await api.put(`/tasks/${editing}`, form);
                toast.success("Task updated");
            } else {
                await api.post("/tasks", form);
                toast.success("Task created");
            }

            setModal(false);
            fetchTasks();

        } catch (error) {
            toast.error(
                error.response?.data?.message || "Something went wrong"
            );
        } finally {
            setSaving(false);
        }
    };

    const deleteTask = async (id) => {
        if (!window.confirm("Delete this task?")) return;

        try {
            await api.delete(`/tasks/${id}`);
            toast.success("Task deleted");
            fetchTasks();
        } catch {
            toast.error("Failed to delete task");
        }
    };

    const updateStatus = async (id, status) => {
        try {
            await api.put(`/tasks/${id}`, { status });
            toast.success("Status updated");
            fetchTasks();
        } catch {
            toast.error("Failed to update status");
        }
    };

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.title
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesStatus =
            filter === "all" || task.status === filter;

        return matchesSearch && matchesStatus;
    });

    return (
        <div className="tasks-page">

            <div className="tasks-heading">
                <div>
                    <h1>{isManager ? "All Tasks" : "My Tasks"}</h1>
                    <p>Manage and track your daily tasks.</p>
                </div>

                {isManager && (
                    <button
                        className="primary-button"
                        onClick={openCreate}
                    >
                        <Plus size={18} />
                        New Task
                    </button>
                )}
            </div>

            <div className="tasks-toolbar">

                <div className="task-search">
                    <Search size={19} />
                    <input
                        placeholder="Search tasks..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                >
                    <option value="all">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="overdue">Overdue</option>
                </select>

            </div>

            <div className="dashboard-card">

                <div className="table-wrapper">
                    <table className="dashboard-table">
                        <thead>
                            <tr>
                                <th>Task Name</th>
                                <th>Assigned To</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Due Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredTasks.map(task => (
                                <tr key={task._id}>

                                    <td>
                                        <Link
    to={`/tasks/${task._id}`}
    style={{ color: "#4f46e5", fontWeight: 600 }}
>
    {task.title}
</Link>
                                        <p className="task-description">
                                            {task.description}
                                        </p>
                                    </td>

                                    <td>
                                        {task.assignedTo?.name || "—"}
                                    </td>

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

                                    <td>
                                        <div className="task-actions">
                                            {isManager ? (
                                                <>
                                                    <button
                                                        className="edit-button"
                                                        aria-label="Edit task"
                                                        onClick={() => openEdit(task)}
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        className="delete-button"
                                                        aria-label="Delete task"
                                                        onClick={() => deleteTask(task._id)}
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                </>
                                            ) : (
                                                <select
                                                    value={task.status}
                                                    onChange={e =>
                                                        updateStatus(task._id, e.target.value)
                                                    }
                                                >
                                                    {task.status === "overdue" && (
                                                        <option value="overdue" disabled>
                                                            Overdue
                                                        </option>
                                                    )}
                                                    <option value="pending">Pending</option>
                                                    <option value="in-progress">In Progress</option>
                                                    <option value="completed">Completed</option>
                                                </select>
                                            )}
                                        </div>
                                    </td>

                                </tr>
                            ))}

                            {!filteredTasks.length && (
                                <tr>
                                    <td colSpan={6} className="empty-message">
                                        {loading ? "Loading tasks..." : "No tasks found"}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

            </div>

            {modal && (
                <div className="task-modal-overlay">

                    <div className="task-modal">

                        <div className="modal-heading">
                            <h2>{editing ? "Edit Task" : "Create New Task"}</h2>

                            <button
                                aria-label="Close"
                                onClick={() => setModal(false)}
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>

                            <label>Task Title</label>
                            <input
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                required
                            />

                            <label>Description</label>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows={3}
                            />

                            <label>Assign Employee</label>
                            <select
                                name="assignedTo"
                                value={form.assignedTo}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select Employee</option>

                                {employees.map(employee => (
                                    <option
                                        key={employee._id}
                                        value={employee._id}
                                    >
                                        {employee.name}
                                    </option>
                                ))}
                            </select>

                            <div className="form-grid">
                                <div>
                                    <label>Priority</label>
                                    <select
                                        name="priority"
                                        value={form.priority}
                                        onChange={handleChange}
                                    >
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                        <option value="urgent">Urgent</option>
                                    </select>
                                </div>

                                {editing && (
                                    <div>
                                        <label>Status</label>
                                        <select
                                            name="status"
                                            value={form.status}
                                            onChange={handleChange}
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="in-progress">In Progress</option>
                                            <option value="completed">Completed</option>
                                            <option value="overdue">Overdue</option>
                                        </select>
                                    </div>
                                )}
                            </div>

                            <div className="form-grid">
                                <div>
                                    <label>Start Date</label>
                                    <input
                                        type="date"
                                        name="startDate"
                                        value={form.startDate}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div>
                                    <label>Due Date</label>
                                    <input
                                        type="date"
                                        name="dueDate"
                                        min={form.startDate}
                                        value={form.dueDate}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                className="primary-button modal-submit"
                                type="submit"
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving..."
                                    : editing
                                        ? "Update Task"
                                        : "Create Task"}
                            </button>

                        </form>

                    </div>

                </div>
            )}

        </div>
    );
}