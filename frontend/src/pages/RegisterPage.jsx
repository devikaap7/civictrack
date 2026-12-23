import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, Phone, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'citizen' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const validatePassword = (pwd) => {
    if (pwd.length < 6) return 'Password must be at least 6 characters.';
    if (!/[A-Z]/.test(pwd)) return 'Password must contain at least one capital letter.';
    if (!/[^A-Za-z0-9]/.test(pwd)) return 'Password must contain at least one special character.';
    for (let i = 0; i < pwd.length - 2; i++) {
      if (/\d/.test(pwd[i]) && /\d/.test(pwd[i + 1]) && /\d/.test(pwd[i + 2])) {
        const d1 = Number(pwd[i]), d2 = Number(pwd[i + 1]), d3 = Number(pwd[i + 2]);
        if ((d2 - d1 === 1 && d3 - d2 === 1) || (d1 - d2 === 1 && d2 - d3 === 1)) {
          return 'Password must not contain continuous numbers (e.g. 123 or 321).';
        }
      }
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const pwdError = validatePassword(form.password);
    if (pwdError) {
      setError(pwdError);
      return;
    }
    setLoading(true);
    try {
      const user = await register(form);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'authority') navigate('/authority');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-civic-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-soft border border-lavender-100 p-8 space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-lavender-600 to-civic-mutedBlue flex items-center justify-center text-white font-bold">
              CT
            </div>
            <span className="font-bold text-xl text-civic-text">CivicTrack</span>
          </Link>
          <h1 className="text-2xl font-bold text-civic-text pt-2">Create your account</h1>
          <p className="text-sm text-civic-subtext">Join CivicTrack to make your city better</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-civic-text mb-1">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-civic-subtext absolute left-3.5 top-3.5" />
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Jane Doe"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-lavender-200 focus:outline-none focus:ring-2 focus:ring-lavender-400 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-civic-text mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-civic-subtext absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="jane@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-lavender-200 focus:outline-none focus:ring-2 focus:ring-lavender-400 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-civic-text mb-1">Phone Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-civic-subtext absolute left-3.5 top-3.5" />
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-lavender-200 focus:outline-none focus:ring-2 focus:ring-lavender-400 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-civic-text mb-1">Account Type</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-lavender-200 focus:outline-none focus:ring-2 focus:ring-lavender-400 text-sm bg-white"
            >
              <option value="citizen">Citizen (Report &amp; Track Issues)</option>
              <option value="authority">Authority (Manage &amp; Resolve Issues)</option>
              <option value="admin">Admin (Analytics &amp; System Management)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-civic-text mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-civic-subtext absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Min 6 chars, 1 capital, 1 special char"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-lavender-200 focus:outline-none focus:ring-2 focus:ring-lavender-400 text-sm"
              />
            </div>
            <p className="text-xs text-civic-subtext mt-1">
              Must include 1 capital letter, 1 special character, and no continuous numbers (e.g. 123).
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-lavender-600 text-white font-semibold hover:bg-lavender-700 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? 'Creating account...' : 'Create Account'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 border-t border-lavender-100 text-center text-sm text-civic-subtext">
          Already have an account?{' '}
          <Link to="/login" className="text-lavender-600 font-semibold hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
