const db = require("../config/db");

// Get All Contact Messages
const getAllMessages = async (req, res) => {
    try {
        const [messages] = await db.query(
            "SELECT * FROM contact_messages ORDER BY id DESC"
        );

        res.status(200).json({
            success: true,
            message: "Contact messages fetched successfully",
            total: messages.length,
            messages
        });

    } catch (error) {
        console.error("Get Messages Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch contact messages"
        });
    }
};

// Add Contact Message
const addMessage = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            subject,
            message
        } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                message: "Name, email and message are required"
            });
        }

        const [result] = await db.query(
            `INSERT INTO contact_messages
            (name, email, phone, subject, message)
            VALUES (?, ?, ?, ?, ?)`,
            [name, email, phone, subject, message]
        );

        res.status(201).json({
            success: true,
            message: "Contact message submitted successfully",
            messageId: result.insertId
        });

    } catch (error) {
        console.error("Add Message Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to submit contact message"
        });
    }
};

// Get Contact Message By ID
const getMessageById = async (req, res) => {
    try {
        const { id } = req.params;

        const [messages] = await db.query(
            "SELECT * FROM contact_messages WHERE id = ?",
            [id]
        );

        if (messages.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Contact message not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Contact message fetched successfully",
            contactMessage: messages[0]
        });

    } catch (error) {
        console.error("Get Message By ID Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch contact message"
        });
    }
};

// Update Contact Message Status
const updateMessageStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!["New", "Read", "Replied"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid message status"
            });
        }

        const [result] = await db.query(
            "UPDATE contact_messages SET status = ? WHERE id = ?",
            [status, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Contact message not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Contact message status updated successfully"
        });

    } catch (error) {
        console.error("Update Message Status Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update message status"
        });
    }
};

// Delete Contact Message
const deleteMessage = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM contact_messages WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Contact message not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Contact message deleted successfully"
        });

    } catch (error) {
        console.error("Delete Message Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to delete contact message"
        });
    }
};

module.exports = {
    getAllMessages,
    addMessage,
    getMessageById,
    updateMessageStatus,
    deleteMessage
};