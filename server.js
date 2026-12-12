const express = require("express");
const mysql = require("mysql2");
const http = require("http");
const { Server } = require("socket.io");
require("dotenv").config();

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static("public"));

// MySQL Connection
const db = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "student_registration"
});

db.connect((err) => {
    if (err) {
        console.log("Database connection failed:", err);
    } else {
        console.log("MySQL connected successfully");
    }
});

// Get all students
app.get("/api/students", (req, res) => {
    const sql = "SELECT * FROM students ORDER BY id DESC";

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(result);
    });
});

// Add student
app.post("/api/students", (req, res) => {

    const { name, email, phone, course, age } = req.body;

    const sql = `
        INSERT INTO students
        (name, email, phone, course, age)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [name, email, phone, course, age],
        (err, result) => {

            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            // Send real-time update
            io.emit("studentAdded");

            res.json({
                message: "Student registered successfully",
                id: result.insertId
            });
        }
    );
});

// Update student
app.put("/api/students/:id", (req, res) => {

    const { id } = req.params;
    const { name, email, phone, course, age } = req.body;

    const sql = `
        UPDATE students
        SET name=?, email=?, phone=?, course=?, age=?
        WHERE id=?
    `;

    db.query(
        sql,
        [name, email, phone, course, age, id],
        (err) => {

            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            io.emit("studentUpdated");

            res.json({
                message: "Student updated successfully"
            });
        }
    );
});

// Delete student
app.delete("/api/students/:id", (req, res) => {

    const { id } = req.params;

    const sql = "DELETE FROM students WHERE id=?";

    db.query(sql, [id], (err) => {

        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        io.emit("studentDeleted");

        res.json({
            message: "Student deleted successfully"
        });
    });
});

// Socket.IO connection
io.on("connection", (socket) => {

    console.log("User connected:", socket.id);

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });

});

// Start server
server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});