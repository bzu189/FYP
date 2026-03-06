const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth');

const prisma = new PrismaClient();

// Create booking
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { scheduleId, seatNumbers, passengerDetails, contactName, contactEmail, contactPhone } = req.body;
    const userId = req.user.userId;

    if (!scheduleId || !seatNumbers || !Array.isArray(seatNumbers) || seatNumbers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Schedule ID and seat numbers are required'
      });
    }

    if (!passengerDetails || !Array.isArray(passengerDetails) || passengerDetails.length !== seatNumbers.length) {
      return res.status(400).json({
        success: false,
        message: 'Passenger details must match number of seats'
      });
    }

    // Get schedule with bus info
    const schedule = await prisma.busSchedule.findUnique({
      where: { id: parseInt(scheduleId) },
      include: { bus: true }
    });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Schedule not found'
      });
    }

    // Check if seats are available
    const seats = await prisma.seat.findMany({
      where: {
        scheduleId: parseInt(scheduleId),
        seatNumber: { in: seatNumbers }
      }
    });

    const bookedSeats = seats.filter(s => s.isBooked).map(s => s.seatNumber);
    if (bookedSeats.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Seats ${bookedSeats.join(', ')} are already booked`
      });
    }

    // Calculate total price
    const totalPrice = schedule.price * seatNumbers.length;

    // Create booking and mark seats as booked in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create booking
      const booking = await tx.booking.create({
        data: {
          userId: userId,
          scheduleId: parseInt(scheduleId),
          seatNumbers: JSON.stringify(seatNumbers),
          passengerDetails: JSON.stringify(passengerDetails),
          contactName: contactName || "",
          contactEmail: contactEmail || "",
          contactPhone: contactPhone || "",
          totalPrice: totalPrice,
          status: 'confirmed',
          paymentStatus: 'pending'
        }
      });

      // Mark seats as booked
      await tx.seat.updateMany({
        where: {
          scheduleId: parseInt(scheduleId),
          seatNumber: { in: seatNumbers }
        },
        data: {
          isBooked: true
        }
      });

      // Update available seats count
      await tx.busSchedule.update({
        where: { id: parseInt(scheduleId) },
        data: {
          availableSeats: {
            decrement: seatNumbers.length
          }
        }
      });

      return booking;
    });

    // Fetch booking with relations
    const booking = await prisma.booking.findUnique({
      where: { id: result.id },
      include: {
        schedule: {
          include: {
            bus: true,
            route: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: {
        ...booking,
        seatNumbers: JSON.parse(booking.seatNumbers),
        passengerDetails: JSON.parse(booking.passengerDetails)
      }
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating booking',
      error: error.message
    });
  }
});

// Get user bookings
router.get('/my-bookings', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    const bookings = await prisma.booking.findMany({
      where: { userId: userId },
      include: {
        schedule: {
          include: {
            bus: true,
            route: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const formattedBookings = bookings.map(booking => ({
      ...booking,
      seatNumbers: JSON.parse(booking.seatNumbers),
      passengerDetails: JSON.parse(booking.passengerDetails)
    }));

    res.json({
      success: true,
      data: formattedBookings
    });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: error.message
    });
  }
});

// Get single booking
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const booking = await prisma.booking.findFirst({
      where: {
        id: parseInt(id),
        userId: userId
      },
      include: {
        schedule: {
          include: {
            bus: true,
            route: true
          }
        }
      }
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.json({
      success: true,
      data: {
        ...booking,
        seatNumbers: JSON.parse(booking.seatNumbers),
        passengerDetails: JSON.parse(booking.passengerDetails)
      }
    });
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching booking',
      error: error.message
    });
  }
});

// Cancel booking
router.patch('/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const booking = await prisma.booking.findFirst({
      where: {
        id: parseInt(id),
        userId: userId
      }
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Booking is already cancelled'
      });
    }

    const seatNumbers = JSON.parse(booking.seatNumbers);

    // Cancel booking and free seats in a transaction
    await prisma.$transaction(async (tx) => {
      // Update booking status
      await tx.booking.update({
        where: { id: parseInt(id) },
        data: {
          status: 'cancelled',
          paymentStatus: 'refunded'
        }
      });

      // Free seats
      await tx.seat.updateMany({
        where: {
          scheduleId: booking.scheduleId,
          seatNumber: { in: seatNumbers }
        },
        data: {
          isBooked: false
        }
      });

      // Update available seats count
      await tx.busSchedule.update({
        where: { id: booking.scheduleId },
        data: {
          availableSeats: {
            increment: seatNumbers.length
          }
        }
      });
    });

    res.json({
      success: true,
      message: 'Booking cancelled successfully'
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling booking',
      error: error.message
    });
  }
});


// --- Admin Endpoints ---

// Get All Bookings
router.get('/admin/all', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        schedule: {
          include: {
            bus: { select: { busName: true, busType: true, operator: true } },
            route: { select: { from: true, to: true } }
          }
        }
      }
    });

    res.json({ success: true, data: bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching all bookings', error: error.message });
  }
});

// Admin Cancel Booking
router.patch('/:id/admin-cancel', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(id) }
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Booking is already cancelled' });
    }

    const seatNumbers = JSON.parse(booking.seatNumbers);

    await prisma.$transaction(async (tx) => {
      await tx.booking.update({
        where: { id: parseInt(id) },
        data: {
          status: 'cancelled',
          paymentStatus: 'refunded'
        }
      });

      await tx.seat.updateMany({
        where: {
          scheduleId: booking.scheduleId,
          seatNumber: { in: seatNumbers }
        },
        data: { isBooked: false }
      });

      await tx.busSchedule.update({
        where: { id: booking.scheduleId },
        data: { availableSeats: { increment: seatNumbers.length } }
      });
    });

    res.json({ success: true, message: 'Booking cancelled by admin successfully' });
  } catch (error) {
    console.error('Admin cancel booking error:', error);
    res.status(500).json({ success: false, message: 'Error cancelling booking', error: error.message });
  }
});

module.exports = router;

