import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  PlusCircle,
  FileText,
  MapPin,
  Bell,
  User,
  LogOut,
  ShieldCheck,
  Building2,
  Menu,
  X,
  BarChart3,
} from 'lucide-react';

export default function SidebarLayout({ children, title, subtitle }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const citizenLinks = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/report', label: 'Report an Issue', icon: PlusCircle },
    { to: '/my-complaints', label: 'My Complaints', icon: FileText },
    { to: '/explore', label: 'Explore Issues', icon: MapPin },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'My Profile', icon: User },
  ];

  const authorityLinks = [
    { to: '/authority', label: 'Authority Console', icon: ShieldCheck },
    { to: '/explore', label: 'Issue Map', icon: MapPin },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'My Profile', icon: User },
  ];

  const adminLinks = [
    { to: '/admin', label: 'Admin Analytics', icon: BarChart3 },
    { to: '/authority', label: 'Manage Complaints', icon: Building2 },
    { to: '/explore', label: 'Issue Map', icon: MapPin },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'My Profile', icon: User },
  ];

  const links =
    user?.role === 'admin'
      ? adminLinks
      : user?.role === 'authority'
      ? authorityLinks
      : citizenLinks;

  const NavItems = () => (
    <nav className="flex-1 px-3 py-4 space-y-1">
      {links.map((item) => {
        const Icon = item.icon;
        const active = location.pathname === item.to;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              active
                ? 'bg-lavender-600 text-white shadow-soft'
                : 'text-civic-subtext hover:bg-lavender-100/70 hover:text-civic-accent'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-civic-bg">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-white border-r border-lavender-100 shrink-0">
        <div className="h-16 px-6 flex items-center border-b border-lavender-100">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-lavender-600 to-civic-mutedBlue flex items-center justify-center text-white font-bold text-sm shadow-soft">
              CT
            </div>
            <span className="font-bold text-lg text-civic-text tracking-tight">CivicTrack</span>
          </Link>
        </div>

        <NavItems />

        <div className="p-4 border-t border-lavender-100">
          <div className="flex items-center gap-3 px-2 py-2 mb-2">
            <div className="w-9 h-9 rounded-full bg-lavender-100 text-lavender-700 flex items-center justify-center font-semibold text-sm">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-civic-text truncate">{user?.name}</p>
              <p className="text-xs text-civic-subtext capitalize">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/30" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 bg-white h-full flex flex-col z-10 shadow-xl">
            <div className="h-16 px-5 flex items-center justify-between border-b border-lavender-100">
              <span className="font-bold text-lg text-civic-text">CivicTrack</span>
              <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg hover:bg-lavender-50">
                <X className="w-5 h-5" />
              </button>
            </div>
            <NavItems />
            <div className="p-4 border-t border-lavender-100">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-lavender-100 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl hover:bg-lavender-50 text-civic-text"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-civic-text">{title}</h1>
              {subtitle && <p className="text-xs text-civic-subtext hidden sm:block">{subtitle}</p>}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/notifications"
              className="p-2 rounded-xl bg-lavender-50 text-lavender-700 hover:bg-lavender-100 transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
