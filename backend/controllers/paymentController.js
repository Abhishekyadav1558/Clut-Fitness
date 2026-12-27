const db = require("../config/db");

// Get All Payments
const getAllPayments = async (req, res) => {
    try {
        const [payments] = await db.query(
            `SELECT 
                payments.*,
                members.name AS member_name,
                memberships.plan_name
             FROM payments
             JOIN members ON payments.member_id = members.id
             JOIN memberships ON payments.membership_id = memberships.id
             ORDER BY payments.id DESC`
        );

        res.status(200).json({
            success: true,
            message: "Payments fetched successfully",
            payments
        });

    } catch (error) {
        console.error("Get Payments Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch payments"
        });
    }
};

// Add New Payment
const addPayment = async (req, res) => {
    try {
        const {
            member_id,
            membership_id,
            amount,
            payment_date,
            payment_method,
            payment_status,
            transaction_id
        } = req.body;

        if (
            !member_id ||
            !membership_id ||
            !amount ||
            !payment_date ||
            !payment_method
        ) {
            return res.status(400).json({
                success: false,
                message: "Required payment fields are missing"
            });
        }

        const [result] = await db.query(
            `INSERT INTO payments
            (member_id, membership_id, amount, payment_date,
             payment_method, payment_status, transaction_id)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                member_id,
                membership_id,
                amount,
                payment_date,
                payment_method,
                payment_status || "Pending",
                transaction_id || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Payment added successfully",
            paymentId: result.insertId
        });

    } catch (error) {
        console.error("Add Payment Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to add payment"
        });
    }
};

// Get Payment By ID
const getPaymentById = async (req, res) => {
    try {
        const { id } = req.params;

        const [payments] = await db.query(
            `SELECT
                payments.*,
                members.name AS member_name,
                memberships.plan_name
             FROM payments
             JOIN members ON payments.member_id = members.id
             JOIN memberships ON payments.membership_id = memberships.id
             WHERE payments.id = ?`,
            [id]
        );

        if (payments.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Payment not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Payment fetched successfully",
            payment: payments[0]
        });

    } catch (error) {
        console.error("Get Payment By ID Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch payment"
        });
    }
};

// Update Payment
const updatePayment = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            amount,
            payment_date,
            payment_method,
            payment_status,
            transaction_id
        } = req.body;

        const [result] = await db.query(
            `UPDATE payments
             SET amount = ?,
                 payment_date = ?,
                 payment_method = ?,
                 payment_status = ?,
                 transaction_id = ?
             WHERE id = ?`,
            [
                amount,
                payment_date,
                payment_method,
                payment_status,
                transaction_id,
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Payment not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Payment updated successfully"
        });

    } catch (error) {
        console.error("Update Payment Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update payment"
        });
    }
};

// Delete Payment
const deletePayment = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM payments WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Payment not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Payment deleted successfully"
        });

    } catch (error) {
        console.error("Delete Payment Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to delete payment"
        });
    }
};
module.exports = {
    getAllPayments,
    addPayment,
    getPaymentById,
    updatePayment,
    deletePayment
};