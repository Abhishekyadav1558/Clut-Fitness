const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    getAllMessages,
    addMessage,
    getMessageById,
    updateMessageStatus,
    deleteMessage
} = require("../controllers/contactController");

// Get All Messages
router.get("/", authMiddleware, getAllMessages);

// Add Contact Message (Public)
router.post("/", addMessage);

// Get Message By ID
router.get("/:id", authMiddleware, getMessageById);

// Update Message Status
router.put("/:id", authMiddleware, updateMessageStatus);

// Delete Message
router.delete("/:id", authMiddleware, deleteMessage);

module.exports = router;