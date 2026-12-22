const express = require("express");
const router = express.Router();

const {
    createTask,
    getTasks,
    updateTask,
    deleteTask
} = require("../controllers/taskController");

const {
    addSubtask,
    updateSubtask,
    deleteSubtask,
    addComment
} = require("../controllers/collaborationController");

const {
    uploadAttachment,
    getAttachments,
    downloadAttachment,
    deleteAttachment
} = require("../controllers/attachmentController");

const {
    protect,
    managerOnly
} = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

// Task CRUD Routes
router.post("/", protect, managerOnly, createTask);
router.get("/", protect, getTasks);
router.put("/:id", protect, updateTask);
router.delete("/:id", protect, managerOnly, deleteTask);

// Subtask Routes
router.post("/:id/subtasks", protect, addSubtask);
router.put("/:id/subtasks/:subtaskId", protect, updateSubtask);
router.delete("/:id/subtasks/:subtaskId", protect, deleteSubtask);

// Comment Routes
router.post("/:id/comments", protect, addComment);

// Attachment Routes
router.post("/:id/attachments", protect, upload, uploadAttachment);
router.get("/:id/attachments", protect, getAttachments);
router.get("/:id/attachments/:attachmentId", protect, downloadAttachment);
router.delete("/:id/attachments/:attachmentId", protect, deleteAttachment);

module.exports = router;