const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// MongoDB
const mongoUrl = "mongodb://127.0.0.1:27017/studentPayments";
mongoose.set("strictQuery", false);

mongoose.connect(mongoUrl, {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 45000
})
.then(() => {
    console.log("MongoDB Connected");
    // Routes
    const paymentRoutes = require("./routes/paymentRoutes");
    const studentRoutes = require("./routes/studentRoutes");
    const departmentRoutes = require("./routes/departmentRoutes");

    app.use("/api/payments", paymentRoutes);
    app.use("/api/students", studentRoutes);
    app.use("/api/departments", departmentRoutes);

    // Server
    app.listen(5000, () => {
        console.log("Server running on port 5000");
    });
})
.catch(err => {
    console.error("MongoDB connection failed:", err);
    process.exit(1);
});