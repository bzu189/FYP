import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { MapPin, Clock, DollarSign, Star, Bus, Wifi, Droplet, Snowflake, Users, Filter, ArrowRight, CheckCircle, X, Calendar, ArrowLeft } from "lucide-react";
import { busesAPI } from "../utils/api";
import { toast } from 'react-toastify';
import Navbar from "../components/Navbar";

export default function FindBus() {
  const navigate = useNavigate();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [tripType, setTripType] = useState("one-way"); // one-way, round-trip
  const [sortBy, setSortBy] = useState("price");
  const [filterType, setFilterType] = useState("all");
  const [showFilters, setShowFilters] = useState(false);

  const [outboundBuses, setOutboundBuses] = useState([]);
  const [returnBuses, setReturnBuses] = useState([]);
  const [loading, setLoading] = useState(false);

  // Booking Flow State
  const [bookingStep, setBookingStep] = useState(1); // 1 = Search/Outbound, 2 = Return selection
  const [selectedOutboundBus, setSelectedOutboundBus] = useState(null);

  // Initial Fetch - Load all buses
  useEffect(() => {
    const fetchAllBuses = async () => {
      setLoading(true);
      try {
        const res = await busesAPI.search({});
        if (res.success) setOutboundBuses(res.data);
      } catch (err) {
        console.error("Error fetching initial buses:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAllBuses();
  }, []);

  // Handle incoming search from Home page
  const location = useLocation();

  useEffect(() => {
    if (location.state) {
      const { from: searchFrom, to: searchTo, date: searchDate } = location.state;
      setFrom(searchFrom || "");
      setTo(searchTo || "");
      setDate(searchDate || "");

      // Auto-trigger search if we have data
      if (searchFrom && searchTo && searchDate) {
        executeSearch({ from: searchFrom, to: searchTo, date: searchDate, tripType: "one-way", sortBy });
      }
    }
  }, [location.state]);

  const executeSearch = async (params) => {
    setLoading(true);
    setBookingStep(1);
    setSelectedOutboundBus(null);
    setOutboundBuses([]);
    setReturnBuses([]);

    try {
      const apiParams = {
        from: params.from,
        to: params.to,
        date: params.date,
        sortBy: params.sortBy,
        busType: filterType !== "all" ? filterType : undefined,
        ...(params.tripType === "round-trip" && { returnDate: returnDate }) // Use state returnDate if round-trip
      };

      const res = await busesAPI.search(apiParams);

      if (res.success) {
        if (params.tripType === "round-trip") {
          setOutboundBuses(res.data.outbound || []);
          setReturnBuses(res.data.return || []);
        } else {
          // One way - Defensive coding
          if (Array.isArray(res.data)) {
            setOutboundBuses(res.data);
          } else if (res.data && res.data.outbound) {
            // In case backend sends { outbound: [], return: [] } even for one-way or client treated it as such
            setOutboundBuses(res.data.outbound);
          } else {
            console.warn("Unexpected one-way response format:", res.data);
            setOutboundBuses([]);
          }
        }
      } else {
        toast.error(res.message || "Failed to fetch buses");
      }
    } catch (error) {
      console.error("Error fetching buses:", error);
      toast.error("Failed to fetch buses");
    } finally {
      setLoading(false);
    }
  }

  const handleSearch = () => {
    if (!from || !to || !date) {
      toast.error("Please fill in all fields");
      return;
    }
    if (tripType === "round-trip" && !returnDate) {
      toast.error("Please select a return date");
      return;
    }

    executeSearch({ from, to, date, tripType, sortBy });
  };

  const handleBusSelect = (bus) => {
    if (tripType === "one-way") {
      navigate("/seats", { state: { bus, scheduleId: bus.id, tripType: "one-way" } });
    } else {
      if (bookingStep === 1) {
        // Selected Outbound, go to Return
        setSelectedOutboundBus(bus);
        setBookingStep(2);
        window.scrollTo(0, 0);
        toast.info("Now select your return bus");
      } else {
        // Selected Return, go to Seats
        navigate("/seats", {
          state: {
            outboundBus: selectedOutboundBus,
            returnBus: bus,
            tripType: "round-trip"
          }
        });
      }
    }
  };

  const getAmenityIcon = (amenity) => {
    if (amenity === "AC" || amenity.includes("AC")) return <Snowflake className="w-4 h-4" />;
    if (amenity === "WiFi") return <Wifi className="w-4 h-4" />;
    if (amenity === "Water") return <Droplet className="w-4 h-4" />;
    return <CheckCircle className="w-4 h-4" />;
  };

  const currentBuses = bookingStep === 1 ? outboundBuses : returnBuses;

  return (
    <>
      <Navbar />
      <div className="bg-gradient-to-b from-blue-50 to-gray-50 min-h-screen pb-20">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-700 via-blue-600 to-blue-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-6">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-3">Find Your Perfect Bus</h1>
          <p className="text-xl text-blue-100">Search and book buses across Nepal with ease</p>
        </div>
      </section>

      {/* Search Section */}
      <div className="max-w-7xl mx-auto px-6 -mt-8 relative z-10">
        <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 border border-gray-100">

          {/* Trip Type Toggle */}
          <div className="flex gap-6 mb-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="tripType"
                value="one-way"
                checked={tripType === "one-way"}
                onChange={() => setTripType("one-way")}
                className="w-5 h-5 text-blue-600 focus:ring-blue-500 border-gray-300"
              />
              <span className="font-semibold text-gray-700">One Way</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="tripType"
                value="round-trip"
                checked={tripType === "round-trip"}
                onChange={() => setTripType("round-trip")}
                className="w-5 h-5 text-blue-600 focus:ring-blue-500 border-gray-300"
              />
              <span className="font-semibold text-gray-700">Round Trip</span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-600 w-5 h-5" />
              <input
                type="text"
                placeholder="From"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="w-full pl-10 pr-4 py-4 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-all"
              />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-600 w-5 h-5" />
              <input
                type="text"
                placeholder="To"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full pl-10 pr-4 py-4 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-all"
              />
            </div>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-600 w-5 h-5" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full pl-10 pr-4 py-4 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-all"
              />
            </div>
            {tripType === "round-trip" && (
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-green-600 w-5 h-5" />
                <input
                  type="date"
                  placeholder="Return Date"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-4 rounded-xl border-2 border-green-200 focus:border-green-500 focus:outline-none transition-all"
                />
              </div>
            )}
            <button
              onClick={handleSearch}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 md:col-span-1"
            >
              {loading ? "Searching..." : "Search"}
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Booking Progress Indicator for Round Trip */}
      {tripType === "round-trip" && outboundBuses.length > 0 && (
        <div className="max-w-7xl mx-auto px-6 mt-8">
          <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-4 flex items-center justify-between">
            <div className={`flex items-center gap-3 ${bookingStep === 1 ? 'text-blue-600 font-bold' : 'text-green-600 font-medium'}`}>
              <span className="bg-blue-100 px-3 py-1 rounded-full text-sm">1</span>
              Select Outbound Look
            </div>
            <ArrowRight className="text-gray-300" />
            <div className={`flex items-center gap-3 ${bookingStep === 2 ? 'text-blue-600 font-bold' : 'text-gray-400 font-medium'}`}>
              <span className={`px-3 py-1 rounded-full text-sm ${bookingStep === 2 ? 'bg-blue-100' : 'bg-gray-100'}`}>2</span>
              Select Return Bus
            </div>
          </div>
        </div>
      )}

      {/* Back Button if in Step 2 */}
      {bookingStep === 2 && (
        <div className="max-w-7xl mx-auto px-6 mt-4">
          <button
            onClick={() => setBookingStep(1)}
            className="flex items-center gap-2 text-blue-600 font-semibold hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Outbound Buses
          </button>
        </div>
      )}

      {/* Results Section */}
      <div className="max-w-7xl mx-auto px-6 mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">
            {loading ? "Searching..." :
              bookingStep === 1 ? `Outbound Buses (${currentBuses.length})` : `Return Buses (${currentBuses.length})`
            }
          </h2>
        </div>

        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading buses...</p>
          </div>
        )}

        {!loading && currentBuses.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl">
            <p className="text-gray-600 text-lg">No buses found. Try adjusting your search criteria.</p>
          </div>
        )}

        <div className="space-y-6">
          {currentBuses.map((bus) => (
            <div
              key={bus.id}
              className={`bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border ${selectedOutboundBus?.id === bus.id ? 'border-2 border-green-500' : 'border-gray-100'}`}
            >
              <div className="p-6 md:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Bus Image & Basic Info */}
                  <div className="lg:col-span-3">
                    <div className="bg-gradient-to-br from-blue-100 to-blue-50 rounded-xl p-4 h-full flex items-center justify-center">
                      <Bus className="w-20 h-20 text-blue-600" />
                    </div>
                    <div className="mt-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                        <span className="font-bold text-gray-800">{bus.rating || 0}</span>
                        <span className="text-gray-500 text-sm">({bus.reviews || 0} reviews)</span>
                      </div>
                      <p className="text-sm text-gray-600">{bus.operator}</p>
                    </div>
                  </div>

                  {/* Route & Timing Details */}
                  <div className="lg:col-span-6">
                    <div className="flex items-center gap-3 mb-4">
                      <h3 className="text-2xl font-bold text-gray-800">{bus.busName}</h3>
                      <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">
                        {bus.busType}
                      </span>
                    </div>

                    <div className="space-y-4">
                      {/* Route */}
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-3 h-3 rounded-full bg-green-500"></div>
                            <span className="font-semibold text-gray-800">{bus.from}</span>
                          </div>
                          <p className="text-sm text-gray-600 ml-5">{bus.boardingPoint}</p>
                        </div>
                        <div className="flex flex-col items-center">
                          <div className="w-12 h-0.5 bg-blue-300"></div>
                          <Clock className="w-4 h-4 text-blue-600 my-1" />
                          <span className="text-xs text-gray-600">{bus.duration}</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-3 h-3 rounded-full bg-red-500"></div>
                            <span className="font-semibold text-gray-800">{bus.to}</span>
                          </div>
                          <p className="text-sm text-gray-600 ml-5">{bus.droppingPoint}</p>
                        </div>
                      </div>

                      {/* Timing */}
                      <div className="flex items-center gap-6 text-gray-700">
                        <div className="flex items-center gap-2">
                          <Clock className="w-5 h-5 text-blue-600" />
                          <div>
                            <p className="font-semibold">Departure: {bus.departure}</p>
                            <p className="text-sm text-gray-500">Arrival: {bus.arrival}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-5 h-5 text-blue-600" />
                          <span className="text-sm">{bus.distance}</span>
                        </div>
                      </div>

                      {/* Amenities */}
                      <div className="flex flex-wrap gap-2">
                        {(bus.amenities || []).map((amenity, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-1 bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-sm font-medium"
                          >
                            {getAmenityIcon(amenity)}
                            <span>{amenity}</span>
                          </div>
                        ))}
                      </div>

                      {/* Seats Available */}
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600">
                            <span className="font-semibold text-green-600">{bus.seats}</span> seats available
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Price & Booking */}
                  <div className="lg:col-span-3 border-l-0 lg:border-l-2 border-gray-200 pl-0 lg:pl-6">
                    <div className="flex flex-col h-full justify-between">
                      <div>
                        <div className="mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-3xl font-extrabold text-gray-800">Rs. {bus.price}</span>
                          </div>
                          <p className="text-sm text-gray-500">per person</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleBusSelect(bus)}
                        className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2"
                      >
                        {bookingStep === 1 && tripType === "round-trip" ? "Select & Continue" : "Select Seats"}
                        <ArrowRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      </div>
    </>
  );
}
