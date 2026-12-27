
const db = require("../config/db");

// Get All Members
const getAllMembers = async (req, res) => {
    try {
        const [members] = await db.query(
            "SELECT * FROM members ORDER BY id DESC"
        );

        res.status(200).json({
            success: true,
            message: "Members fetched successfully",
            members
        });

    } catch (error) {
        console.error("Get Members Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch members"
        });
    }
};


// Get Member By ID
const getMemberById = async (req, res) => {
    try {
        const { id } = req.params;

        const [members] = await db.query(
            "SELECT * FROM members WHERE id = ?",
            [id]
        );

        if (members.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Member not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Member fetched successfully",
            member: members[0]
        });

    } catch (error) {
        console.error("Get Member Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch member"
        });
    }
};


// Update Member
const updateMember = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            name,
            email,
            phone,
            gender,
            address,
            joining_date,
            membership_id,
            plan_price,
            status
        } = req.body;

        if (!name || !phone || !joining_date || plan_price === undefined || plan_price === null || plan_price === "") {
            return res.status(400).json({
                success: false,
                message: "Name, phone, joining date and plan price are required"
            });
        }

        if (!/^[0-9]{10}$/.test(phone)) {
            return res.status(400).json({
                success: false,
                message: "Phone number must be exactly 10 digits"
            });
        }

        if (!Number.isFinite(Number(plan_price)) || Number(plan_price) < 0) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid plan price"
            });
        }

        const [result] = await db.query(
            `UPDATE members
             SET name = ?, email = ?, phone = ?, gender = ?,
                 address = ?, joining_date = ?, membership_id = ?,
                 plan_price = ?, status = ?
             WHERE id = ?`,
            [
                name,
                email || null,
                phone,
                gender || null,
                address || null,
                joining_date,
                membership_id || null,
                Number(plan_price),
                status || "Active",
                id
            ]
        );

        if (result.affectedRows === 0) {
            const [existing] = await db.query(
                "SELECT id FROM members WHERE id = ?",
                [id]
            );

            if (existing.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Member not found"
                });
            }
        }

        res.status(200).json({
            success: true,
            message: "Member updated successfully"
        });

    } catch (error) {
        console.error("Update Member Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update member"
        });
    }
};


// Delete Member
const deleteMember = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM members WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Member not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Member deleted successfully"
        });

    } catch (error) {
        console.error("Delete Member Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to delete member"
        });
    }
};


// Add New Member
const addMember = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            gender,
            address,
            joining_date,
            membership_id,
            plan_price
        } = req.body;

        if (!name || !phone || !joining_date || plan_price === undefined || plan_price === null || plan_price === "") {
            return res.status(400).json({
                success: false,
                message: "Name, phone, joining date and plan price are required"
            });
        }

        if (!/^[0-9]{10}$/.test(phone)) {
            return res.status(400).json({
                success: false,
                message: "Phone number must be exactly 10 digits"
            });
        }

        if (!Number.isFinite(Number(plan_price)) || Number(plan_price) < 0) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid plan price"
            });
        }

        const [result] = await db.query(
            `INSERT INTO members
            (name, email, phone, gender, address, joining_date,
             membership_id, plan_price)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name,
                email || null,
                phone,
                gender || null,
                address || null,
                joining_date,
                membership_id || null,
                Number(plan_price)
            ]
        );

        res.status(201).json({
            success: true,
            message: "Member added successfully",
            memberId: result.insertId
        });

    } catch (error) {
        console.error("Add Member Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to add member"
        });
    }
};


module.exports = {
    getAllMembers,
    addMember,
    getMemberById,
    updateMember,
    deleteMember
};
