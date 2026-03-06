import { useState, useEffect } from "react";
import { Search, MapPin, Calendar, User, Bus } from "lucide-react";
import { toast } from "react-toastify";

export default function AdminBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterStatus, setFilterStatus] = useState("all");

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/bookings/admin/all', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setBookings(data.data);
            }
        } catch (error) {
            toast.error("Failed to load bookings");
        } finally {
            setLoading(false);
        }
    };

    const handleCancelBooking = async (id) => {
        if (!window.confirm("Are you sure you want to cancel this user's booking? This will free up the seats.")) return;

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/bookings/${id}/admin-cancel`, {
                method: 'PATCH',
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                toast.success("Booking cancelled");
                fetchBookings();
            } else {
                toast.error(data.message || "Cancellation failed");
            }
        } catch (error) {
            toast.error("Process failed");
        }
    };

    const filteredBookings = bookings.filter(booking => {
        const matchesSearch =
            booking.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            booking.contactEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
            booking.id.toString().includes(searchTerm);
        const matchesStatus = filterStatus === 'all' || booking.status === filterStatus;

        return matchesSearch && matchesStatus;
    });

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search by User Name, Email or Booking ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
                    />
                </div>
                <div className="flex gap-2">
                    <button onClick={() => setFilterStatus('all')} className={`px-4 py-2 rounded-lg text-sm font-medium ${filterStatus === 'all' ? 'bg-blue-600 text-white' : 'bg-white border text-gray-700'}`}>All</button>
                    <button onClick={() => setFilterStatus('confirmed')} className={`px-4 py-2 rounded-lg text-sm font-medium ${filterStatus === 'confirmed' ? 'bg-green-600 text-white' : 'bg-white border text-gray-700'}`}>Confirmed</button>
                    <button onClick={() => setFilterStatus('cancelled')} className={`px-4 py-2 rounded-lg text-sm font-medium ${filterStatus === 'cancelled' ? 'bg-red-600 text-white' : 'bg-white border text-gray-700'}`}>Cancelled</button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4 font-semibold text-gray-700">Booking Info</th>
                                <th className="px-6 py-4 font-semibold text-gray-700">User Details</th>
                                <th className="px-6 py-4 font-semibold text-gray-700">Journey Details</th>
                                <th className="px-6 py-4 font-semibold text-gray-700">Amount</th>
                                <th className="px-6 py-4 font-semibold text-gray-700">Status</th>
                                <th className="px-6 py-4 font-semibold text-gray-700 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredBookings.map((booking) => (
                                <tr key={booking.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-gray-900">#{booking.id}</div>
                                        <div className="text-xs text-gray-500">{new Date(booking.createdAt).toLocaleString()}</div>
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        <div className="flex items-center gap-2 mb-1">
                                            <User className="w-3 h-3 text-gray-400" />
                                            <span className="font-medium text-gray-900">{booking.contactName || booking.user.name}</span>
                                        </div>
                                        <div className="text-gray-500 pl-5">{booking.contactEmail || booking.user.email}</div>
                                        <div className="text-gray-500 pl-5">{booking.contactPhone || booking.user.phone}</div>
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        <div className="flex items-center gap-2 mb-1">
                                            <Bus className="w-3 h-3 text-gray-400" />
                                            <span className="text-gray-800">{booking.schedule.bus.busName}</span>
                                        </div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <MapPin className="w-3 h-3 text-gray-400" />
                                            <span className="text-gray-600">{booking.schedule.route.from} → {booking.schedule.route.to}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-3 h-3 text-gray-400" />
                                            <span className="text-gray-600">{new Date(booking.schedule.date).toLocaleDateString()}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 font-medium text-gray-900">Rs. {booking.totalPrice}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                                                booking.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                                    'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {booking.status !== 'cancelled' && (
                                            <button onClick={() => handleCancelBooking(booking.id)} className="text-red-600 hover:text-red-800 text-sm font-medium border border-red-200 bg-red-50 px-3 py-1 rounded hover:bg-red-100">
                                                Cancel
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {filteredBookings.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                                        No bookings found.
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
