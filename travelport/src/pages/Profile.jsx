
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock, Calendar, Bus, MapPin, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { validatePassword } from '../utils/validation';

const Profile = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('profile'); // profile, bookings, security

    // Password Change State
    const [passwords, setPasswords] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    useEffect(() => {
        fetchProfileData();
    }, []);

    const fetchProfileData = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            const headers = {
                'Authorization': `Bearer ${token}`
            };

            // Fetch User
            const userRes = await fetch('http://localhost:5000/api/auth/me', { headers });
            const userData = await userRes.json();

            if (userData.success) {
                setUser(userData.data);
            } else {
                toast.error('Failed to load profile');
            }

            // Fetch Bookings
            const bookingRes = await fetch('http://localhost:5000/api/bookings/my-bookings', { headers });
            const bookingData = await bookingRes.json();

            if (bookingData.success) {
                setBookings(bookingData.data);
            }

            setLoading(false);
        } catch (error) {
            console.error(error);
            toast.error('Error fetching data');
            setLoading(false);
        }
    };

    const handleCancelBooking = async (bookingId) => {
        if (!window.confirm("Are you sure you want to cancel this booking? This action cannot be undone.")) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/bookings/${bookingId}/cancel`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await res.json();
            if (data.success) {
                toast.success('Booking cancelled successfully');
                fetchProfileData(); // Refresh list
            } else {
                toast.error(data.message || 'Failed to cancel booking');
            }
        } catch (error) {
            console.error('Cancellation error:', error);
            toast.error('An error occurred while cancelling');
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (passwords.newPassword !== passwords.confirmPassword) {
            toast.error("New passwords don't match");
            return;
        }

        const { isValid, message } = validatePassword(passwords.newPassword);
        if (!isValid) {
            toast.error(message);
            return;
        }

        try {
            const res = await fetch('http://localhost:5000/api/auth/change-password', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    currentPassword: passwords.currentPassword,
                    newPassword: passwords.newPassword
                })
            });

            const data = await res.json();
            if (data.success) {
                toast.success(data.message);
                setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error('Failed to update password');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                    {/* Header */}
                    <div className="bg-blue-600 px-6 py-8">
                        <div className="flex items-center space-x-4">
                            <div className="bg-white p-3 rounded-full">
                                <User className="w-8 h-8 text-blue-600" />
                            </div>
                            <div className="text-white">
                                <h1 className="text-2xl font-bold">{user?.name}</h1>
                                <p className="opacity-90">{user?.email}</p>
                            </div>
                        </div>
                    </div>

                    {/* Navigation */}
                    <div className="flex border-b">
                        <button
                            onClick={() => setActiveTab('profile')}
                            className={`flex-1 py-4 text-center font-medium ${activeTab === 'profile' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-blue-500'
                                }`}
                        >
                            Profile Details
                        </button>
                        <button
                            onClick={() => setActiveTab('bookings')}
                            className={`flex-1 py-4 text-center font-medium ${activeTab === 'bookings' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-blue-500'
                                }`}
                        >
                            My Bookings
                        </button>
                        <button
                            onClick={() => setActiveTab('security')}
                            className={`flex-1 py-4 text-center font-medium ${activeTab === 'security' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-blue-500'
                                }`}
                        >
                            Security
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                        {activeTab === 'profile' && (
                            <div className="space-y-6">
                                <h2 className="text-xl font-semibold mb-4">Personal Information</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                                        <User className="text-gray-400" />
                                        <div>
                                            <p className="text-sm text-gray-500">Full Name</p>
                                            <p className="font-medium">{user?.name}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                                        <Mail className="text-gray-400" />
                                        <div>
                                            <p className="text-sm text-gray-500">Email Address</p>
                                            <p className="font-medium">{user?.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                                        <Phone className="text-gray-400" />
                                        <div>
                                            <p className="text-sm text-gray-500">Phone Number</p>
                                            <p className="font-medium">{user?.phone || 'Not details'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                                        <Calendar className="text-gray-400" />
                                        <div>
                                            <p className="text-sm text-gray-500">Member Since</p>
                                            <p className="font-medium">{new Date(user?.createdAt).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'bookings' && (
                            <div className="space-y-4">
                                <h2 className="text-xl font-semibold mb-4">Booking History</h2>
                                {bookings.length === 0 ? (
                                    <div className="text-center py-8 text-gray-500">
                                        No bookings found.
                                    </div>
                                ) : (
                                    bookings.map((booking) => (
                                        <div key={booking.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                                            <div className="flex flex-col md:flex-row justify-between md:items-center mb-4">
                                                <div>
                                                    <p className="text-sm text-gray-500">Booking ID: #{booking.id}</p>
                                                    <p className="text-lg font-bold text-blue-600">
                                                        {booking.schedule.route.from} → {booking.schedule.route.to}
                                                    </p>
                                                    <p className="text-sm text-gray-600">
                                                        {new Date(booking.schedule.date).toLocaleDateString()} at {booking.schedule.departureTime}
                                                    </p>
                                                </div>
                                                <div className="mt-2 md:mt-0 text-right">
                                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                                        booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                                            'bg-yellow-100 text-yellow-800'
                                                        }`}>
                                                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                                                    </span>
                                                    <p className="font-bold mt-1">Rs. {booking.totalPrice}</p>
                                                </div>
                                            </div>
                                            <div className="border-t pt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                                <div className="flex items-center space-x-2">
                                                    <Bus className="w-4 h-4 text-gray-400" />
                                                    <span>{booking.schedule.bus.busName} ({booking.schedule.bus.busType})</span>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <MapPin className="w-4 h-4 text-gray-400" />
                                                    <span>Seats: {booking.seatNumbers.join(', ')}</span>
                                                </div>
                                            </div>

                                            {booking.status !== 'cancelled' && (
                                                <div className="mt-4 flex justify-end">
                                                    <button
                                                        onClick={() => handleCancelBooking(booking.id)}
                                                        className="px-4 py-2 border border-red-500 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-sm font-semibold"
                                                    >
                                                        Cancel Booking
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        {activeTab === 'security' && (
                            <form onSubmit={handlePasswordChange} className="max-w-md mx-auto space-y-4">
                                <h2 className="text-xl font-semibold mb-4">Change Password</h2>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Current Password</label>
                                    <div className="mt-1 relative rounded-md shadow-sm">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Lock className="text-gray-400 w-5 h-5" />
                                        </div>
                                        <input
                                            type="password"
                                            required
                                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                            value={passwords.currentPassword}
                                            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">New Password</label>
                                    <div className="mt-1 relative rounded-md shadow-sm">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Lock className="text-gray-400 w-5 h-5" />
                                        </div>
                                        <input
                                            type="password"
                                            required
                                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                            value={passwords.newPassword}
                                            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Confirm New Password</label>
                                    <div className="mt-1 relative rounded-md shadow-sm">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Lock className="text-gray-400 w-5 h-5" />
                                        </div>
                                        <input
                                            type="password"
                                            required
                                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                            value={passwords.confirmPassword}
                                            onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                >
                                    Update Password
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
