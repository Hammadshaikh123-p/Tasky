const express = require("express");
const router = express.Router();

const {
    getStats,
    getEmployeePerformance
} = require("../controllers/dashboardController");

const {
    protect,
    managerOnly
} = require("../middleware/authMiddleware");

router.get("/stats", protect, getStats);

router.get(
    "/performance",
    protect,
    managerOnly,
    getEmployeePerformance
);

module.exports = router;