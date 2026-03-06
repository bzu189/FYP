import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { MapPin, Clock, DollarSign, ArrowRight, Star, Bus } from "lucide-react";
import { routesAPI } from "../utils/api";

export default function Routes() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        const response = await routesAPI.getAll();
        if (response.success) {
          setRoutes(response.data);
        }
      } catch (error) {
        console.error("Error fetching routes:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRoutes();
  }, []);


  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-700 via-blue-600 to-blue-800 text-white py-24">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h1 className="text-5xl md:text-6xl font-extrabold mb-6">All Routes</h1>
          <p className="text-xl text-blue-100 max-w-3xl mx-auto">
            Explore all available routes across Nepal. Find the perfect journey for your next adventure.
          </p>
        </div>
      </section>

      {/* Routes Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-3xl font-bold text-gray-800">Available Routes</h2>
            <div className="flex items-center gap-2 text-gray-600">
              <span className="text-sm">Showing {routes.length} routes</span>
            </div>
          </div>

          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-600">Loading routes...</p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6">
            {routes.map((route) => (
              <div
                key={route.id}
                className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden"
              >
                <div className="p-6 md:p-8">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                    {/* Route Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-5 h-5 text-blue-600" />
                          <span className="text-2xl font-bold text-gray-800">{route.from}</span>
                        </div>
                        <ArrowRight className="w-5 h-5 text-gray-400" />
                        <div className="flex items-center gap-2">
                          <MapPin className="w-5 h-5 text-blue-600" />
                          <span className="text-2xl font-bold text-gray-800">{route.to}</span>
                        </div>
                        {route.isPopular && (
                          <span className="ml-2 bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-xs font-bold px-3 py-1 rounded-full">
                            Popular
                          </span>
                        )}
                      </div>
                      
                      <p className="text-gray-600 mb-4">{route.description}</p>

                      <div className="flex flex-wrap items-center gap-6 mb-4">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Clock className="w-5 h-5 text-blue-600" />
                          <span className="font-semibold">{route.duration}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <MapPin className="w-5 h-5 text-green-600" />
                          <span>{route.distance}</span>
                        </div>
                      </div>
                    </div>

                    {/* Price and Action */}
                    <div className="flex flex-col items-center md:items-end gap-4 border-l-0 md:border-l-2 border-gray-200 pl-0 md:pl-8">
                      <div className="text-center md:text-right">
                        <div className="text-3xl font-extrabold text-gray-800 mb-1">
                          Rs. {route.basePrice}
                        </div>
                        <div className="text-sm text-gray-500">per person</div>
                      </div>
                      <Link
                        to="/buses"
                        className="w-full md:w-auto bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2"
                      >
                        Book Now
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-blue-600 to-blue-700 text-white">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-6">Can't Find Your Route?</h2>
          <p className="text-xl text-blue-100 mb-8">
            Contact us and we'll help you find the best travel option for your destination
          </p>
          <Link
            to="/contact"
            className="inline-block bg-white text-blue-600 px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition-all shadow-lg"
          >
            Contact Us
          </Link>
        </div>
      </section>
    </div>
  );
}

