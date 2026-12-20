import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user =
        mode === 'login'
          ? await login(form.email, form.password)
          : await register(form);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(type) {
    setMode('login');
    if (type === 'admin') {
      setForm({ ...form, email: 'admin@aureliavoyages.com', password: 'Admin@123' });
    } else {
      setForm({ ...form, email: 'arjun.mehta@example.com', password: 'Travel@123' });
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-xl p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#0054A6] text-white flex items-center justify-center mx-auto mb-3">
            <Compass className="w-6 h-6 text-[#F7B500]" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[#0054A6]">
            {mode === 'login' ? 'Welcome Back' : 'Create Your Account'}
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Access your travel enquiries, callback requests, and custom itinerary plans.
          </p>
        </div>

        <div className="grid grid-cols-2 p-1 rounded-xl bg-[#F4F6F9] border border-[#E2E8F0] mb-6">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              mode === 'login' ? 'bg-[#0054A6] text-white' : 'text-[#64748B]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              mode === 'register' ? 'bg-[#0054A6] text-white' : 'text-[#64748B]'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7CFC2] text-sm outline-none focus:border-[#0054A6]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7CFC2] text-sm outline-none focus:border-[#0054A6]"
                />
              </div>
            </>
          )}
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1">Email Address</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7CFC2] text-sm outline-none focus:border-[#0054A6]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7CFC2] text-sm outline-none focus:border-[#0054A6]"
            />
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#F7B500] hover:bg-[#E0A400] text-[#003B75] font-semibold text-sm transition cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {/* Quick Demo Accounts */}
        <div className="mt-6 pt-5 border-t border-[#F0EAE1]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-2.5 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0054A6]" /> Demo Credentials
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('customer')}
              className="px-3 py-2 rounded-xl bg-[#F4F6F9] border border-[#E2E8F0] text-xs font-semibold text-[#0054A6] hover:border-[#0054A6] cursor-pointer"
            >
              Fill Customer
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin')}
              className="px-3 py-2 rounded-xl bg-[#F4F6F9] border border-[#E2E8F0] text-xs font-semibold text-[#0054A6] hover:border-[#0054A6] cursor-pointer"
            >
              Fill Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
