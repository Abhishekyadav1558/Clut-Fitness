const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    getAllPayments,
    addPayment,
    getPaymentById,
    updatePayment,
    deletePayment
} = require("../controllers/paymentController");

// Get All Payments
router.get("/", authMiddleware, getAllPayments);

// Add New Payment
router.post("/", authMiddleware, addPayment);

// Get Payment By ID
router.get("/:id", authMiddleware, getPaymentById);

// Update Payment
router.put("/:id", authMiddleware, updatePayment);

// Delete Payment
router.delete("/:id", authMiddleware, deletePayment);

module.exports = router;