import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, Bus, Map, Users, CalendarDays, LogOut } from "lucide-react";
import AdminNavbar from "../components/AdminNavbar";

export default function AdminLayout() {
    const location = useLocation();

    const isActive = (path) => location.pathname === path;

    return (
        <>
            <AdminNavbar />
            <div className="flex h-screen bg-gray-100 pt-16"> {/* pt-16 to account for navbar height */}
                {/* Sidebar */}
                <div className="w-64 bg-slate-900 text-white flex flex-col">
                    <div className="p-6 border-b border-slate-800">
                        <h1 className="text-2xl font-bold text-blue-400">TravelPort<span className="text-white text-sm ml-1">Admin</span></h1>
                    </div>

                    <nav className="flex-1 p-4 space-y-2">
                        <Link
                            to="/admin/dashboard"
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive('/admin/dashboard') ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                        >
                            <LayoutDashboard className="w-5 h-5" />
                            Dashboard
                        </Link>
                        <Link
                            to="/admin/buses"
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive('/admin/buses') ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                        >
                            <Bus className="w-5 h-5" />
                            Bus Management
                        </Link>
                        <Link
                            to="/admin/routes"
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive('/admin/routes') ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                        >
                            <Map className="w-5 h-5" />
                            Routes & Schedules
                        </Link>
                        <Link
                            to="/admin/bookings"
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive('/admin/bookings') ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                        >
                            <CalendarDays className="w-5 h-5" />
                            Bookings
                        </Link>
                        <Link
                            to="/admin/users"
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive('/admin/users') ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                        >
                            <Users className="w-5 h-5" />
                            Users
                        </Link>
                    </nav>
                </div>

                {/* Main Content */}
                <div className="flex-1 overflow-auto">
                    <header className="bg-white shadow-sm p-4 flex justify-between items-center">
                        <h2 className="text-xl font-semibold text-gray-800">
                            {location.pathname.split('/').pop().charAt(0).toUpperCase() + location.pathname.split('/').pop().slice(1)}
                        </h2>
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-500">Administrator</span>
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">A</div>
                        </div>
                    </header>
                    <main className="p-6">
                        <Outlet />
                    </main>
                </div>
            </div>
        </>
    );
}
