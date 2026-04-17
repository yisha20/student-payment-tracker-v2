const express = require("express");
const router = express.Router();
const Payment = require("../models/payment");
const Student = require("../models/student");
const Department = require("../models/department");
const QRCode = require("qrcode");

// =======================
// CREATE PAYMENT 
// =======================
router.post("/", async (req, res) => {
    try {
        // Ensure we aren't accidentally receiving an old ID in the body for a new record
        const data = { ...req.body };
        delete data._id; 

        const payment = new Payment(data);
        await payment.save();
        res.status(201).json(payment);
    } catch (err) {
        console.error("Payment create failed:", err.message, req.body);
        res.status(400).json({ error: err.message });
    }
});

// ======================================================
// STATIC/UTILITY ROUTES (Must come BEFORE /:id routes)
// ======================================================

// SEARCH - must be above /:id
router.get("/search", async (req, res) => {
    try {
        const { studentId } = req.query;
        // Using a regex search makes it more user-friendly
        const result = await Payment.find({ studentId: { $regex: studentId, $options: 'i' } });
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// BACKUP JSON - must be above /:id
router.get("/backup", async (req, res) => {
    try {
        const payments = await Payment.find();
        res.json(payments);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// AGGREGATION 1: STATS SUMMARY - must be above /:id
router.get("/stats/summary", async (req, res) => {
    try {
        const total = await Payment.aggregate([
            { $group: { _id: null, totalAmount: { $sum: "$amount" } } }
        ]);

        const count = await Payment.countDocuments();

        const byType = await Payment.aggregate([
            { $group: { _id: "$type", total: { $sum: "$amount" } } }
        ]);

        res.json({
            totalAmount: total[0]?.totalAmount || 0,
            totalCount: count,
            byType
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// AGGREGATION 2: STATS BY DEPARTMENT
router.get("/stats/by-department", async (req, res) => {
    try {
        const byDepartment = await Payment.aggregate([
            {
                $group: {
                    _id: {
                        $toUpper: {
                            $trim: { input: { $ifNull: ["$department", ""] } }
                        }
                    },
                    totalAmount: { $sum: "$amount" },
                    averageAmount: { $avg: "$amount" },
                    paymentCount: { $sum: 1 },
                    originalName: { $first: { $ifNull: ["$department", ""] } }
                }
            },
            {
                $project: {
                    _id: { $trim: { input: "$originalName" } },
                    totalAmount: 1,
                    averageAmount: 1,
                    paymentCount: 1
                }
            },
            { $sort: { totalAmount: -1 } }
        ]);

        res.json(byDepartment);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// AGGREGATION 3: MONTHLY PAYMENT TRENDS
router.get("/stats/monthly-trends", async (req, res) => {
    try {
        const trends = await Payment.aggregate([
            {
                $group: {
                    _id: { $substr: ["$date", 0, 7] }, // Extract YYYY-MM format
                    totalAmount: { $sum: "$amount" },
                    transactionCount: { $sum: 1 },
                    averageAmount: { $avg: "$amount" }
                }
            },
            { $sort: { _id: -1 } }
        ]);

        res.json(trends);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// READ ALL PAYMENTS
router.get("/", async (req, res) => {
    try {
        const payments = await Payment.find().sort({ date: -1 }); // Sort by newest
        res.json(payments);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ======================================================
// DYNAMIC ID ROUTES (Keep these at the bottom)
// ======================================================

// QR CODE GENERATION
router.get("/qr/:id", async (req, res) => {
    try {
        const id = req.params.id;
        // Helpful hint: use req.get('host') to automatically adapt to your current IP/Domain
        const protocol = req.protocol;
        const host = req.get('host');
        const url = `${protocol}://${host}/receipt.html?id=${id}`;

        const qr = await QRCode.toDataURL(url);

        res.send(`
            <html>
            <body style="text-align:center; font-family:Arial; padding-top: 50px;">
                <h2>Scan QR to view receipt</h2>
                <img src="${qr}" style="width: 250px;" />
                <p style="color: #666;">${url}</p>
                <button onclick="window.print()">Print QR</button>
            </body>
            </html>
        `);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET SINGLE PAYMENT
router.get("/:id", async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id);
        if (!payment) return res.status(404).json({ message: "Payment not found" });
        res.json(payment);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// UPDATE PAYMENT
router.put("/:id", async (req, res) => {
    try {
        const updateData = { ...req.body };
        delete updateData._id; // Ensure we don't try to overwrite the immutable ID

        const updated = await Payment.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE PAYMENT
router.delete("/:id", async (req, res) => {
    try {
        await Payment.findByIdAndDelete(req.params.id);
        res.json({ message: "Deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;