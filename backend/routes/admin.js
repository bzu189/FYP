const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth');

const prisma = new PrismaClient();

// Get Dashboard Stats
router.get('/stats', authenticateToken, authorizeAdmin, async (req, res) => {
    try {
        const totalBuses = await prisma.bus.count();
        const totalRoutes = await prisma.route.count();
        const totalBookings = await prisma.booking.count();
        const cancelledBookings = await prisma.booking.count({
            where: { status: 'cancelled' }
        });
        const totalUsers = await prisma.user.count({
            where: { role: 'user' }
        });

        // Recent Bookings
        const recentBookings = await prisma.booking.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: {
                user: { select: { name: true, email: true } },
                schedule: {
                    include: {
                        bus: { select: { busName: true } },
                        route: { select: { from: true, to: true } }
                    }
                }
            }
        });

        res.json({
            success: true,
            data: {
                counts: {
                    buses: totalBuses,
                    routes: totalRoutes,
                    bookings: totalBookings,
                    cancelled: cancelledBookings,
                    users: totalUsers
                },
                recentBookings
            }
        });
    } catch (error) {
        console.error('Admin stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching admin stats',
            error: error.message
        });
    }
});

module.exports = router;
