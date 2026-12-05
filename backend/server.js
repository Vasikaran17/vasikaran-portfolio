const express = require("express");
const cors = require("cors");
const path = require("path");
const crypto = require("crypto");

require("dotenv").config({
    path: path.resolve(__dirname, "../.env")
});

const db = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Handle Vercel API prefix
app.use((req, res, next) => {
    if (req.url.startsWith("/api/")) {
        req.url = req.url.slice(4);
    }
    next();
});

// =================================
// BASIC TEST ROUTES
// =================================

app.get("/", (req, res) => {
    res.send("Vasikaran Portfolio Backend Running!");
});

app.get("/test-db", (req, res) => {
    db.query("SELECT DATABASE() AS database_name", (err, results) => {
        if (err) {
            // Log safe database error details
            console.error("Database connection error:", {
                code: err.code,
                message: err.message
            });

            return res.status(500).json({
                success: false,
                message: "Database connection failed"
            });
        }

        res.json({
            success: true,
            database: results[0].database_name
        });
    });
});

// =================================
// CONTACT FORM API
// =================================

app.post("/contact", (req, res) => {

    const { name, email, message } = req.body;

    if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof message !== "string" ||
        !name.trim() ||
        !email.trim() ||
        !message.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "Please fill all fields."
        });
    }

    const sql = `
        INSERT INTO contact_messages (name, email, message)
        VALUES (?, ?, ?)
    `;

    db.query(
        sql,
        [name.trim(), email.trim(), message.trim()],
        (err) => {

            if (err) {
                console.error("Contact form database error:", {
                    code: err.code,
                    message: err.message
                });

                return res.status(500).json({
                    success: false,
                    message: "Unable to save message."
                });
            }

            res.status(201).json({
                success: true,
                message: "Message saved successfully!"
            });
        }
    );
});

// =================================
// ADMIN TOKEN HELPERS
// =================================

function createToken() {

    const payload = Buffer.from(JSON.stringify({
        username: process.env.ADMIN_USERNAME,
        expires: Date.now() + 2 * 60 * 60 * 1000
    })).toString("base64url");

    const signature = crypto
        .createHmac("sha256", process.env.ADMIN_TOKEN_SECRET)
        .update(payload)
        .digest("base64url");

    return payload + "." + signature;
}

function verifyToken(token) {

    try {

        const parts = token.split(".");

        if (parts.length !== 2) return false;

        const [payload, signature] = parts;

        const expectedSignature = crypto
            .createHmac("sha256", process.env.ADMIN_TOKEN_SECRET)
            .update(payload)
            .digest("base64url");

        const actualBuffer = Buffer.from(signature);
        const expectedBuffer = Buffer.from(expectedSignature);

        if (
            actualBuffer.length !== expectedBuffer.length ||
            !crypto.timingSafeEqual(actualBuffer, expectedBuffer)
        ) {
            return false;
        }

        const data = JSON.parse(
            Buffer.from(payload, "base64url").toString()
        );

        return (
            data.username === process.env.ADMIN_USERNAME &&
            data.expires > Date.now()
        );

    } catch {
        return false;
    }
}

// =================================
// ADMIN LOGIN API
// =================================

app.post("/admin/login", (req, res) => {

    const { username, password } = req.body;

    const savedUsername = process.env.ADMIN_USERNAME || "";
    const savedPassword = process.env.ADMIN_PASSWORD || "";

    if (
        typeof username !== "string" ||
        typeof password !== "string" ||
        !savedUsername ||
        !savedPassword ||
        !process.env.ADMIN_TOKEN_SECRET
    ) {
        return res.status(401).json({
            success: false,
            message: "Invalid login details."
        });
    }

    const userBuffer = Buffer.from(username);
    const savedUserBuffer = Buffer.from(savedUsername);
    const passwordBuffer = Buffer.from(password);
    const savedPasswordBuffer = Buffer.from(savedPassword);

    const validUsername =
        userBuffer.length === savedUserBuffer.length &&
        crypto.timingSafeEqual(userBuffer, savedUserBuffer);

    const validPassword =
        passwordBuffer.length === savedPasswordBuffer.length &&
        crypto.timingSafeEqual(passwordBuffer, savedPasswordBuffer);

    if (!validUsername || !validPassword) {
        return res.status(401).json({
            success: false,
            message: "Incorrect username or password."
        });
    }

    res.json({
        success: true,
        message: "Login successful!",
        token: createToken()
    });
});

// =================================
// ADMIN AUTHENTICATION MIDDLEWARE
// =================================

function adminAuth(req, res, next) {

    const authHeader = req.headers.authorization || "";

    const token = authHeader.startsWith("Bearer ")
        ? authHeader.slice(7)
        : "";

    if (!token || !verifyToken(token)) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized. Please login again."
        });
    }

    next();
}

// =================================
// GET CONTACT MESSAGES
// =================================

app.get("/admin/messages", adminAuth, (req, res) => {

    const sql = `
        SELECT id, name, email, message, created_at
        FROM contact_messages
        ORDER BY created_at DESC
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.error("Admin messages database error:", {
                code: err.code,
                message: err.message
            });

            return res.status(500).json({
                success: false,
                message: "Unable to load messages."
            });
        }

        res.json({
            success: true,
            messages: results
        });
    });
});

// =================================
// EXPORT SERVER
// =================================

module.exports = app; 