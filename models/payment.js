const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
    studentId: { type: String, required: true },
    name: String,
    department: String,
    year: String,
    amount: { type: Number, required: true },
    type: { type: String, required: true },
    date: { type: String, required: true },
    studentRef: mongoose.Schema.Types.ObjectId,
    departmentRef: mongoose.Schema.Types.ObjectId,
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Payment", paymentSchema);