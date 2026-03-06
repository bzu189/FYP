import { Users, Award, MapPin, Heart } from "lucide-react";
import { Link } from "react-router-dom";

export default function About() {
  const stats = [
    { icon: <Users className="w-8 h-8" />, number: "50K+", label: "Happy Travelers" },
    { icon: <MapPin className="w-8 h-8" />, number: "100+", label: "Routes Covered" },
    { icon: <Award className="w-8 h-8" />, number: "15+", label: "Years Experience" },
    { icon: <Heart className="w-8 h-8" />, number: "98%", label: "Satisfaction Rate" },
  ];

  const values = [
    {
      title: "Safety First",
      description: "Your safety is our top priority. All our buses are regularly maintained and drivers are highly trained.",
      icon: "🛡️"
    },
    {
      title: "Comfort & Quality",
      description: "Travel in comfort with our modern fleet featuring AC, comfortable seats, and entertainment systems.",
      icon: "✨"
    },
    {
      title: "Affordable Prices",
      description: "We believe travel should be accessible to everyone. Competitive prices without compromising quality.",
      icon: "💰"
    },
    {
      title: "Customer Service",
      description: "Our 24/7 support team is always ready to help you with any questions or concerns.",
      icon: "💬"
    },
  ];

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-700 via-blue-600 to-blue-800 text-white py-24">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h1 className="text-5xl md:text-6xl font-extrabold mb-6">About TravelPort Nepal</h1>
          <p className="text-xl text-blue-100 max-w-3xl mx-auto">
            Connecting Nepal, one journey at a time. We're dedicated to making travel accessible, comfortable, and memorable.
          </p>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="text-center p-6 rounded-2xl bg-gradient-to-br from-blue-50 to-cyan-50 hover:shadow-lg transition-all"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl mb-4">
                  {stat.icon}
                </div>
                <div className="text-4xl font-extrabold text-gray-800 mb-2">{stat.number}</div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-extrabold text-gray-800 mb-6">Our Story</h2>
              <p className="text-gray-600 text-lg leading-relaxed mb-4">
                TravelPort Nepal was founded with a simple mission: to make travel across Nepal easier, safer, and more enjoyable for everyone. What started as a small local bus service has grown into one of Nepal's most trusted travel platforms.
              </p>
              <p className="text-gray-600 text-lg leading-relaxed mb-4">
                Over the years, we've expanded our network to cover major routes across the country, from the bustling streets of Kathmandu to the serene landscapes of Pokhara, the wildlife-rich Chitwan, and the spiritual grounds of Lumbini.
              </p>
              <p className="text-gray-600 text-lg leading-relaxed">
                Today, we're proud to serve thousands of travelers every month, helping them explore the beauty of Nepal with comfort and confidence.
              </p>
            </div>
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-4">Our Mission</h3>
              <p className="text-lg leading-relaxed mb-6">
                To provide safe, comfortable, and affordable travel solutions that connect people and places across Nepal, while contributing to sustainable tourism and local economic development.
              </p>
              <h3 className="text-2xl font-bold mb-4">Our Vision</h3>
              <p className="text-lg leading-relaxed">
                To become Nepal's leading travel platform, known for innovation, reliability, and exceptional customer service, making travel accessible to all.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-800 mb-4">Our Values</h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              The principles that guide everything we do
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <div
                key={index}
                className="p-6 rounded-2xl bg-gradient-to-br from-gray-50 to-white border border-gray-100 hover:shadow-xl hover:border-blue-200 transition-all duration-300 transform hover:-translate-y-2"
              >
                <div className="text-5xl mb-4">{value.icon}</div>
                <h3 className="text-xl font-bold text-gray-800 mb-3">{value.title}</h3>
                <p className="text-gray-600 leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-blue-600 to-blue-700 text-white">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-6">Ready to Start Your Journey?</h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of satisfied travelers and explore Nepal with TravelPort
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/buses"
              className="bg-white text-blue-600 px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition-all shadow-lg"
            >
              Find Your Bus
            </Link>
            <Link
              to="/contact"
              className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white/10 transition-all"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

