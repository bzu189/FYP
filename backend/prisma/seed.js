const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@travelport.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@travelport.com',
      password: hashedPassword,
      phone: '+977 980-0000000',
      role: 'admin'
    }
  });
  console.log('✅ Created admin user');

  // Create test user
  const userPassword = await bcrypt.hash('user123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'user@travelport.com' },
    update: {},
    create: {
      name: 'Test User',
      email: 'user@travelport.com',
      password: userPassword,
      phone: '+977 980-1111111',
      role: 'user'
    }
  });
  console.log('✅ Created test user');

  // Create routes
  const routes = [
    {
      from: 'Kathmandu',
      to: 'Pokhara',
      distance: 200,
      duration: '6 hours',
      basePrice: 900,
      description: 'Scenic route through the hills with beautiful mountain views',
      isPopular: true
    },
    {
      from: 'Kathmandu',
      to: 'Chitwan',
      distance: 150,
      duration: '5 hours',
      basePrice: 700,
      description: 'Direct route to the wildlife capital of Nepal',
      isPopular: true
    },
    {
      from: 'Pokhara',
      to: 'Lumbini',
      distance: 250,
      duration: '7 hours',
      basePrice: 1100,
      description: 'Journey to the birthplace of Lord Buddha',
      isPopular: false
    },
    {
      from: 'Kathmandu',
      to: 'Biratnagar',
      distance: 300,
      duration: '8 hours',
      basePrice: 1200,
      description: 'Long distance route to the eastern region',
      isPopular: false
    },
    {
      from: 'Pokhara',
      to: 'Chitwan',
      distance: 120,
      duration: '4 hours',
      basePrice: 800,
      description: 'Short and comfortable journey between two popular destinations',
      isPopular: false
    },
    {
      from: 'Kathmandu',
      to: 'Janakpur',
      distance: 220,
      duration: '6.5 hours',
      basePrice: 1000,
      description: 'Cultural route to the ancient city of Janakpur',
      isPopular: false
    }
  ];

  const createdRoutes = [];
  for (const route of routes) {
    const created = await prisma.route.upsert({
      where: { id: route.id || 0 },
      update: route,
      create: route
    });
    createdRoutes.push(created);
  }
  console.log('✅ Created routes');

  // Create buses
  const buses = [
    {
      busName: 'Deluxe Express',
      operator: 'Deluxe Travels',
      busType: 'AC Sleeper',
      totalSeats: 45,
      amenities: JSON.stringify(['AC', 'WiFi', 'Water', 'Reclining Seats', 'Entertainment']),
      rating: 4.8,
      reviews: 245
    },
    {
      busName: 'Greenline Bus',
      operator: 'Greenline Travels',
      busType: 'AC Semi-Sleeper',
      totalSeats: 40,
      amenities: JSON.stringify(['AC', 'WiFi', 'Water', 'Reclining Seats']),
      rating: 4.7,
      reviews: 189
    },
    {
      busName: 'Himalayan Travels',
      operator: 'Himalayan Express',
      busType: 'AC Sleeper',
      totalSeats: 42,
      amenities: JSON.stringify(['AC', 'WiFi', 'Water', 'Reclining Seats', 'Entertainment', 'Charging Port']),
      rating: 4.6,
      reviews: 156
    },
    {
      busName: 'Sajha Yatayat',
      operator: 'Sajha Cooperative',
      busType: 'AC Seater',
      totalSeats: 45,
      amenities: JSON.stringify(['AC', 'Water']),
      rating: 4.5,
      reviews: 312
    },
    {
      busName: 'Yeti Travels',
      operator: 'Yeti Express',
      busType: 'AC Sleeper',
      totalSeats: 38,
      amenities: JSON.stringify(['AC', 'WiFi', 'Water', 'Reclining Seats', 'Entertainment', 'Charging Port', 'Blanket']),
      rating: 4.9,
      reviews: 278
    }
  ];

  const createdBuses = [];
  for (const bus of buses) {
    const created = await prisma.bus.upsert({
      where: { id: bus.id || 0 },
      update: bus,
      create: bus
    });
    createdBuses.push(created);
  }
  console.log('✅ Created buses');

  // Create bus schedules and seats
  const today = new Date();
  const schedules = [
    {
      busId: createdBuses[0].id,
      routeId: createdRoutes[0].id,
      departureTime: '7:00 AM',
      arrivalTime: '1:00 PM',
      price: 1100,
      originalPrice: 1300,
      boardingPoint: 'New Bus Park, Kathmandu',
      droppingPoint: 'Pokhara Bus Park',
      availableSeats: 12,
      cancellation: 'Free cancellation',
      date: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000) // Tomorrow
    },
    {
      busId: createdBuses[1].id,
      routeId: createdRoutes[1].id,
      departureTime: '6:30 AM',
      arrivalTime: '11:30 AM',
      price: 900,
      originalPrice: 1100,
      boardingPoint: 'New Bus Park, Kathmandu',
      droppingPoint: 'Chitwan Bus Park',
      availableSeats: 8,
      cancellation: 'Free cancellation',
      date: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000)
    },
    {
      busId: createdBuses[2].id,
      routeId: createdRoutes[2].id,
      departureTime: '8:00 AM',
      arrivalTime: '3:00 PM',
      price: 1000,
      originalPrice: 1200,
      boardingPoint: 'Pokhara Bus Park',
      droppingPoint: 'Lumbini Bus Park',
      availableSeats: 15,
      cancellation: 'Free cancellation',
      date: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000)
    },
    {
      busId: createdBuses[3].id,
      routeId: createdRoutes[0].id,
      departureTime: '6:00 AM',
      arrivalTime: '12:00 PM',
      price: 800,
      originalPrice: 900,
      boardingPoint: 'Sajha Bus Park, Kathmandu',
      droppingPoint: 'Pokhara Bus Park',
      availableSeats: 20,
      cancellation: 'Cancellation charges apply',
      date: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000)
    },
    {
      busId: createdBuses[4].id,
      routeId: createdRoutes[1].id,
      departureTime: '7:30 AM',
      arrivalTime: '12:30 PM',
      price: 950,
      originalPrice: 1100,
      boardingPoint: 'New Bus Park, Kathmandu',
      droppingPoint: 'Chitwan Bus Park',
      availableSeats: 5,
      cancellation: 'Free cancellation',
      date: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000)
    }
  ];

  const createdSchedules = [];
  for (const schedule of schedules) {
    const createdSchedule = await prisma.busSchedule.create({
      data: schedule
    });
    createdSchedules.push(createdSchedule);
  }
  console.log('✅ Created bus schedules');

  // Create seats for each schedule
  for (const schedule of createdSchedules) {
    const bus = createdBuses.find(b => b.id === schedule.busId);
    const totalSeats = bus.totalSeats;
    
    // Create seats numbered 1 to totalSeats
    const seats = [];
    for (let i = 1; i <= totalSeats; i++) {
      seats.push({
        scheduleId: schedule.id,
        seatNumber: i,
        isBooked: false,
        status: 'available',
        isLadiesSeat: false // You can customize this logic if needed
      });
    }
    
    // Randomly mark some seats as booked for realistic data
    const bookedCount = Math.floor(Math.random() * (totalSeats - schedule.availableSeats));
    for (let i = 0; i < bookedCount; i++) {
      const randomIndex = Math.floor(Math.random() * seats.length);
      if (seats[randomIndex].status === 'available') {
        seats[randomIndex].isBooked = true;
        seats[randomIndex].status = 'booked';
      }
    }
    
    await prisma.seat.createMany({
      data: seats
    });
  }
  console.log('✅ Created seats for all schedules');

  // Create packages
  const packages = [
    {
      title: 'Pokhara Adventure Package',
      description: 'Explore the beautiful lakes, mountains, and adventure activities in Pokhara',
      location: 'Pokhara',
      duration: '3 Days / 2 Nights',
      price: 15000,
      originalPrice: 18000,
      rating: 4.8,
      reviews: 245,
      includes: JSON.stringify([
        'Hotel accommodation',
        'Breakfast & Dinner',
        'Guided city tour',
        'Boating in Fewa Lake',
        'Transportation'
      ]),
      highlights: JSON.stringify([
        'Fewa Lake',
        'World Peace Pagoda',
        'Davis Falls',
        'Sarangkot Sunrise'
      ])
    },
    {
      title: 'Chitwan Safari Package',
      description: 'Wildlife safari experience in Chitwan National Park with jungle activities',
      location: 'Chitwan',
      duration: '2 Days / 1 Night',
      price: 12000,
      originalPrice: 15000,
      rating: 4.9,
      reviews: 189,
      includes: JSON.stringify([
        'Jungle resort stay',
        'All meals included',
        'Jungle safari',
        'Elephant ride',
        'Bird watching'
      ]),
      highlights: JSON.stringify([
        'Chitwan National Park',
        'Elephant Breeding Center',
        'Tharu Culture',
        'Canoe Ride'
      ])
    },
    {
      title: 'Lumbini Pilgrimage Package',
      description: 'Visit the birthplace of Lord Buddha and explore the sacred pilgrimage sites',
      location: 'Lumbini',
      duration: '2 Days / 1 Night',
      price: 10000,
      originalPrice: 12000,
      rating: 4.7,
      reviews: 156,
      includes: JSON.stringify([
        'Hotel accommodation',
        'Breakfast & Lunch',
        'Guided temple tour',
        'Museum visit',
        'Transportation'
      ]),
      highlights: JSON.stringify([
        'Maya Devi Temple',
        'World Peace Pagoda',
        'Monasteries',
        'Ashoka Pillar'
      ])
    }
  ];

  for (const pkg of packages) {
    await prisma.package.create({
      data: pkg
    });
  }
  console.log('✅ Created packages');

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

