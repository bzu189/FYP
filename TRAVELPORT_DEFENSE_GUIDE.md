# TRAVELPORT NEPAL - COMPLETE PROJECT DEFENSE GUIDE

## 📚 COMPLETE OVERVIEW OF YOUR PROJECT

This is a **Full-Stack Web Application** for bus ticket booking and travel package management in Nepal.
Think of it as an **online travel booking platform** similar to websites like Busbud, Redbus, or Skyscanner.

---

## 🎯 WHAT DOES THIS PROJECT DO?

Users can:
- **Search and book bus tickets** (like buying flight tickets online)
- **Select seats** on buses (interactive seat selection)
- **View travel packages** (holiday packages)
- **Create account & manage profile**
- **View their bookings**

Admins can:
- **Manage buses** (add/edit bus information)
- **Manage routes** (add new routes)
- **View bookings**
- **Manage users**

---

## 💻 TECHNOLOGY STACK EXPLAINED

### **Frontend (What users see)**
- **React 18** - JavaScript library for building interactive web interfaces
- **React Router DOM** - Navigation system (like menu links that take you to different pages)
- **Tailwind CSS** - Styling/design framework (makes websites look beautiful)
- **Lucide React** - Icon library (small visual symbols)
- **Axios** - Tool to communicate with the backend
- **React Toastify** - Notification system (those pop-up messages)

### **Backend (What happens behind the scenes)**
- **Node.js & Express.js** - Server technology (runs on port 5000)
- **Prisma ORM** - Database communication tool (makes database queries easier)
- **MySQL** - Database (stores all the data)
- **JWT Authentication** - Security token system (keeps users logged in securely)
- **bcryptjs** - Password encryption (hides passwords in database)
- **Multer** - File upload handler (for uploading images)
- **Express Validator** - Input validation (checks if data is correct)

---

## 📁 PROJECT FOLDER STRUCTURE

```
FYP-CODE/
│
├── backend/                 # SERVER CODE (Node.js/Express)
│   ├── server.js           # Main entry point - starts the server
│   ├── package.json        # Lists dependencies
│   ├── .env                # Configuration (database, JWT secret, port)
│   │
│   ├── routes/             # API endpoints (requests from frontend)
│   │   ├── auth.js         # Login/Register endpoints
│   │   ├── buses.js        # Bus search endpoints
│   │   ├── bookings.js     # Create booking endpoints
│   │   ├── seats.js        # Seat availability endpoints
│   │   ├── packages.js     # Travel packages endpoints
│   │   ├── routes.js       # Route information endpoints
│   │   ├── contact.js      # Contact form endpoints
│   │   ├── upload.js       # File upload endpoints
│   │   ├── users.js        # User profile endpoints
│   │   └── admin.js        # Admin-only endpoints
│   │
│   ├── middleware/         # Security & processing
│   │   ├── auth.js         # JWT verification (checks if user is logged in)
│   │   └── upload.js       # File upload handling
│   │
│   ├── prisma/             # Database setup
│   │   ├── schema.prisma   # Database structure (tables & fields)
│   │   └── seed.js         # Initial test data
│   │
│   └── uploads/            # Stored images
│       ├── buses/
│       ├── packages/
│       └── general/
│
├── travelport/             # FRONTEND CODE (React)
│   ├── src/
│   │   ├── index.js        # Entry point
│   │   ├── App.jsx         # Main app component
│   │   ├── package.json    # Frontend dependencies
│   │   │
│   │   ├── pages/          # Full pages
│   │   │   ├── Home.jsx    # Homepage
│   │   │   ├── BusSearch.jsx     # Search page
│   │   │   ├── SeatSelection.jsx # Seat selection page
│   │   │   ├── Packages.jsx      # Travel packages page
│   │   │   ├── Routes.jsx        # Available routes page
│   │   │   ├── Login.jsx         # Login page
│   │   │   ├── Signup.jsx        # Registration page
│   │   │   ├── Profile.jsx       # User profile page
│   │   │   ├── Contact.jsx       # Contact form page
│   │   │   └── About.jsx         # About page
│   │   │
│   │   ├── admin/          # Admin pages
│   │   │   ├── AdminLayout.jsx        # Admin page template
│   │   │   ├── AdminLogin.jsx         # Admin login
│   │   │   ├── AdminDashboard.jsx     # Admin dashboard
│   │   │   ├── AdminBuses.jsx         # Manage buses
│   │   │   ├── AdminRoutes.jsx        # Manage routes
│   │   │   ├── AdminBookings.jsx      # View bookings
│   │   │   └── AdminUsers.jsx         # View users
│   │   │
│   │   ├── components/     # Reusable components
│   │   │   ├── Navbar.jsx  # Navigation bar
│   │   │   ├── ProtectedRoute.jsx # Restricts pages to logged-in users
│   │   │   └── AdminRoute.jsx    # Restricts to admins only
│   │   │
│   │   └── utils/          # Helper functions
│   │       ├── api.js      # Axios configuration (how to talk to backend)
│   │       └── validation.js # Form validation
│   │
│   └── public/             # Static files (images, favicon)
│
└── README.md               # Project description
```

---

## 🔄 HOW DATA FLOWS THROUGH THE PROJECT

### **Example: User Booking a Bus Ticket**

```
1. USER ACTION (Frontend)
   ↓
   User fills search form (From: Kathmandu, To: Pokhara, Date: 2024-06-01)
   
2. FRONTEND REQUEST
   ↓
   React sends HTTP request to Backend
   Method: GET /api/buses?from=Kathmandu&to=Pokhara&date=2024-06-01
   
3. BACKEND PROCESSING (server.js → routes/buses.js)
   ↓
   Express receives request
   ↓
   Queries database using Prisma
   ↓
   Returns list of available buses
   
4. FRONTEND RECEIVES DATA
   ↓
   React displays buses in BusSearch.jsx
   
5. USER SELECTS BUS & SEATS
   ↓
   User clicks on a bus → goes to SeatSelection page
   ↓
   Fetches seat availability from /api/seats/:scheduleId
   
6. USER CONFIRMS BOOKING
   ↓
   Sends POST request to /api/bookings with:
   {
     scheduleId: 5,
     seatNumbers: [1, 2, 3],
     passengerDetails: [...],
     contactName: "John Doe",
     contactEmail: "john@example.com"
   }
   
7. BACKEND VALIDATES & CREATES BOOKING
   ↓
   Checks if seats are available
   ↓
   Creates booking record in database
   ↓
   Marks seats as booked
   ↓
   Decrements available seats count
   
8. RESPONSE SENT BACK
   ↓
   Backend returns: {success: true, bookingId: 123}
   
9. FRONTEND SHOWS SUCCESS
   ↓
   Shows confirmation message
   ↓
   User can view booking in Profile page
```

---

## 🗄️ DATABASE STRUCTURE (MySQL)

### **Users Table** - Stores user account information
```
Column          Type      Purpose
id              INT       Unique identifier
name            STRING    User's full name
email           STRING    Login email (unique)
password        STRING    Encrypted password
phone           STRING    Contact number
role            STRING    'user' or 'admin'
createdAt       DATE      Account creation date
updatedAt       DATE      Last update
```

### **Routes Table** - Available travel routes
```
id              INT       Unique identifier
from            STRING    Starting city (e.g., "Kathmandu")
to              STRING    Destination city (e.g., "Pokhara")
distance        FLOAT     Distance in kilometers
duration        STRING    Travel time (e.g., "6 hours")
basePrice       FLOAT     Base fare amount
description     STRING    Route description
isPopular       BOOLEAN   Is this a popular route?
createdAt       DATE      Created date
```

### **Buses Table** - Bus information
```
id              INT       Unique identifier
busName         STRING    Bus name (e.g., "Buddha Travels")
operator        STRING    Operating company
busType         STRING    Type (AC Sleeper, AC Seater, etc.)
totalSeats      INT       Total number of seats
amenities       STRING    JSON array (WiFi, Blanket, etc.)
rating          FLOAT     Customer rating
reviews         INT       Number of reviews
image           STRING    Image file path
```

### **BusSchedule Table** - Schedule of buses on routes
```
id              INT       Unique identifier
busId           INT       Foreign key to Bus
routeId         INT       Foreign key to Route
departureTime   STRING    Departure time (7:00 AM)
arrivalTime     STRING    Arrival time (1:00 PM)
price           FLOAT     Ticket price
originalPrice   FLOAT     Price before discount
boardingPoint   STRING    Pickup location
droppingPoint   STRING    Dropoff location
availableSeats  INT       Number of available seats
cancellation    STRING    Cancellation policy
date            DATE      Schedule date
```

### **Seats Table** - Individual seat records
```
id              INT       Unique identifier
scheduleId      INT       Foreign key to BusSchedule
seatNumber      INT       Seat number (1-47)
isBooked        BOOLEAN   Is seat booked?
status          STRING    available, booked, damaged, blocked
isLadiesSeat    BOOLEAN   Reserved for women?
```

### **Bookings Table** - User bookings
```
id              INT       Unique identifier
userId          INT       User who booked
scheduleId      INT       Bus schedule booked
seatNumbers     STRING    JSON array of seat numbers
passengerDetails STRING   JSON array of passenger info
totalPrice      FLOAT     Total cost
status          STRING    pending, confirmed, cancelled
paymentStatus   STRING    pending, paid, refunded
contactName     STRING    Contact person name
contactEmail    STRING    Contact email
contactPhone    STRING    Contact phone
createdAt       DATE      Booking date
updatedAt       DATE      Last update
```

### **Packages Table** - Travel packages
```
id              INT       Unique identifier
title           STRING    Package name
description     STRING    Description
location        STRING    Destination
duration        STRING    Duration (3 Days / 2 Nights)
price           FLOAT     Package price
originalPrice   FLOAT     Original price
rating          FLOAT     Rating
image           STRING    Image file path
includes        STRING    JSON array of inclusions
highlights      STRING    JSON array of highlights
```

### **Contacts Table** - Contact form submissions
```
id              INT       Unique identifier
name            STRING    Sender's name
email           STRING    Sender's email
phone           STRING    Phone number
subject         STRING    Message subject
message         STRING    Message content
status          STRING    new, read, replied
createdAt       DATE      Submit date
```

---

## 🔐 AUTHENTICATION FLOW (Login/Signup)

### **Signup Process**
```
1. User fills signup form (Name, Email, Password, Phone)
   ↓
2. Frontend sends: POST /api/auth/register
   {
     name: "John Doe",
     email: "john@example.com",
     password: "password123",
     phone: "9841234567"
   }
   ↓
3. Backend validates input:
   - Email not already registered?
   - Password at least 6 characters?
   - Phone valid format?
   ↓
4. Hash password using bcryptjs (converts "password123" → "encrypted_hash")
   ↓
5. Create user record in database
   ↓
6. Generate JWT Token (temporary credential):
   JWT contains: {userId, email, role, expiresIn: 7 days}
   ↓
7. Return token to frontend and store in localStorage
   ↓
8. User automatically logged in
```

### **Login Process**
```
1. User enters email & password
   ↓
2. Frontend sends: POST /api/auth/login
   {
     email: "john@example.com",
     password: "password123"
   }
   ↓
3. Backend finds user by email
   ↓
4. Compare entered password with database hash (bcrypt.compare)
   ↓
5. If match → Generate JWT token
   ↓
6. Return token to frontend
   ↓
7. User stays logged in for 7 days (or until token expires)
```

### **Using JWT Token for Protected Endpoints**
```
Frontend stores token in localStorage after login
↓
On every authenticated request (bookings, profile, etc.):
Frontend sends: Authorization: Bearer <TOKEN>
↓
Backend middleware (auth.js) checks:
- Token exists?
- Token not expired?
- Token signature valid?
↓
If valid → Set req.user with user information
If invalid → Return 401 Unauthorized
```

---

## 🚀 KEY FEATURES EXPLAINED

### **1. Bus Search & Filtering**
```
User enters: From, To, Date, Bus Type
↓
Frontend calls: GET /api/buses?from=Kathmandu&to=Pokhara&date=2024-06-01&busType=AC+Sleeper
↓
Backend:
- Finds buses matching the route
- Filters by date
- Filters by bus type
- Calculates available seats for each schedule
- Sorts by selected criteria (price, rating, etc.)
↓
Returns: List of matching schedules with bus details
```

### **2. Seat Selection**
```
User selects a bus → Click on bus card
↓
Goes to SeatSelection page
↓
Frontend fetches: GET /api/seats/:scheduleId
↓
Backend returns: All seats for this schedule with:
- Seat number
- Available/Booked status
- Ladies seat flag
↓
Frontend renders: Interactive seat map
↓
User clicks seats to select → Highlights selected seats
↓
Shows price calculation (price per seat × number of seats)
```

### **3. Booking Creation**
```
User clicks "Book Now" on seat selection page
↓
Frontend validates:
- At least one seat selected?
- Passenger details filled?
- Contact info provided?
↓
Sends: POST /api/bookings
{
  scheduleId: 5,
  seatNumbers: [12, 13, 14],
  passengerDetails: [
    {name: "John", phone: "9841234567"},
    {name: "Jane", phone: "9841234568"},
    {name: "Jim", phone: "9841234569"}
  ],
  contactName: "John Doe",
  contactEmail: "john@example.com",
  contactPhone: "9841234567"
}
↓
Backend performs transaction (atomic operation):
a) Create booking record
b) Mark selected seats as booked
c) Decrement availableSeats count
↓
Returns: Booking confirmation with booking ID
↓
Frontend shows: "Booking successful!"
```

### **4. Admin Panel - Manage Buses**
```
Admin logs in with admin account
↓
Goes to Admin Dashboard
↓
Clicks "Manage Buses"
↓
Can view all buses in database
↓
Can add new bus:
- Bus name, operator, type
- Number of seats
- Amenities (WiFi, AC, etc.)
- Image upload
↓
Can edit bus details
↓
Can delete buses (soft delete for data integrity)
```

### **5. Admin Panel - Manage Routes**
```
Admin creates/edits routes
↓
For each route:
- From city
- To city
- Distance
- Duration
- Base price
↓
Then creates bus schedules:
- Select bus
- Select route
- Set departure/arrival time
- Set boarding/dropping points
- Set ticket price
- Set date
↓
System automatically creates seat records for all seats in the bus
```

---

## 📡 IMPORTANT API ENDPOINTS (URLs)

### **Authentication**
```
POST /api/auth/register          - Create new account
POST /api/auth/login             - Login with email/password
GET /api/auth/me                 - Get logged-in user info
PUT /api/auth/update-profile     - Update profile (requires login)
PUT /api/auth/change-password    - Change password (requires login)
```

### **Buses & Search**
```
GET /api/buses                   - Search buses (query: from, to, date, busType, sortBy)
GET /api/buses/:id               - Get single bus schedule details
GET /api/routes                  - Get all available routes
GET /api/routes/:id              - Get single route
GET /api/routes/popular/list     - Get popular routes
```

### **Seats**
```
GET /api/seats/:scheduleId       - Get all seats for a schedule
POST /api/seats/check            - Check if specific seats are available
```

### **Bookings (Requires Login)**
```
POST /api/bookings               - Create new booking
GET /api/bookings/my-bookings    - Get user's bookings
GET /api/bookings/:id            - Get single booking details
PATCH /api/bookings/:id/cancel   - Cancel a booking
```

### **Packages**
```
GET /api/packages                - Get all packages
GET /api/packages/:id            - Get single package details
```

### **Contact**
```
POST /api/contact                - Submit contact form
```

### **File Upload**
```
POST /api/upload/single          - Upload single image
POST /api/upload/multiple        - Upload multiple images
```

### **Admin (Requires Admin Login)**
```
GET /api/admin/buses             - Get all buses (admin)
POST /api/admin/buses            - Create bus (admin)
PUT /api/admin/buses/:id         - Update bus (admin)
DELETE /api/admin/buses/:id      - Delete bus (admin)

GET /api/admin/routes            - Get all routes (admin)
POST /api/admin/routes           - Create route (admin)
PUT /api/admin/routes/:id        - Update route (admin)
DELETE /api/admin/routes/:id     - Delete route (admin)

GET /api/admin/bookings          - View all bookings (admin)
PUT /api/admin/bookings/:id      - Update booking status (admin)

GET /api/users                   - Get all users (admin)
```

---

## 🔒 SECURITY FEATURES

### **Password Security**
- Passwords encrypted with bcryptjs (10 salt rounds)
- Passwords never stored in plain text
- Even administrators can't see actual passwords

### **Authentication**
- JWT tokens expire after 7 days
- Tokens verified on every protected request
- Invalid tokens rejected immediately

### **Input Validation**
- All inputs validated before processing
- Email format verified
- Phone numbers validated
- Required fields checked

### **CORS Protection**
- Only allows requests from frontend URL
- Prevents malicious cross-origin requests

### **File Upload Validation**
- File size limits enforced (5MB max)
- Only specific file types allowed

### **Admin Authorization**
- Admin endpoints check user role
- Non-admins cannot access admin features

---

## 🚀 HOW TO RUN THE PROJECT

### **Backend Setup**
```bash
cd backend
npm install                    # Download dependencies
cp .env.example .env          # Create .env file
# Edit .env with your database credentials
npm run prisma:generate       # Generate database client
npm run prisma:migrate        # Create database tables
npm run prisma:seed           # Add test data
npm run dev                   # Start server on port 5000
```

### **Frontend Setup**
```bash
cd travelport
npm install                   # Download dependencies
npm start                     # Start on port 3000
```

### **Access the Application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api
- Admin API: http://localhost:5000/api/admin

### **Test Accounts**
```
Admin Account:
Email: admin@travelport.com
Password: admin123

Regular User:
Email: user@travelport.com
Password: user123
```

---

## 🔧 IMPORTANT ENVIRONMENT VARIABLES (.env)

```env
# Backend Port
PORT=5000
NODE_ENV=development

# Database Connection
DATABASE_URL="mysql://username:password@localhost:3306/travelport_db"

# JWT Secret (keep this safe!)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# File Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

---

## 📊 COMPLETE USER FLOW WALKTHROUGH

### **Visitor User Journey**

```
1. LANDING PAGE (Home.jsx)
   └─ Sees homepage with search box
   
2. SEARCH BUSES
   └─ Fills: From city, To city, Date, Passenger count
   └─ Clicks "Search"
   └─ Redirected to BusSearch page
   
3. BUS SEARCH PAGE (BusSearch.jsx)
   └─ Displays list of buses matching criteria
   └─ Each bus shows:
      ├─ Bus name & operator
      ├─ Departure & arrival time
      ├─ Duration
      ├─ Price
      ├─ Rating
      └─ "Select Seats" button
   
4. SIGNUP/LOGIN (if not logged in)
   └─ Clicking "Select Seats" requires login
   └─ Redirected to Login page
   └─ User can login or signup
   
5. SEAT SELECTION (SeatSelection.jsx)
   └─ Interactive seat map displayed
   └─ All available seats shown (clickable)
   └─ Booked seats disabled (grayed out)
   └─ Ladies seats marked
   └─ User selects seats
   └─ Price updates automatically
   └─ Click "Continue"
   
6. BOOKING CONFIRMATION
   └─ Passenger details form
   └─ Contact information form
   └─ Review booking
   └─ Click "Confirm Booking"
   
7. BOOKING SUCCESS
   └─ Shows booking ID
   └─ Confirmation message
   └─ User redirected to profile
   
8. VIEW BOOKING (Profile.jsx)
   └─ User can view "My Bookings"
   └─ Can cancel booking if allowed
   └─ Can modify booking (if policy allows)
```

### **Admin User Journey**

```
1. ADMIN LOGIN (AdminLogin.jsx)
   └─ Enter admin email & password
   
2. ADMIN DASHBOARD (AdminDashboard.jsx)
   └─ Overview of bookings, users, buses
   └─ Sidebar menu with options
   
3. MANAGE BUSES (AdminBuses.jsx)
   └─ Table of all buses
   └─ Edit button → Update bus details
   └─ Delete button → Remove bus
   └─ Add New button → Create new bus
   
4. MANAGE ROUTES (AdminRoutes.jsx)
   └─ View all routes
   └─ Add route (From, To, Distance, Duration, Price)
   
5. MANAGE SCHEDULES
   └─ Create bus schedules
   └─ Assign buses to routes
   └─ Set dates and prices
   
6. VIEW BOOKINGS (AdminBookings.jsx)
   └─ All user bookings
   └─ View passenger details
   └─ Cancel/modify bookings
   
7. MANAGE USERS (AdminUsers.jsx)
   └─ View all registered users
   └─ Delete accounts if needed
   └─ View user booking history
```

---

## 🐛 COMMON TERMS EXPLAINED

### **Frontend**
The part users see and interact with (website/app interface)

### **Backend**
The server code that processes requests and manages databases

### **API (Application Programming Interface)**
A set of rules for communication between frontend and backend

### **Database**
Organized collection of data (like an Excel spreadsheet but more powerful)

### **JWT Token**
A temporary credential that proves you're logged in (like a security badge)

### **CORS**
Security feature that controls which websites can access the API

### **Prisma**
Tool that makes database queries easier (translator between code and database)

### **Middleware**
Code that runs before processing requests (like a security checkpoint)

### **Route (in API context)**
An endpoint URL that handles specific requests

### **HTTP Methods**
- GET: Fetch data (read-only)
- POST: Send data (create new)
- PUT: Replace data (update)
- PATCH: Partially update data
- DELETE: Remove data

### **Status Codes**
- 200: Success
- 201: Created successfully
- 400: Bad request (user error)
- 401: Not authenticated (need to login)
- 403: Forbidden (don't have permission)
- 404: Not found
- 500: Server error

---

## 📱 RESPONSIVE DESIGN

The application uses **Tailwind CSS** for responsive design:
- Works on mobile phones
- Works on tablets
- Works on desktop computers
- Automatically adjusts layout for different screen sizes

---

## 🎓 KEY FILES TO UNDERSTAND FOR DEFENSE

### **Backend Key Files**
1. `server.js` - Start here! Shows all routes and middleware
2. `prisma/schema.prisma` - Understand the database structure
3. `middleware/auth.js` - How authentication works
4. `routes/auth.js` - Registration and login logic
5. `routes/buses.js` - Bus search logic
6. `routes/bookings.js` - Booking creation logic

### **Frontend Key Files**
1. `App.jsx` - Main app routing structure
2. `pages/BusSearch.jsx` - Bus search implementation
3. `pages/SeatSelection.jsx` - Seat selection logic
4. `components/ProtectedRoute.jsx` - Authentication check
5. `utils/api.js` - How frontend talks to backend

---

## 🎯 WHAT TO MENTION IN YOUR DEFENSE

### **Technical Aspects**
1. **Technology Stack**: React + Node.js + MySQL + Prisma
2. **Authentication**: JWT-based token authentication
3. **Database**: 8 tables with relationships (one-to-many, many-to-one)
4. **Security**: Password hashing, input validation, CORS
5. **Features**: Search, filter, booking, seat selection, admin panel

### **Features to Highlight**
1. **Real-time seat availability** - Seats update instantly
2. **Transactional booking** - All-or-nothing booking process
3. **Role-based access** - Different features for users vs admins
4. **File upload** - Image uploads for buses and packages
5. **Input validation** - Data validation on both frontend and backend

### **Project Challenges & Solutions**
1. **Handling simultaneous bookings** - Using transaction to prevent double-booking
2. **Real-time seat updates** - Database queries ensure latest availability
3. **Responsive design** - Tailwind CSS for mobile compatibility
4. **Admin authorization** - Middleware checks role before allowing access

---

## 📝 PRACTICE QUESTIONS FOR DEFENSE

### **Basic Questions**
- What is this project about?
- Who are the users?
- What are the main features?
- What technologies are used?

### **Technical Questions**
- How does authentication work?
- How does seat booking work?
- How do you prevent double-booking?
- How does the admin panel work?
- What is the database schema?

### **Architecture Questions**
- How does the frontend communicate with the backend?
- What is the purpose of JWT tokens?
- Why use Prisma ORM?
- What is the role of middleware?

### **Advanced Questions**
- How would you handle payment processing?
- How would you scale this application?
- How would you add email notifications?
- How would you implement real-time updates?

---

## ✅ CHECKLIST FOR DEFENSE PREPARATION

- [ ] Understand project purpose and features
- [ ] Know technology stack and why each was chosen
- [ ] Understand authentication flow
- [ ] Know database structure and relationships
- [ ] Understand key API endpoints
- [ ] Know booking flow step-by-step
- [ ] Understand admin features
- [ ] Be able to explain the entire user journey
- [ ] Know how to run the project
- [ ] Understand security features implemented
- [ ] Have answers ready for common technical questions
- [ ] Practice explaining complex flows simply

---

## 🎓 ADDITIONAL LEARNING RESOURCES

### **Concepts**
- REST API concepts
- HTTP methods and status codes
- JWT authentication
- Database relationships
- CRUD operations

### **Technologies**
- React fundamentals
- Express.js routing
- Prisma ORM basics
- MySQL database
- JWT tokens

---

**Good luck with your defense!** 

Remember: The goal is to show that you understand WHAT the project does and HOW it works.
You don't need to memorize every line of code, but you should be able to explain:
1. The overall purpose
2. How the main features work
3. How the different parts communicate
4. Why you chose specific technologies
