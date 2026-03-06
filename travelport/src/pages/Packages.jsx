import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { MapPin, Clock, DollarSign, Star, Users, CheckCircle, ArrowRight } from "lucide-react";
import pokharaImg from "../assets/pokhara.jpg";
import chitwanImg from "../assets/chitwan.jpg";
import lumbiniImg from "../assets/lumbini.jpg";
import { packagesAPI } from "../utils/api";

export default function Packages() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const response = await packagesAPI.getAll();
        if (response.success) {
          const imageMap = {
            'Pokhara': pokharaImg,
            'Chitwan': chitwanImg,
            'Lumbini': lumbiniImg
          };
          const formattedPackages = response.data.map(pkg => ({
            ...pkg,
            img: pkg.image ? `http://localhost:5000${pkg.image}` : imageMap[pkg.location] || pokharaImg
          }));
          setPackages(formattedPackages);
        }
      } catch (error) {
        console.error("Error fetching packages:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, []);


  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-700 via-blue-600 to-blue-800 text-white py-24">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h1 className="text-5xl md:text-6xl font-extrabold mb-6">Travel Packages</h1>
          <p className="text-xl text-blue-100 max-w-3xl mx-auto">
            Discover amazing travel packages designed to make your journey unforgettable. All-inclusive deals with the best prices.
          </p>
        </div>
      </section>

      {/* Packages Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-600">Loading packages...</p>
            </div>
          )}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2"
              >
                {/* Image */}
                <div className="relative overflow-hidden">
                  <img
                    src={pkg.img}
                    alt={pkg.title}
                    className="h-64 w-full object-cover hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 rounded-full font-bold text-sm">
                    Best Deal
                  </div>
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold text-sm">{pkg.rating}</span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-center gap-2 text-blue-600 mb-2">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm font-semibold">{pkg.location}</span>
                  </div>
                  
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">{pkg.title}</h3>
                  <p className="text-gray-600 mb-4">{pkg.description}</p>

                  {/* Duration */}
                  <div className="flex items-center gap-2 text-gray-600 mb-4">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm">{pkg.duration}</span>
                  </div>

                  {/* Includes */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-gray-800 mb-2 text-sm">Package Includes:</h4>
                    <ul className="space-y-1">
                      {pkg.includes.map((item, index) => (
                        <li key={index} className="flex items-center gap-2 text-sm text-gray-600">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Highlights */}
                  <div className="mb-6">
                    <h4 className="font-semibold text-gray-800 mb-2 text-sm">Highlights:</h4>
                    <div className="flex flex-wrap gap-2">
                      {pkg.highlights.map((highlight, index) => (
                        <span
                          key={index}
                          className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-medium"
                        >
                          {highlight}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Price and Rating */}
                  <div className="border-t border-gray-200 pt-4 mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-3xl font-extrabold text-gray-800">Rs. {pkg.price.toLocaleString()}</span>
                          <span className="text-lg text-gray-400 line-through">Rs. {pkg.originalPrice.toLocaleString()}</span>
                        </div>
                        <div className="text-sm text-gray-500">per person</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span>{pkg.reviews} reviews</span>
                      </div>
                    </div>
                  </div>

                  {/* CTA Button */}
                  <button className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2">
                    Book Now
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-blue-600 to-blue-700 text-white">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-6">Need a Custom Package?</h2>
          <p className="text-xl text-blue-100 mb-8">
            We can create a personalized travel package tailored to your preferences and budget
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
