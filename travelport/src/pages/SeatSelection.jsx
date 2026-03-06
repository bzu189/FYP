import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Users, Clock, MapPin, DollarSign, X, CheckCircle, Mail, Phone, User } from "lucide-react";
import { seatsAPI, bookingsAPI } from "../utils/api";
import { toast } from 'react-toastify';

export default function SeatSelection() {
  const location = useLocation();
  const navigate = useNavigate();

  // Trip Info
  const tripType = location.state?.tripType || "one-way";
  const outboundBus = location.state?.outboundBus || (tripType === 'one-way' ? location.state?.bus : null);
  const returnBus = location.state?.returnBus || null;

  // Current View State
  const [currentLeg, setCurrentLeg] = useState("outbound"); // outbound, return
  const [currentBus, setCurrentBus] = useState(outboundBus);
  const [scheduleId, setScheduleId] = useState(outboundBus?.id);

  // Seat Data
  const [bookedSeats, setBookedSeats] = useState([]);
  const [unavailableSeats, setUnavailableSeats] = useState([]); // Damaged/Blocked
  const [totalSeats, setTotalSeats] = useState(45);
  const [loading, setLoading] = useState(false);

  // Selection State
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [passengerDetails, setPassengerDetails] = useState({});
  const [contactDetails, setContactDetails] = useState({ name: '', email: '', phone: '' });

  // Stored Outbound Selection (for Round Trip)
  const [outboundSelection, setOutboundSelection] = useState(null);

  useEffect(() => {
    if (!currentBus) {
      navigate('/buses');
    }
    setTotalSeats(currentBus?.totalSeats || 45);
    setScheduleId(currentBus?.id);
  }, [currentBus, navigate]);

  // Fetch seat availability
  useEffect(() => {
    const fetchSeats = async () => {
      if (!scheduleId) return;
      try {
        setLoading(true);
        const response = await seatsAPI.getBySchedule(scheduleId);
        if (response.success) {
          setBookedSeats(response.data.bookedSeats || []);
          setUnavailableSeats(response.data.unavailableSeats || []);
          setTotalSeats(response.data.totalSeats || currentBus.totalSeats);
        }
      } catch (error) {
        console.error("Error fetching seats:", error);
        toast.error("Failed to load seats");
      } finally {
        setLoading(false);
      }
    };

    fetchSeats();
  }, [scheduleId, currentBus]);

  // Generate seat layout
  const isSleeper = currentBus?.busType?.includes("Sleeper");
  const seatsPerRow = isSleeper ? 2 : 3;
  const totalRows = Math.ceil(totalSeats / (seatsPerRow * 2));

  const generateSeats = () => {
    const seats = [];
    let seatNumber = 1;
    for (let row = 1; row <= totalRows; row++) {
      const leftSeats = [];
      const rightSeats = [];

      for (let i = 0; i < seatsPerRow; i++) {
        if (seatNumber <= totalSeats) leftSeats.push(seatNumber++);
        if (seatNumber <= totalSeats) rightSeats.push(seatNumber++);
      }
      seats.push({ row, left: leftSeats, right: rightSeats });
    }
    return seats;
  };
  const seats = generateSeats();

  const isSeatBooked = (seatNum) => bookedSeats.includes(seatNum);
  const isSeatUnavailable = (seatNum) => unavailableSeats.some(s => s.seatNumber === seatNum);
  const isSeatSelected = (seatNum) => selectedSeats.includes(seatNum);

  const toggleSeat = (seatNum) => {
    if (isSeatBooked(seatNum) || isSeatUnavailable(seatNum)) return;

    if (isSeatSelected(seatNum)) {
      setSelectedSeats(selectedSeats.filter(s => s !== seatNum));
      const updated = { ...passengerDetails };
      delete updated[seatNum];
      setPassengerDetails(updated);
    } else {
      setSelectedSeats([...selectedSeats, seatNum].sort((a, b) => a - b));
      setPassengerDetails({
        ...passengerDetails,
        [seatNum]: { name: "", age: "", gender: "" }
      });
    }
  };

  const updatePassengerDetail = (seatNum, field, value) => {
    setPassengerDetails({
      ...passengerDetails,
      [seatNum]: {
        ...passengerDetails[seatNum],
        [field]: value
      }
    });
  };

  const validateSelection = () => {
    if (selectedSeats.length === 0) {
      toast.warning("Please select at least one seat");
      return false;
    }
    const allDetailsFilled = selectedSeats.every(seatNum => {
      const details = passengerDetails[seatNum];
      return details && details.name && details.age && details.gender;
    });
    if (!allDetailsFilled) {
      toast.warning("Please fill in all passenger details");
      return false;
    }

    // Validate Contact Details (Only for final step)
    if (!(tripType === 'round-trip' && currentLeg === 'outbound')) {
      const { name, email, phone } = contactDetails;

      if (!name || !email || !phone) {
        toast.warning("Please fill in all contact details");
        return false;
      }

      // Email Validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        toast.warning("Please enter a valid email address");
        return false;
      }

      // Phone Validation (10 digits)
      const phoneRegex = /^\d{10}$/;
      if (!phoneRegex.test(phone)) {
        toast.warning("Please enter a valid 10-digit phone number");
        return false;
      }
    }
    return true;
  };

  const handleProceed = async () => {
    if (!validateSelection()) return;

    // Check Login
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error("Please login to continue");
      navigate("/login", { state: { from: location } });
      return;
    }

    // Handle Round Trip Flow
    if (tripType === 'round-trip' && currentLeg === 'outbound') {
      // Save Outbound and Move to Return
      setOutboundSelection({
        scheduleId,
        selectedSeats,
        passengerDetails
      });

      // Switch to Return
      setCurrentLeg('return');
      setCurrentBus(returnBus);
      setSelectedSeats([]);
      setPassengerDetails({});
      window.scrollTo(0, 0);
      toast.info("Now select seats for return journey");
      return;
    }

    // Final Booking Execution
    try {
      setLoading(true);

      // Create Outbound Booking (or Single Booking)
      const currentSelectionData = {
        scheduleId,
        seatNumbers: selectedSeats,
        passengerDetails: selectedSeats.map(num => passengerDetails[num]),
        contactName: contactDetails.name,
        contactEmail: contactDetails.email,
        contactPhone: contactDetails.phone
      };

      // Array of bookings to create
      const bookingsToCreate = [];

      if (tripType === 'round-trip') {
        // Add Outbound (stored)
        bookingsToCreate.push({
          scheduleId: outboundSelection.scheduleId,
          seatNumbers: outboundSelection.selectedSeats,
          passengerDetails: outboundSelection.selectedSeats.map(num => outboundSelection.passengerDetails[num]),
          contactName: contactDetails.name,
          contactEmail: contactDetails.email,
          contactPhone: contactDetails.phone
        });
        // Add Return (current)
        bookingsToCreate.push(currentSelectionData);
      } else {
        // Single Booking
        bookingsToCreate.push(currentSelectionData);
      }

      let totalPrice = 0;

      // Execute Bookings sequentially
      for (const bookingData of bookingsToCreate) {
        const response = await bookingsAPI.create(bookingData);
        if (response.success) {
          totalPrice += response.data.totalPrice;
        } else {
          throw new Error(response.message || "Booking failed during processing");
        }
      }

      toast.success(`Booking confirmed! Total: Rs. ${totalPrice}`);
      navigate("/profile");

    } catch (error) {
      toast.error(error.message || "Booking failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const totalPrice = (currentBus?.price || 0) * selectedSeats.length;

  return (
    <div className="bg-gradient-to-b from-blue-50 to-gray-50 min-h-screen pb-20">
      {/* Header */}
      <div className={`text-white py-6 ${currentLeg === 'return' ? 'bg-gradient-to-br from-green-700 via-green-600 to-green-800' : 'bg-gradient-to-br from-blue-700 via-blue-600 to-blue-800'}`}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-center">
            <button
              onClick={() => {
                if (currentLeg === 'return') {
                  // Go back to Outbound View
                  setCurrentLeg('outbound');
                  setCurrentBus(outboundBus);
                  // Restore Outbound Selection
                  if (outboundSelection) {
                    setSelectedSeats(outboundSelection.selectedSeats);
                    setPassengerDetails(outboundSelection.passengerDetails);
                  }
                } else {
                  navigate(-1);
                }
              }}
              className="flex items-center gap-2 text-white hover:text-blue-200 mb-4 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-semibold">{currentLeg === 'return' ? 'Back to Outbound' : 'Back to Search'}</span>
            </button>
            <div className="bg-white/20 px-3 py-1 rounded-full text-sm font-bold">
              {tripType === 'round-trip' ? (currentLeg === 'outbound' ? 'Outbound Journey' : 'Return Journey') : 'One Way Trip'}
            </div>
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold mb-2">Select Your Seats</h1>
          <div className="flex flex-wrap items-center gap-4 text-blue-100">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              <span className="font-semibold">{currentBus?.busName}</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>{currentBus?.departure} - {currentBus?.arrival}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Seat Map */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Choose Your Seats</h2>

              {/* Legend */}
              <div className="flex flex-wrap items-center gap-6 mb-6 p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-green-500 rounded border-2 border-green-600"></div>
                  <span className="text-sm font-medium text-gray-700">Available</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-600 rounded border-2 border-blue-700"></div>
                  <span className="text-sm font-medium text-gray-700">Selected</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-yellow-400 rounded border-2 border-yellow-500"></div>
                  <span className="text-sm font-medium text-gray-700">Booked</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gray-400 rounded border-2 border-gray-500"></div>
                  <span className="text-sm font-medium text-gray-700">Unavailable</span>
                </div>
              </div>

              {/* Driver/Steering */}
              <div className="text-center mb-4">
                <div className="inline-block bg-gray-200 px-6 py-2 rounded-lg">
                  <span className="text-sm font-semibold text-gray-600">🚌 Driver</span>
                </div>
              </div>

              {/* Seat Layout */}
              <div className="space-y-4">
                {seats.map((rowData) => (
                  <div key={rowData.row} className="flex items-center justify-between gap-4">
                    {/* Left Side */}
                    <div className="flex gap-2">
                      {rowData.left.map((seatNum) => (
                        <button
                          key={seatNum}
                          onClick={() => toggleSeat(seatNum)}
                          disabled={isSeatBooked(seatNum) || isSeatUnavailable(seatNum)}
                          className={`w-12 h-12 rounded-lg font-semibold text-sm transition-all ${isSeatUnavailable(seatNum)
                            ? "bg-gray-400 border-2 border-gray-500 cursor-not-allowed text-white opacity-50" // Grey for Unavailable/Damaged
                            : isSeatBooked(seatNum)
                              ? "bg-yellow-400 border-2 border-yellow-500 cursor-not-allowed text-white" // Yellow for Booked
                              : isSeatSelected(seatNum)
                                ? "bg-blue-600 border-2 border-blue-700 text-white hover:bg-blue-700"
                                : "bg-green-500 border-2 border-green-600 text-white hover:bg-green-600"
                            }`}
                        >
                          {seatNum}
                        </button>
                      ))}
                    </div>

                    {/* Aisle */}
                    <div className="flex-1 border-t-2 border-dashed border-gray-300"></div>

                    {/* Right Side */}
                    <div className="flex gap-2">
                      {rowData.right.map((seatNum) => (
                        <button
                          key={seatNum}
                          onClick={() => toggleSeat(seatNum)}
                          disabled={isSeatBooked(seatNum) || isSeatUnavailable(seatNum)}
                          className={`w-12 h-12 rounded-lg font-semibold text-sm transition-all ${isSeatUnavailable(seatNum)
                            ? "bg-gray-400 border-2 border-gray-500 cursor-not-allowed text-white opacity-50"
                            : isSeatBooked(seatNum)
                              ? "bg-yellow-400 border-2 border-yellow-500 cursor-not-allowed text-white"
                              : isSeatSelected(seatNum)
                                ? "bg-blue-600 border-2 border-blue-700 text-white hover:bg-blue-700"
                                : "bg-green-500 border-2 border-green-600 text-white hover:bg-green-600"
                            }`}
                        >
                          {seatNum}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Passenger Details Form */}
              {selectedSeats.length > 0 && (
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Passenger Details</h3>
                  <div className="space-y-4">
                    {selectedSeats.map((seatNum) => (
                      <div key={seatNum} className="bg-gray-50 p-4 rounded-xl">
                        <h4 className="font-semibold text-gray-800 mb-3">Seat {seatNum}</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <input
                            type="text"
                            placeholder="Full Name"
                            value={passengerDetails[seatNum]?.name || ""}
                            onChange={(e) => updatePassengerDetail(seatNum, "name", e.target.value)}
                            className="px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:outline-none"
                          />
                          <input
                            type="number"
                            placeholder="Age"
                            min="1"
                            max="120"
                            value={passengerDetails[seatNum]?.age || ""}
                            onChange={(e) => updatePassengerDetail(seatNum, "age", e.target.value)}
                            className="px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:outline-none"
                          />
                          <select
                            value={passengerDetails[seatNum]?.gender || ""}
                            onChange={(e) => updatePassengerDetail(seatNum, "gender", e.target.value)}
                            className="px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:outline-none"
                          >
                            <option value="">Select Gender</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Contact Details Form (Only in Final Step) */}
              {selectedSeats.length > 0 && !(tripType === 'round-trip' && currentLeg === 'outbound') && (
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Contact Information</h3>
                  <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
                    <p className="text-sm text-gray-600 mb-4">Your ticket will be sent to these details.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                          type="text"
                          placeholder="Contact Name"
                          value={contactDetails.name}
                          onChange={(e) => setContactDetails({ ...contactDetails, name: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 rounded-lg border-2 border-white focus:border-blue-500 focus:outline-none bg-white"
                        />
                      </div>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                          type="email"
                          placeholder="Email Address"
                          value={contactDetails.email}
                          onChange={(e) => setContactDetails({ ...contactDetails, email: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 rounded-lg border-2 border-white focus:border-blue-500 focus:outline-none bg-white"
                        />
                      </div>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                          type="tel"
                          placeholder="Phone Number"
                          value={contactDetails.phone}
                          onChange={(e) => setContactDetails({ ...contactDetails, phone: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 rounded-lg border-2 border-white focus:border-blue-500 focus:outline-none bg-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Booking Summary</h3>

              <div className="space-y-4 mb-6">
                <div>
                  <p className="text-sm text-gray-600">Bus</p>
                  <p className="font-semibold text-gray-800">{currentBus?.busName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Route</p>
                  <p className="font-semibold text-gray-800">{currentBus?.route}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Date & Time</p>
                  <p className="font-semibold text-gray-800">{currentBus?.departure} - {currentBus?.arrival}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Selected Seats</p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {selectedSeats.length > 0 ? (
                      selectedSeats.map((seat) => (
                        <span key={seat} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-lg font-semibold">
                          {seat}
                        </span>
                      ))
                    ) : (
                      <span className="text-gray-400">No seats selected</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4 mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">Seats ({selectedSeats.length})</span>
                  <span className="font-semibold text-gray-800">Rs. {currentBus?.price} × {selectedSeats.length}</span>
                </div>
                <div className="flex justify-between items-center text-lg font-bold text-gray-800 pt-2 border-t border-gray-200">
                  <span>Total</span>
                  <span className="text-blue-600">Rs. {totalPrice}</span>
                </div>
              </div>

              <button
                onClick={handleProceed}
                disabled={loading}
                className={`w-full text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 ${loading ? 'bg-gray-400' : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800'}`}
              >
                {loading ? 'Processing...' : (tripType === 'round-trip' && currentLeg === 'outbound' ? 'Proceed to Return Bus' : 'Confirm Booking')}
                <CheckCircle className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

