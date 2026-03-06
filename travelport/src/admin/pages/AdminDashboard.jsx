import { useState, useEffect } from "react";
import { Users, Bus, Map, CalendarDays, TrendingUp, AlertCircle } from "lucide-react";
import { toast } from "react-toastify";

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        counts: { buses: 0, routes: 0, bookings: 0, cancelled: 0, users: 0 },
        recentBookings: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/admin/stats', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();

            if (data.success) {
                setStats(data.data);
            } else {
                toast.error(data.message || "Failed to load stats");
            }
        } catch (error) {
            console.error("Dashboard error:", error);
            toast.error("Error connecting to server");
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading dashboard...</div>;

    return (
        <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Total Bookings</p>
                            <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.counts.bookings}</h3>
                        </div>
                        <div className="p-2 bg-blue-50 rounded-lg">
                            <CalendarDays className="w-6 h-6 text-blue-600" />
                        </div>
                    </div>
                    <p className="text-sm text-gray-500 mt-4">
                        <span className="text-red-500 font-medium">{stats.counts.cancelled}</span> cancelled
                    </p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Active Buses</p>
                            <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.counts.buses}</h3>
                        </div>
                        <div className="p-2 bg-green-50 rounded-lg">
                            <Bus className="w-6 h-6 text-green-600" />
                        </div>
                    </div>
                    <p className="text-sm text-gray-500 mt-4">
                        Across {stats.counts.routes} routes
                    </p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Total Users</p>
                            <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.counts.users}</h3>
                        </div>
                        <div className="p-2 bg-purple-50 rounded-lg">
                            <Users className="w-6 h-6 text-purple-600" />
                        </div>
                    </div>
                    <p className="text-sm text-green-600 mt-4 flex items-center gap-1">
                        <TrendingUp className="w-4 h-4" /> +12% this month
                    </p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Revenue (Est)</p>
                            <h3 className="text-2xl font-bold text-gray-900 mt-1">Rs. {stats.counts.bookings * 1200}</h3>
                        </div>
                        <div className="p-2 bg-yellow-50 rounded-lg">
                            <Map className="w-6 h-6 text-yellow-600" />
                        </div>
                    </div>
                    <p className="text-sm text-gray-500 mt-4">Based on avg ticket price</p>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-semibold text-gray-800">Recent Bookings</h3>
                    <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">View All</button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-600">
                            <tr>
                                <th className="px-6 py-3 font-medium">User</th>
                                <th className="px-6 py-3 font-medium">Route</th>
                                <th className="px-6 py-3 font-medium">Bus</th>
                                <th className="px-6 py-3 font-medium">Date</th>
                                <th className="px-6 py-3 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {stats.recentBookings.map((booking) => (
                                <tr key={booking.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-gray-900">{booking.user.name}</div>
                                        <div className="text-gray-500 text-xs">{booking.user.email}</div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">
                                        {booking.schedule.route.from} → {booking.schedule.route.to}
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">{booking.schedule.bus.busName}</td>
                                    <td className="px-6 py-4 text-gray-600">
                                        {new Date(booking.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                                                booking.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                                    'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {stats.recentBookings.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                                        No recent bookings found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
