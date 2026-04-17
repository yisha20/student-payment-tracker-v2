const express = require("express");
const router = express.Router();
const Student = require("../models/student");

// CREATE STUDENT
router.post("/", async (req, res) => {
    try {
        const data = { ...req.body };
        delete data._id;

        const student = new Student(data);
        await student.save();
        res.status(201).json(student);
    } catch (err) {
        console.error("Student create failed:", err.message, req.body);
        res.status(400).json({ error: err.message });
    }
});

// READ ALL STUDENTS
router.get("/", async (req, res) => {
    try {
        const students = await Student.find().sort({ createdAt: -1 });
        res.json(students);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// READ SINGLE STUDENT
router.get("/:id", async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) return res.status(404).json({ message: "Student not found" });
        res.json(student);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// UPDATE STUDENT
router.put("/:id", async (req, res) => {
    try {
        const updateData = { ...req.body };
        delete updateData._id;

        const updated = await Student.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE STUDENT
router.delete("/:id", async (req, res) => {
    try {
        await Student.findByIdAndDelete(req.params.id);
        res.json({ message: "Student deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
