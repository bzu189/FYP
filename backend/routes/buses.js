const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const prisma = new PrismaClient();

// Helper function to fetch buses
const fetchBuses = async (from, to, date, busType, sortBy) => {
  let whereClause = {
    schedules: {
      some: {}
    }
  };

  // Filter by route
  if (from && to) {
    whereClause.schedules.some.route = {
      from: { contains: from },
      to: { contains: to }
    };
  }

  // Filter by date
  if (date) {
    const searchDate = new Date(date);
    searchDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(searchDate);
    nextDay.setDate(nextDay.getDate() + 1);

    whereClause.schedules.some.date = {
      gte: searchDate,
      lt: nextDay
    };
  }

  // Filter by bus type
  if (busType && busType !== 'all') {
    whereClause.busType = {
      contains: busType
    };
  }

  const buses = await prisma.bus.findMany({
    where: whereClause,
    include: {
      schedules: {
        where: {
          ...(date && {
            date: {
              gte: new Date(date),
              lt: new Date(new Date(date).setDate(new Date(date).getDate() + 1))
            }
          }),
        },
        include: {
          route: true,
          _count: {
            select: {
              seats: {
                where: { isBooked: false }
              }
            }
          }
        }
      }
    }
  });

  // Transform data
  let busList = [];
  buses.forEach(bus => {
    bus.schedules.forEach(schedule => {
      // additional check to ensure schedule matches route if filtered
      if (from && to) {
        if (!schedule.route.from.toLowerCase().includes(from.toLowerCase()) ||
          !schedule.route.to.toLowerCase().includes(to.toLowerCase())) {
          return;
        }
      }

      const amenities = JSON.parse(bus.amenities || '[]');
      busList.push({
        id: schedule.id,
        busId: bus.id,
        busName: bus.busName,
        operator: bus.operator,
        route: `${schedule.route.from} → ${schedule.route.to}`,
        from: schedule.route.from,
        to: schedule.route.to,
        price: schedule.price,
        originalPrice: schedule.originalPrice,
        departure: schedule.departureTime,
        arrival: schedule.arrivalTime,
        duration: schedule.route.duration,
        distance: `${schedule.route.distance} km`,
        seats: schedule._count.seats,
        totalSeats: bus.totalSeats,
        busType: bus.busType,
        rating: bus.rating,
        reviews: bus.reviews,
        amenities: amenities,
        cancellation: schedule.cancellation,
        boardingPoint: schedule.boardingPoint,
        droppingPoint: schedule.droppingPoint,
        image: bus.image || null,
        date: schedule.date
      });
    });
  });

  // Sort
  if (sortBy === 'price') {
    busList.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'rating') {
    busList.sort((a, b) => b.rating - a.rating);
  } else if (sortBy === 'departure') {
    busList.sort((a, b) => a.departure.localeCompare(b.departure));
  }

  return busList;
};

// Get all buses with schedules (supports round trip)
router.get('/', async (req, res) => {
  try {
    const { from, to, date, returnDate, busType, sortBy = 'price' } = req.query;

    const outboundBuses = await fetchBuses(from, to, date, busType, sortBy);

    if (returnDate) {
      // Swap from/to for return
      const returnBuses = await fetchBuses(to, from, returnDate, busType, sortBy);

      return res.json({
        success: true,
        data: {
          outbound: outboundBuses,
          return: returnBuses
        }
      });
    }

    res.json({
      success: true,
      data: outboundBuses
    });
  } catch (error) {
    console.error('Get buses error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching buses',
      error: error.message
    });
  }
});

// Get single bus schedule
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid bus schedule ID'
      });
    }

    const schedule = await prisma.busSchedule.findUnique({
      where: { id: parseInt(id) },
      include: {
        bus: true,
        route: true,
        _count: {
          select: {
            seats: {
              where: { isBooked: false }
            }
          }
        }
      }
    });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Bus schedule not found'
      });
    }

    const amenities = JSON.parse(schedule.bus.amenities || '[]');

    const busData = {
      id: schedule.id,
      busId: schedule.bus.id,
      busName: schedule.bus.busName,
      operator: schedule.bus.operator,
      route: `${schedule.route.from} → ${schedule.route.to}`,
      from: schedule.route.from,
      to: schedule.route.to,
      price: schedule.price,
      originalPrice: schedule.originalPrice,
      departure: schedule.departureTime,
      arrival: schedule.arrivalTime,
      duration: schedule.route.duration,
      distance: `${schedule.route.distance} km`,
      seats: schedule._count.seats,
      totalSeats: schedule.bus.totalSeats,
      busType: schedule.bus.busType,
      rating: schedule.bus.rating,
      reviews: schedule.bus.reviews,
      amenities: amenities,
      cancellation: schedule.cancellation,
      boardingPoint: schedule.boardingPoint,
      droppingPoint: schedule.droppingPoint,
      image: schedule.bus.image || null,
      date: schedule.date
    };

    res.json({
      success: true,
      data: busData
    });
  } catch (error) {
    console.error('Get bus error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bus',
      error: error.message
    });
  }
});

// --- Admin Endpoints ---

// Get all buses (admin only) - for bus management
router.get('/list', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10, search, busType } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    let whereClause = {};
    
    if (search) {
      whereClause.OR = [
        { busName: { contains: search } },
        { operator: { contains: search } }
      ];
    }
    
    if (busType && busType !== 'all') {
      whereClause.busType = busType;
    }

    const [buses, total] = await Promise.all([
      prisma.bus.findMany({
        where: whereClause,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' }
      }),
      prisma.bus.count({ where: whereClause })
    ]);

    res.json({
      success: true,
      data: buses,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get buses list error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching buses',
      error: error.message
    });
  }
});

// Create bus (admin only)
router.post('/', authenticateToken, authorizeAdmin, [
  body('busName').notEmpty().withMessage('Bus name is required'),
  body('operator').notEmpty().withMessage('Operator is required'),
  body('busType').notEmpty().withMessage('Bus type is required'),
  body('totalSeats').isInt({ min: 1 }).withMessage('Total seats must be a positive integer'),
  body('amenities').isArray().withMessage('Amenities must be an array')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { busName, operator, busType, totalSeats, amenities, rating = 0, reviews = 0, image } = req.body;

    const bus = await prisma.bus.create({
      data: {
        busName,
        operator,
        busType,
        totalSeats: parseInt(totalSeats),
        amenities: JSON.stringify(amenities || []),
        rating: parseFloat(rating) || 0,
        reviews: parseInt(reviews) || 0,
        image: image || null
      }
    });

    res.status(201).json({ success: true, message: 'Bus created successfully', data: bus });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error creating bus', error: error.message });
  }
});

// Update Bus
router.put('/:id', authenticateToken, authorizeAdmin, [
  body('busName').optional().notEmpty().withMessage('Bus name cannot be empty'),
  body('operator').optional().notEmpty().withMessage('Operator cannot be empty'),
  body('busType').optional().notEmpty().withMessage('Bus type cannot be empty'),
  body('totalSeats').optional().isInt({ min: 1 }).withMessage('Total seats must be a positive integer'),
  body('amenities').optional().isArray().withMessage('Amenities must be an array')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { busName, operator, busType, totalSeats, amenities, rating, reviews, image } = req.body;

    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid bus ID'
      });
    }

    const updateData = {};
    if (busName !== undefined) updateData.busName = busName;
    if (operator !== undefined) updateData.operator = operator;
    if (busType !== undefined) updateData.busType = busType;
    if (totalSeats !== undefined) updateData.totalSeats = parseInt(totalSeats);
    if (amenities !== undefined) updateData.amenities = JSON.stringify(amenities);
    if (rating !== undefined) updateData.rating = parseFloat(rating);
    if (reviews !== undefined) updateData.reviews = parseInt(reviews);
    if (image !== undefined) updateData.image = image;

    const bus = await prisma.bus.update({
      where: { id: parseInt(id) },
      data: updateData
    });

    res.json({ success: true, message: 'Bus updated successfully', data: bus });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating bus', error: error.message });
  }
});

// Delete Bus
router.delete('/:id', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid bus ID'
      });
    }

    // Check if bus has schedules
    const scheduleCount = await prisma.busSchedule.count({
      where: { busId: parseInt(id) }
    });

    if (scheduleCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete bus with existing schedules. Please delete all schedules first.'
      });
    }

    await prisma.bus.delete({ where: { id: parseInt(id) } });
    res.json({ success: true, message: 'Bus deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting bus', error: error.message });
  }
});

module.exports = router;

