import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
    ArrowLeft,
    Plus,
    Trash2,
    Download,
    Paperclip,
    Send
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import toast from "react-hot-toast";
import "./TaskDetails.css";

export default function TaskDetails() {
    const { id } = useParams();
    const { user, isManager } = useAuth();

    const [task, setTask] = useState(null);
    const [attachments, setAttachments] = useState([]);
    const [subtask, setSubtask] = useState("");
    const [comment, setComment] = useState("");
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const loadData = async () => {
        try {
            const tasksRes = await api.get("/tasks");

            const currentTask = tasksRes.data.find(
                item => item._id === id
            );

            if (!currentTask) {
                setTask(null);
                setError("Task not found");
                return;
            }

            setTask(currentTask);

            const filesRes = await api.get(
                `/tasks/${id}/attachments`
            );

            setAttachments(filesRes.data);
            setError("");

        } catch {
            setError("Failed to load task details");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [id]);

    const performAction = async (action, message) => {
        if (busy) return;

        setBusy(true);

        try {
            await action();
            toast.success(message);
            await loadData();
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Something went wrong"
            );
        } finally {
            setBusy(false);
        }
    };

    const addSubtask = (e) => {
        e.preventDefault();

        if (!subtask.trim()) return;

        performAction(async () => {
            await api.post(`/tasks/${id}/subtasks`, {
                title: subtask
            });

            setSubtask("");
        }, "Subtask added");
    };

    const toggleSubtask = (item) => {
        performAction(
            () => api.put(
                `/tasks/${id}/subtasks/${item._id}`,
                { completed: !item.completed }
            ),
            "Subtask updated"
        );
    };

    const deleteSubtask = (subtaskId) => {
        performAction(
            () => api.delete(
                `/tasks/${id}/subtasks/${subtaskId}`
            ),
            "Subtask deleted"
        );
    };

    const addComment = (e) => {
        e.preventDefault();

        if (!comment.trim()) return;

        performAction(async () => {
            await api.post(`/tasks/${id}/comments`, {
                message: comment
            });

            setComment("");
        }, "Comment added");
    };

    const uploadFile = (e) => {
        e.preventDefault();

        if (!file) {
            return toast.error("Select a file");
        }

        if (file.size > 5 * 1024 * 1024) {
            return toast.error("Maximum file size is 5 MB");
        }

        const formData = new FormData();
        formData.append("file", file);

        performAction(async () => {
            await api.post(
                `/tasks/${id}/attachments`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                }
            );

            setFile(null);
        }, "File uploaded");
    };

    const downloadFile = async (attachment) => {
        try {
            const response = await api.get(
                `/tasks/${id}/attachments/${attachment._id}`,
                { responseType: "blob" }
            );

            const url = URL.createObjectURL(response.data);
            const link = document.createElement("a");

            link.href = url;
            link.download = attachment.fileName;

            document.body.appendChild(link);
            link.click();
            link.remove();

            URL.revokeObjectURL(url);

        } catch {
            toast.error("Download failed");
        }
    };

    const deleteFile = (attachmentId) => {
        if (!window.confirm("Delete this attachment?")) return;

        performAction(
            () => api.delete(
                `/tasks/${id}/attachments/${attachmentId}`
            ),
            "Attachment deleted"
        );
    };

    if (loading) return <p>Loading task...</p>;

    if (error || !task) {
        return <p>{error || "Task not found"}</p>;
    }

    const subtasks = task.subtasks || [];
    const comments = task.comments || [];

    const completed = subtasks.filter(
        item => item.completed
    ).length;

    const progress = subtasks.length
        ? Math.round(completed / subtasks.length * 100)
        : 0;

    return (
        <div className="task-details-page">

            <Link to="/tasks" className="back-link">
                <ArrowLeft size={18} />
                Back to Tasks
            </Link>

            <div className="dashboard-card">
                <h1>{task.title}</h1>

                <p className="details-description">
                    {task.description || "No description"}
                </p>

                <div className="details-meta">
                    <span className={`task-badge ${task.priority}`}>
                        {task.priority}
                    </span>

                    <span className={`task-badge ${task.status}`}>
                        {task.status}
                    </span>

                    <span>
                        Assigned to: {task.assignedTo?.name}
                    </span>

                    <span>
                        Due: {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                </div>
            </div>

            <div className="dashboard-card">

                <h3>Subtasks ({completed}/{subtasks.length})</h3>

                <div className="completion-track">
                    <div
                        className="completion-fill"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                <div className="subtask-list">
                    {subtasks.map(item => (
                        <div className="subtask-row" key={item._id}>

                            <input
                                type="checkbox"
                                checked={item.completed}
                                disabled={busy}
                                onChange={() => toggleSubtask(item)}
                            />

                            <span className={item.completed ? "done" : ""}>
                                {item.title}
                            </span>

                            <button
                                className="delete-button"
                                disabled={busy}
                                onClick={() => deleteSubtask(item._id)}
                            >
                                <Trash2 size={16} />
                            </button>

                        </div>
                    ))}
                </div>

                <form className="details-form" onSubmit={addSubtask}>
                    <input
                        placeholder="Add a new subtask..."
                        value={subtask}
                        onChange={e => setSubtask(e.target.value)}
                        required
                    />

                    <button className="primary-button" disabled={busy}>
                        <Plus size={18} />
                        Add
                    </button>
                </form>

            </div>

            <div className="dashboard-card">

                <h3>Attachments</h3>

                {attachments.map(item => (
                    <div className="attachment-row" key={item._id}>

                        <Paperclip size={18} />

                        <span>{item.fileName}</span>

                        <button
                            className="edit-button"
                            onClick={() => downloadFile(item)}
                        >
                            <Download size={17} />
                        </button>

                        {(isManager ||
                            item.uploadedBy?._id === user?.id) && (
                            <button
                                className="delete-button"
                                disabled={busy}
                                onClick={() => deleteFile(item._id)}
                            >
                                <Trash2 size={17} />
                            </button>
                        )}

                    </div>
                ))}

                {!attachments.length && (
                    <p className="details-description">
                        No attachments yet.
                    </p>
                )}

                <form className="details-form" onSubmit={uploadFile}>
                    <input
                        key={file ? "selected" : "empty"}
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx"
                        onChange={e => setFile(e.target.files[0])}
                    />

                    <button className="primary-button" disabled={busy}>
                        Upload
                    </button>
                </form>

                <small>Maximum file size: 5 MB</small>

            </div>

            <div className="dashboard-card">

                <h3>Comments ({comments.length})</h3>

                {comments.map(item => (
                    <div className="comment-row" key={item._id}>

                        <div className="user-avatar">
                            {item.user?.name?.charAt(0) || "U"}
                        </div>

                        <div>
                            <strong>{item.user?.name || "User"}</strong>

                            <p>{item.message}</p>

                            <small>
                                {new Date(item.createdAt).toLocaleString()}
                            </small>
                        </div>

                    </div>
                ))}

                {!comments.length && (
                    <p className="details-description">
                        No comments yet.
                    </p>
                )}

                <form className="details-form" onSubmit={addComment}>
                    <input
                        placeholder="Write a comment..."
                        value={comment}
                        onChange={e => setComment(e.target.value)}
                        required
                    />

                    <button className="primary-button" disabled={busy}>
                        <Send size={18} />
                        Send
                    </button>
                </form>

            </div>

        </div>
    );
}