import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Loader } from '@/components/Loader';
import { toast } from 'sonner';
import api from '@/lib/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/auth/login', {
        email: email.trim(),
        password
      });

      if (response.data.success) {
        // Store token and user info
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.data));

        toast.success('Login successful!');
        navigate('/');
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Login failed';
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
              AI-Powered Crop Intelligence
            </h2>
            <p className="text-xl text-gray-600">
              Make smarter farming decisions with advanced disease detection and yield prediction.
            </p>
          </div>

          <div className="space-y-4 text-gray-700">
            <div className="flex gap-3">
              <span className="text-2xl">🔍</span>
              <div>
                <p className="font-semibold">Disease Detection</p>
                <p className="text-sm text-gray-600">AI-powered image analysis</p>
              </div>
            </div>
            <div className="flex gap-3">
              <span className="text-2xl">🌤️</span>
              <div>
                <p className="font-semibold">Weather Integration</p>
                <p className="text-sm text-gray-600">Real-time data analysis</p>
              </div>
            </div>
            <div className="flex gap-3">
              <span className="text-2xl">📊</span>
              <div>
                <p className="font-semibold">Analytics & Insights</p>
                <p className="text-sm text-gray-600">Comprehensive farming metrics</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="flex items-center justify-center">
          <Card className="w-full max-w-md p-8 shadow-xl border-0">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Welcome Back</h2>
              <p className="text-gray-600 mt-2">Sign in to your account</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              {/* Email */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Email</label>
                <Input
                  type="email"
                  placeholder="farmer@agriintel.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  className="h-12 border-gray-300 focus:border-green-600 focus:ring-green-600"
                />
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Password</label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="h-12 border-gray-300 focus:border-green-600 focus:ring-green-600"
                />
              </div>

              {/* Forgot Password Link */}
              <div className="text-right">
                <Link
                  to="#"
                  className="text-sm text-green-600 hover:text-green-700 font-medium"
                >
                  Forgot password?
                </Link>
              </div>

              {/* Login Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <Loader size={16} /> Logging in...
                  </div>
                ) : (
                  'Login'
                )}
              </Button>

              {/* Signup Link */}
              <div className="text-center pt-4 border-t border-gray-200">
                <p className="text-gray-600">
                  Don't have an account?{' '}
                  <Link
                    to="/signup"
                    className="text-green-600 hover:text-green-700 font-semibold"
                  >
                    Create Account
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
