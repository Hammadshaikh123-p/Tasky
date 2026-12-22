const User = require("../models/User");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

// Get All Employees
exports.getEmployees = async (req, res) => {
    try {
        const employees = await User.find({
            role: "employee"
        })
        .select("-password")
        .sort({ createdAt: -1 });

        res.status(200).json(employees);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch employees"
        });
    }
};

// Create Employee
exports.createEmployee = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim()
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Invalid password length"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(
            password,
            12
        );

        const employee = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: "employee"
        });

        res.status(201).json({
            message: "Employee created successfully",
            employee: {
                _id: employee._id,
                name: employee.name,
                email: employee.email,
                role: employee.role
            }
        });

    } catch (error) {
        res.status(error.code === 11000 ? 409 : 500).json({
            message: "Failed to create employee"
        });
    }
};

// Update Employee
exports.updateEmployee = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid employee ID"
            });
        }

        const employee = await User.findOne({
            _id: req.params.id,
            role: "employee"
        });

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        const { name, email } = req.body;

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    message: "Invalid name"
                });
            }

            employee.name = name.trim();
        }

        if (email !== undefined) {
            if (typeof email !== "string" || !email.trim()) {
                return res.status(400).json({
                    message: "Invalid email"
                });
            }

            employee.email = email.trim().toLowerCase();
        }

        await employee.save();

        res.status(200).json({
            message: "Employee updated successfully",
            employee
        });

    } catch (error) {
        res.status(error.code === 11000 ? 409 : 500).json({
            message: "Failed to update employee"
        });
    }
};