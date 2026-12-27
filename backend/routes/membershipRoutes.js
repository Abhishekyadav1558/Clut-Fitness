const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    getAllMemberships,
    addMembership,
    getMembershipById,
    updateMembership,
    deleteMembership
} = require("../controllers/membershipController");
// Get All Memberships
router.get("/", authMiddleware, getAllMemberships);

// Add New Membership
router.post("/", authMiddleware, addMembership);

// Get Membership By ID
router.get("/:id", authMiddleware, getMembershipById);

// Update Membership
router.put("/:id", authMiddleware, updateMembership);

// Delete Membership
router.delete("/:id", authMiddleware, deleteMembership);

module.exports = router;