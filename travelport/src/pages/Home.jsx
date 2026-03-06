import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MapPin, Clock, DollarSign, Star, Bus, Shield, Headphones, ArrowRight, CheckCircle } from "lucide-react";
import pokharaImg from "../assets/pokhara.jpg";
import chitwanImg from "../assets/chitwan.jpg";
import lumbiniImg from "../assets/lumbini.jpg";
import { routesAPI, packagesAPI } from "../utils/api";
import Navbar from "../components/Navbar";

export default function Home() {
  const [popularRoutes, setPopularRoutes] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search State
  const navigate = useNavigate();
  const [searchFrom, setSearchFrom] = useState("");
  const [searchTo, setSearchTo] = useState("");
  const [searchDate, setSearchDate] = useState("");

  const handleSearch = () => {
    if (searchFrom && searchTo && searchDate) {
      navigate('/buses', { state: { from: searchFrom, to: searchTo, date: searchDate } });
    } else {
      // You might want to show a toast here, but for now just navigate or do nothing
      navigate('/buses');
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [routesRes, packagesRes] = await Promise.all([
          routesAPI.getPopular(),
          packagesAPI.getAll()
        ]);

        if (routesRes.success) {
          const formattedRoutes = routesRes.data.slice(0, 3).map((route, index) => ({
            id: route.id,
            title: `${route.from} → ${route.to}`,
            price: `Rs. ${route.basePrice}`,
            duration: route.duration,
            icon: <MapPin className="w-6 h-6" />,
            color: index === 0 ? "from-blue-500 to-cyan-500" : index === 1 ? "from-green-500 to-emerald-500" : "from-blue-500 to-cyan-500"
          }));
          setPopularRoutes(formattedRoutes);
        }

        if (packagesRes.success) {
          const imageMap = {
            'Pokhara': pokharaImg,
            'Chitwan': chitwanImg,
            'Lumbini': lumbiniImg
          };
          const formattedPackages = packagesRes.data.slice(0, 3).map(pkg => ({
            id: pkg.id,
            img: pkg.image ? `http://localhost:5000${pkg.image}` : imageMap[pkg.location] || pokharaImg,
            title: pkg.title,
            description: pkg.description,
            price: `Rs. ${pkg.price.toLocaleString()}`,
            duration: pkg.duration,
            rating: pkg.rating
          }));
          setPackages(formattedPackages);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const features = [
    { icon: <Bus className="w-8 h-8" />, title: "Comfortable Buses", desc: "Modern fleet with AC" },
    { icon: <Shield className="w-8 h-8" />, title: "Safe Travel", desc: "Insured and secure" },
    { icon: <Headphones className="w-8 h-8" />, title: "24/7 Support", desc: "Always here to help" },
  ];

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50">
      {/* HERO SECTION */}
      <section className="relative bg-gradient-to-br from-blue-700 via-blue-600 to-blue-800 text-white py-24 md:py-32 overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-sky-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-6 text-center">
          <div className="animate-fade-in">
            <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
              Explore Nepal<br />
              <span className="bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                With Style & Comfort
              </span>
            </h1>

            <p className="mt-5 text-xl md:text-2xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
              Book buses, discover routes, and enjoy premium travel experiences across the beautiful landscapes of Nepal.
            </p>
          </div>

          {/* Enhanced Search Box */}
          <div className="mt-12 bg-white/10 backdrop-blur-xl border border-white/20 p-6 md:p-8 rounded-3xl max-w-5xl mx-auto shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-600 w-5 h-5" />
                <input
                  value={searchFrom}
                  onChange={(e) => setSearchFrom(e.target.value)}
                  className="w-full pl-10 pr-4 py-4 rounded-xl bg-white text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  placeholder="From"
                />
              </div>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-600 w-5 h-5" />
                <input
                  value={searchTo}
                  onChange={(e) => setSearchTo(e.target.value)}
                  className="w-full pl-10 pr-4 py-4 rounded-xl bg-white text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  placeholder="To"
                />
              </div>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-600 w-5 h-5" />
                <input
                  type="date"
                  value={searchDate}
                  onChange={(e) => setSearchDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-4 rounded-xl bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>
              <button
                onClick={handleSearch}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2"
              >
                Search
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="text-center p-8 rounded-2xl bg-gradient-to-br from-gray-50 to-white border border-gray-100 hover:shadow-xl hover:border-blue-200 transition-all duration-300 transform hover:-translate-y-2"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* POPULAR ROUTES */}
      <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-800 mb-4">
              Popular Routes
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Choose from our most popular travel routes across Nepal
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {popularRoutes.map((route, index) => (
              <Link
                key={index}
                to="/routes"
                className="group relative bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden"
              >
                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${route.color} opacity-10 rounded-full -mr-16 -mt-16`}></div>
                <div className="relative">
                  <div className={`inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br ${route.color} text-white rounded-xl mb-4`}>
                    {route.icon}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-3 group-hover:text-blue-600 transition-colors">
                    {route.title}
                  </h3>
                  <div className="flex items-center gap-6 text-gray-600">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-green-600" />
                      <span className="font-semibold">{route.price}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-blue-600" />
                      <span>{route.duration}</span>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-blue-600 font-semibold group-hover:gap-2 transition-all">
                    View Details
                    <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* TRAVEL PACKAGES */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-800 mb-4">
              Travel Packages
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Discover amazing travel packages for your next adventure
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {packages.map((pkg, index) => (
              <div
                key={index}
                className="group relative bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={pkg.img}
                    alt={pkg.title}
                    className="h-64 w-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold text-sm">{pkg.rating}</span>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">{pkg.title}</h3>
                  <p className="text-gray-600 mb-4">{pkg.description}</p>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1 text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span className="text-sm">{pkg.duration}</span>
                      </div>
                      <div className="flex items-center gap-1 text-green-600 font-bold">
                        <DollarSign className="w-4 h-4" />
                        <span>{pkg.price}</span>
                      </div>
                    </div>
                  </div>
                  <Link
                    to="/packages"
                    className="block w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white text-center py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
                  >
                    View Package
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="py-20 bg-gradient-to-br from-blue-50 via-cyan-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-800 mb-4">
              Why Choose TravelPort?
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Experience the best in travel services
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              "100% Secure Booking",
              "Best Price Guarantee",
              "24/7 Customer Support",
              "Easy Cancellation"
            ].map((item, index) => (
              <div
                key={index}
                className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-4"
              >
                <CheckCircle className="w-8 h-8 text-green-500 flex-shrink-0" />
                <span className="font-semibold text-gray-800">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-xl font-bold mb-4">TravelPort Nepal</h3>
              <p className="text-blue-200 text-sm">
                Your trusted partner for comfortable and safe travel across Nepal.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-blue-200 text-sm">
                <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
                <li><Link to="/routes" className="hover:text-white transition-colors">Routes</Link></li>
                <li><Link to="/packages" className="hover:text-white transition-colors">Packages</Link></li>
                <li><Link to="/buses" className="hover:text-white transition-colors">Find Bus</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-blue-200 text-sm">
                <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms & Conditions</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-blue-200 text-sm">
                <li>Email: info@travelport.com</li>
                <li>Phone: +977 1-1234567</li>
                <li>Kathmandu, Nepal</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-blue-700 pt-8 text-center text-blue-200 text-sm">
            © {new Date().getFullYear()} TravelPort Nepal. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
    </>
  );
}
