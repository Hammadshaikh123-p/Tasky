const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Verify logged-in user
exports.protect = async (req, res, next) => {
    try {
        const authorization = req.headers.authorization;

        if (!authorization || !authorization.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Access denied. Token required"
            });
        }

        const token = authorization.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        req.user = user;

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

// Manager access only
exports.managerOnly = (req, res, next) => {
    if (!req.user || req.user.role !== "manager") {
        return res.status(403).json({
            message: "Manager access required"
        });
    }

    next();
};