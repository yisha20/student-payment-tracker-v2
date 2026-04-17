const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
    studentId: { type: String, unique: true, required: true },
    name: { type: String, required: true },
    email: String,
    enrollmentYear: String,
    departmentId: mongoose.Schema.Types.ObjectId,
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Student", studentSchema);
