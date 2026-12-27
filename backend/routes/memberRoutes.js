const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    getAllMembers,
    addMember,
    getMemberById,
    updateMember,
    deleteMember
} = require("../controllers/memberController");

// Get All Members
router.get("/", authMiddleware, getAllMembers);

// Add New Member
router.post("/", authMiddleware, addMember);

// Get Member By ID
router.get("/:id", authMiddleware, getMemberById);

// Update Member
router.put("/:id", authMiddleware, updateMember);

// Delete Member
router.delete("/:id", authMiddleware, deleteMember);

module.exports = router;