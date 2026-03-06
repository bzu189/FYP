import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import { authAPI } from "../utils/api";

import { toast } from 'react-toastify';

export default function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    authAPI.logout();
    setUser(null);
    toast.success("Logged out successfully");
    navigate("/");
  };

  return (
    <nav className="w-full bg-white shadow-md border-b border-gray-200">
      <div className="container mx-auto flex items-center justify-between py-3 px-4">

        {/* LOGO + BRAND */}
        <div className="flex items-center gap-3">
          <img
            src={logo}
            alt="TravelPort Logo"
            className="w-12 h-12 object-contain"
          />

          <div className="leading-tight">
            <h1 className="text-xl font-bold text-blue-800">
              TravelPort Nepal
            </h1>
            <p className="text-xs text-gray-500 -mt-1">
              Home for travellers, Get away for dreamers
            </p>
          </div>
        </div>

        {/* NAV LINKS */}
        <div className="flex items-center gap-6 font-medium text-gray-700">
          <Link className="hover:text-blue-700 transition-colors" to="/">Home</Link>
          <Link className="hover:text-blue-700 transition-colors" to="/routes">Routes</Link>
          <Link className="hover:text-blue-700 transition-colors" to="/packages">Packages</Link>
          <Link className="hover:text-blue-700 transition-colors" to="/about">About</Link>
          <Link className="hover:text-blue-700 transition-colors" to="/contact">Contact</Link>
          <Link className="hover:text-blue-700 transition-colors" to="/buses">Find Bus</Link>
          {user ? (
            <>
              <Link to="/profile" className="flex items-center gap-2 hover:text-blue-700 transition-colors">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span>{user.name}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-4 py-2 rounded-xl font-semibold shadow-md hover:shadow-lg transition-all"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="hover:text-blue-700 transition-colors" to="/login">Login</Link>
              <Link
                to="/signup"
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-2 rounded-xl font-semibold shadow-md hover:shadow-lg transition-all"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

      </div>
    </nav>
  );
}
