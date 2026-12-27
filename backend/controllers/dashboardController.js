const db = require("../config/db");

const getDashboardStats = async (req, res) => {
    try {
        const [members] = await db.query(
            "SELECT COUNT(*) AS totalMembers FROM members"
        );

        const [activeMembers] = await db.query(
            "SELECT COUNT(*) AS activeMembers FROM members WHERE status = 'Active'"
        );

        const [payments] = await db.query(
        "SELECT COALESCE(SUM(plan_price), 0) AS totalPayments FROM members"
        );

        res.status(200).json({
            success: true,
            message: "Dashboard data fetched successfully",
            stats: {
                totalMembers: members[0].totalMembers,
                activeMembers: activeMembers[0].activeMembers,
                totalPayments: payments[0].totalPayments
            }
        });

    } catch (error) {
        console.error("Dashboard Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard data"
        });
    }
};

module.exports = { getDashboardStats };