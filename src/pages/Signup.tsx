import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Loader } from '@/components/Loader';
import { toast } from 'sonner';
import api from '@/lib/api';

export default function Signup() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/auth/register', {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword
      });

      if (response.data.success) {
        // Store token and user info
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.data));

        toast.success('Account created successfully!');
        navigate('/');
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Signup failed';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center p-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full max-w-6xl">
        {/* Left Side - Branding */}
        <div className="hidden lg:flex flex-col justify-center items-start space-y-6 text-left">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center text-white text-xl font-bold">
              🌾
            </div>
            <h1 className="text-4xl font-bold text-gray-900">AgriIntel</h1>
          </div>

          <div className="space-y-3">
            <h2 className="text-5xl font-bold text-gray-900">
              Join Our Farming Community
            </h2>
            <p className="text-xl text-gray-600">
              Get started with AI-powered crop analysis today.
            </p>
          </div>

          <div className="space-y-4 text-gray-700">
            <div className="flex gap-3">
              <span className="text-2xl">✨</span>
              <div>
                <p className="font-semibold">Smart Analysis</p>
                <p className="text-sm text-gray-600">ML-powered disease detection</p>
              </div>
            </div>
            <div className="flex gap-3">
              <span className="text-2xl">📈</span>
              <div>
                <p className="font-semibold">Better Yields</p>
                <p className="text-sm text-gray-600">Maximize crop productivity</p>
              </div>
            </div>
            <div className="flex gap-3">
              <span className="text-2xl">🎯</span>
              <div>
                <p className="font-semibold">Data-Driven</p>
                <p className="text-sm text-gray-600">Real-time insights & trends</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Signup Form */}
        <div className="flex items-center justify-center">
          <Card className="w-full max-w-md p-8 shadow-xl border-0">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Create Account</h2>
              <p className="text-gray-600 mt-2">Start your farming intelligence journey</p>
            </div>

            <form onSubmit={handleSignup} className="space-y-4">
              {/* Name */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Full Name</label>
                <Input
                  type="text"
                  name="name"
                  placeholder="John Farmer"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={loading}
                  className="h-11 border-gray-300 focus:border-green-600 focus:ring-green-600"
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Email</label>
                <Input
                  type="email"
                  name="email"
                  placeholder="farmer@agriintel.com"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={loading}
                  className="h-11 border-gray-300 focus:border-green-600 focus:ring-green-600"
                />
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Password</label>
                <Input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={loading}
                  className="h-11 border-gray-300 focus:border-green-600 focus:ring-green-600"
                />
                <p className="text-xs text-gray-500">Minimum 6 characters</p>
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Confirm Password</label>
                <Input
                  type="password"
                  name="confirmPassword"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  disabled={loading}
                  className="h-11 border-gray-300 focus:border-green-600 focus:ring-green-600"
                />
              </div>

              {/* Signup Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg mt-6"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <Loader size={16} /> Creating account...
                  </div>
                ) : (
                  'Create Account'
                )}
              </Button>

              {/* Login Link */}
              <div className="text-center pt-4 border-t border-gray-200">
                <p className="text-gray-600">
                  Already have an account?{' '}
                  <Link to="/login" className="text-green-600 hover:text-green-700 font-semibold">
                    Sign In
                  </Link>
                </p>
              </div>
            </form>
          </Card>
        </div>
      </div>

      {/* Mobile Branding */}
      <div className="absolute top-6 left-6 lg:hidden">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center text-white font-bold">
            🌾
          </div>
          <span className="text-xl font-bold text-gray-900">AgriIntel</span>
        </div>
      </div>
    </div>
  );
}
