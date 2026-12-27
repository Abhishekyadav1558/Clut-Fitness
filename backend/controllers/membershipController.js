const db = require("../config/db");

// Get All Memberships
const getAllMemberships = async (req, res) => {
    try {
        const [memberships] = await db.query(
            "SELECT * FROM memberships ORDER BY id DESC"
        );

        res.status(200).json({
            success: true,
            message: "Memberships fetched successfully",
            memberships
        });

    } catch (error) {
        console.error("Get Memberships Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch memberships"
        });
    }
};

// Add New Membership
const addMembership = async (req, res) => {
    try {
        const {
            plan_name,
            duration,
            price,
            description
        } = req.body;

        if (!plan_name || !duration || !price) {
            return res.status(400).json({
                success: false,
                message: "Plan name, duration and price are required"
            });
        }

        const [result] = await db.query(
            `INSERT INTO memberships
            (plan_name, duration, price, description)
            VALUES (?, ?, ?, ?)`,
            [
                plan_name,
                duration,
                price,
                description || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Membership added successfully",
            membershipId: result.insertId
        });

    } catch (error) {
        console.error("Add Membership Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to add membership"
        });
    }
};

// Get Membership By ID
const getMembershipById = async (req, res) => {
    try {
        const { id } = req.params;

        const [memberships] = await db.query(
            "SELECT * FROM memberships WHERE id = ?",
            [id]
        );

        if (memberships.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Membership not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Membership fetched successfully",
            membership: memberships[0]
        });

    } catch (error) {
        console.error("Get Membership Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch membership"
        });
    }
};

// Update Membership
const updateMembership = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            plan_name,
            duration,
            price,
            description,
            status
        } = req.body;

        if (!plan_name || !duration || !price) {
            return res.status(400).json({
                success: false,
                message: "Plan name, duration and price are required"
            });
        }

        const [result] = await db.query(
            `UPDATE memberships
             SET plan_name = ?, duration = ?, price = ?,
                 description = ?, status = ?
             WHERE id = ?`,
            [
                plan_name,
                duration,
                price,
                description || null,
                status || "Active",
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Membership not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Membership updated successfully"
        });

    } catch (error) {
        console.error("Update Membership Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update membership"
        });
    }
};

// Delete Membership
const deleteMembership = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM memberships WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Membership not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Membership deleted successfully"
        });

    } catch (error) {
        console.error("Delete Membership Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to delete membership"
        });
    }
};

module.exports = {
    getAllMemberships,
    addMembership,
    getMembershipById,
    updateMembership,
    deleteMembership
};

