const express = require("express");
const router = express.Router();

const {
    getEmployees,
    createEmployee,
    updateEmployee
} = require("../controllers/employeeController");

const {
    protect,
    managerOnly
} = require("../middleware/authMiddleware");

router.get("/", protect, managerOnly, getEmployees);

router.post("/", protect, managerOnly, createEmployee);

router.put("/:id", protect, managerOnly, updateEmployee);

module.exports = router;