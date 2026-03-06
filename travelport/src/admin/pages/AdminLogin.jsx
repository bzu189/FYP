import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authAPI } from "../../utils/api";
import { toast } from 'react-toastify';
import { ShieldCheck } from "lucide-react";

export default function AdminLogin() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: "", password: "" });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await authAPI.login(formData.email, formData.password);
            if (response.success) {
                if (response.data.user.role !== 'admin') {
                    toast.error("Access denied. Admin privileges required.");
                    setLoading(false);
                    return;
                }

                localStorage.setItem('user', JSON.stringify(response.data.user));
                localStorage.setItem('token', response.data.token);
                toast.success("Welcome back, Admin!");
                navigate("/admin/dashboard");
            }
        } catch (err) {
            toast.error(err.message || "Login failed. Please check your credentials.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-8">
            <div className="bg-white p-8 rounded-2xl shadow-xl border max-w-md w-full">
                <div className="flex flex-col items-center mb-8">
                    <div className="bg-blue-100 p-4 rounded-full mb-4">
                        <ShieldCheck className="w-10 h-10 text-blue-600" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-800">Admin Login</h2>
                    <p className="text-gray-500">Secure access for administrators</p>
                </div>

                <form onSubmit={handleSubmit} className="grid gap-4">
                    <div>
                        <input
                            type="email"
                            name="email"
                            placeholder="Admin Email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            className="w-full border-2 border-gray-200 p-3 rounded-xl focus:border-blue-500 focus:outline-none transition-all"
                        />
                    </div>
                    <div>
                        <input
                            type="password"
                            name="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            className="w-full border-2 border-gray-200 p-3 rounded-xl focus:border-blue-500 focus:outline-none transition-all"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl w-full font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? "Authenticating..." : "Login to Dashboard"}
                    </button>
                </form>

                <p className="text-sm text-center mt-6 text-gray-400">
                    <Link to="/" className="hover:text-blue-600 transition-colors">
                        Back to Customer Site
                    </Link>
                </p>
            </div>
        </div>
    );
}
