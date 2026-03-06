# TravelPort Backend Setup Guide

This guide will help you set up and run the TravelPort backend API.

## Prerequisites

- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

## Installation Steps

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Database Setup

1. Create a MySQL database:
   ```sql
   CREATE DATABASE travelport_db;
   ```

2. Create a `.env` file in the `backend` directory:
   ```bash
   cp .env.example .env
   ```

3. Update the `.env` file with your database credentials:
   ```env
   DATABASE_URL="mysql://username:password@localhost:3306/travelport_db"
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   PORT=5000
   FRONTEND_URL=http://localhost:3000
   ```

### 3. Prisma Setup

1. Generate Prisma Client:
   ```bash
   npm run prisma:generate
   ```

2. Run migrations to create database tables:
   ```bash
   npm run prisma:migrate
   ```

3. Seed the database with initial data:
   ```bash
   npm run prisma:seed
   ```

### 4. Create Uploads Directory

The uploads directory will be created automatically, but you can create it manually:
```bash
mkdir -p uploads/packages uploads/buses uploads/general
```

### 5. Start the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:5000` (or the port specified in your `.env` file).

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires authentication)

### Routes
- `GET /api/routes` - Get all routes
- `GET /api/routes/:id` - Get single route
- `GET /api/routes/popular/list` - Get popular routes

### Buses
- `GET /api/buses` - Get all buses (supports query params: from, to, date, busType, sortBy)
- `GET /api/buses/:id` - Get single bus schedule

### Packages
- `GET /api/packages` - Get all packages
- `GET /api/packages/:id` - Get single package

### Seats
- `GET /api/seats/:scheduleId` - Get seats for a bus schedule
- `POST /api/seats/check` - Check seat availability

### Bookings
- `POST /api/bookings` - Create a booking (requires authentication)
- `GET /api/bookings/my-bookings` - Get user's bookings (requires authentication)
- `GET /api/bookings/:id` - Get single booking (requires authentication)
- `PATCH /api/bookings/:id/cancel` - Cancel a booking (requires authentication)

### Contact
- `POST /api/contact` - Submit contact form

### Upload
- `POST /api/upload/single` - Upload single image
- `POST /api/upload/multiple` - Upload multiple images

### Health Check
- `GET /api/health` - Check API status

## Default Users

After seeding, you can use these credentials:

**Admin:**
- Email: `admin@travelport.com`
- Password: `admin123`

**Test User:**
- Email: `user@travelport.com`
- Password: `user123`

## Authentication

Most endpoints require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## File Uploads

Uploaded files are stored in the `uploads/` directory:
- Package images: `uploads/packages/`
- Bus images: `uploads/buses/`
- General uploads: `uploads/general/`

Files are accessible via: `http://localhost:5000/uploads/<folder>/<filename>`

## Database Schema

The database includes the following main models:
- **User** - User accounts and authentication
- **Route** - Travel routes (from, to, distance, duration)
- **Bus** - Bus information (name, operator, type, amenities)
- **BusSchedule** - Bus schedules on specific routes
- **Seat** - Seat availability for each schedule
- **Package** - Travel packages
- **Booking** - User bookings
- **Contact** - Contact form submissions

## Development Tools

- **Prisma Studio**: Visual database browser
  ```bash
  npm run prisma:studio
  ```

- **Prisma Migrate**: Create and apply migrations
  ```bash
  npm run prisma:migrate
  ```

## Troubleshooting

### Database Connection Issues
- Verify MySQL is running
- Check database credentials in `.env`
- Ensure database exists

### Port Already in Use
- Change `PORT` in `.env` file
- Or kill the process using the port

### Prisma Issues
- Run `npm run prisma:generate` after schema changes
- Reset database: `npx prisma migrate reset` (WARNING: deletes all data)

## Production Deployment

1. Set `NODE_ENV=production` in `.env`
2. Use a strong `JWT_SECRET`
3. Configure proper CORS settings
4. Use environment variables for all sensitive data
5. Set up proper file storage (consider cloud storage for production)
6. Enable HTTPS
7. Set up proper logging and monitoring

## Support

For issues or questions, please contact the development team.

