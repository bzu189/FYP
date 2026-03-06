import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ErrorBoundary from "./components/ErrorBoundary";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import UserRoute from "./components/UserRoute";
import Navbar from "./components/Navbar";
import AdminNavbar from "./components/AdminNavbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import About from "./pages/About";
import Contact from "./pages/Contact";
import RoutesPage from "./pages/Routes";
import Packages from "./pages/Packages";
import BusSearch from "./pages/BusSearch";
import SeatSelection from "./pages/SeatSelection";
import Profile from "./pages/Profile";
import AdminLayout from "./admin/AdminLayout";
import AdminLogin from "./admin/pages/AdminLogin";
import AdminDashboard from "./admin/pages/AdminDashboard";
import AdminBuses from "./admin/pages/AdminBuses";
import AdminRoutes from "./admin/pages/AdminRoutes";
import AdminBookings from "./admin/pages/AdminBookings";
import AdminUsers from "./admin/pages/AdminUsers";
import { Navigate } from "react-router-dom";

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/routes" element={<RoutesPage />} />
          <Route path="/packages" element={<Packages />} />
          
          {/* User Protected Routes */}
          <Route path="/buses" element={
            <UserRoute>
              <BusSearch />
            </UserRoute>
          } />
          <Route path="/seats" element={
            <UserRoute>
              <SeatSelection />
            </UserRoute>
          } />
          <Route path="/profile" element={
            <UserRoute>
              <Profile />
            </UserRoute>
          } />

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="buses" element={<AdminBuses />} />
            <Route path="routes" element={<AdminRoutes />} />
            <Route path="bookings" element={<AdminBookings />} />
            <Route path="users" element={<AdminUsers />} />
          </Route>

          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <ToastContainer position="top-right" autoClose={3000} />
    </ErrorBoundary>
  );
}

export default App;
