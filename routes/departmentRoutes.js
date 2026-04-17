const express = require("express");
const router = express.Router();
const Department = require("../models/department");

// CREATE DEPARTMENT
router.post("/", async (req, res) => {
    try {
        const data = { ...req.body };
        delete data._id;

        const department = new Department(data);
        await department.save();
        res.status(201).json(department);
    } catch (err) {
        console.error("Department create failed:", err.message, req.body);
        res.status(400).json({ error: err.message });
    }
});

// READ ALL DEPARTMENTS
router.get("/", async (req, res) => {
    try {
        const departments = await Department.find().sort({ createdAt: -1 });
        res.json(departments);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// READ SINGLE DEPARTMENT
router.get("/:id", async (req, res) => {
    try {
        const department = await Department.findById(req.params.id);
        if (!department) return res.status(404).json({ message: "Department not found" });
        res.json(department);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// UPDATE DEPARTMENT
router.put("/:id", async (req, res) => {
    try {
        const updateData = { ...req.body };
        delete updateData._id;

        const updated = await Department.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE DEPARTMENT
router.delete("/:id", async (req, res) => {
    try {
        await Department.findByIdAndDelete(req.params.id);
        res.json({ message: "Department deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
