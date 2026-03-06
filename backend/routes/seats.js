const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Get seats for a bus schedule
router.get('/:scheduleId', async (req, res) => {
  try {
    const { scheduleId } = req.params;

    const schedule = await prisma.busSchedule.findUnique({
      where: { id: parseInt(scheduleId) },
      include: {
        bus: true,
        seats: {
          orderBy: { seatNumber: 'asc' }
        }
      }
    });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Schedule not found'
      });
    }

    // Generate seat layout if seats don't exist
    if (schedule.seats.length === 0) {
      const seats = [];
      for (let i = 1; i <= schedule.bus.totalSeats; i++) {
        seats.push({
          scheduleId: schedule.id,
          seatNumber: i,
          isBooked: false,
          status: 'available',
          isLadiesSeat: false
        });
      }
      await prisma.seat.createMany({
        data: seats
      });

      // Fetch again
      const updatedSchedule = await prisma.busSchedule.findUnique({
        where: { id: parseInt(scheduleId) },
        include: {
          bus: true,
          seats: {
            orderBy: { seatNumber: 'asc' }
          }
        }
      });

      return res.json({
        success: true,
        data: {
          schedule: updatedSchedule,
          totalSeats: updatedSchedule.bus.totalSeats,
          bookedSeats: updatedSchedule.seats.filter(s => s.isBooked).map(s => s.seatNumber),
          unavailableSeats: updatedSchedule.seats.filter(s => s.status !== 'available' && !s.isBooked).map(s => ({
            seatNumber: s.seatNumber,
            status: s.status
          })),
          availableSeats: updatedSchedule.seats.filter(s => !s.isBooked && s.status === 'available').map(s => s.seatNumber)
        }
      });
    }

    res.json({
      success: true,
      data: {
        schedule: schedule,
        totalSeats: schedule.bus.totalSeats,
        bookedSeats: schedule.seats.filter(s => s.isBooked).map(s => s.seatNumber),
        unavailableSeats: schedule.seats.filter(s => s.status !== 'available' && !s.isBooked).map(s => ({
          seatNumber: s.seatNumber,
          status: s.status
        })),
        availableSeats: schedule.seats.filter(s => !s.isBooked && s.status === 'available').map(s => s.seatNumber),
        seats: schedule.seats
      }
    });
  } catch (error) {
    console.error('Get seats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching seats',
      error: error.message
    });
  }
});

// Check seat availability
router.post('/check', async (req, res) => {
  try {
    const { scheduleId, seatNumbers } = req.body;

    if (!scheduleId || !seatNumbers || !Array.isArray(seatNumbers)) {
      return res.status(400).json({
        success: false,
        message: 'Schedule ID and seat numbers array are required'
      });
    }

    const seats = await prisma.seat.findMany({
      where: {
        scheduleId: parseInt(scheduleId),
        seatNumber: { in: seatNumbers }
      }
    });

    const bookedSeats = seats.filter(s => s.isBooked || s.status !== 'available').map(s => s.seatNumber);
    const availableSeats = seatNumbers.filter(num => !bookedSeats.includes(num));

    res.json({
      success: true,
      data: {
        available: availableSeats,
        booked: bookedSeats,
        allAvailable: bookedSeats.length === 0
      }
    });
  } catch (error) {
    console.error('Check seats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking seats',
      error: error.message
    });
  }
});

// Update seat status (for damaged/blocked seats)
router.patch('/update-status', async (req, res) => {
  try {
    const { scheduleId, seatNumber, status } = req.body;

    if (!scheduleId || !seatNumber || !status) {
      return res.status(400).json({
        success: false,
        message: 'Schedule ID, seat number and status are required'
      });
    }

    const validStatuses = ['available', 'damaged', 'blocked'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be available, damaged, or blocked'
      });
    }

    const seat = await prisma.seat.updateMany({
      where: {
        scheduleId: parseInt(scheduleId),
        seatNumber: parseInt(seatNumber)
      },
      data: {
        status: status,
        isBooked: false // If marked as damaged/available, it shouldn't be 'booked' in the logic typically? Or maybe keep it?
        // Let's assume damaged seat is not booked by a user, but is unavailable.
      }
    });

    // If setting to available, ensure isBooked is false. 
    // If setting to damaged, ensure isBooked is false (so it doesn't show as booked in reports, but unavailable).

    res.json({
      success: true,
      message: `Seat ${seatNumber} status updated to ${status}`
    });
  } catch (error) {
    console.error('Update seat status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating seat status',
      error: error.message
    });
  }
});

module.exports = router;

