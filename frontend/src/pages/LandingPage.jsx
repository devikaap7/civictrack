import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { complaintsAPI } from '../services/api';
import {
  MapPin,
  Camera,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Clock,
  Sparkles,
  Construction,
  Trash2,
  Droplets,
  Lightbulb,
  Waves,
  Building,
} from 'lucide-react';

const CATEGORIES = [
  { name: 'Damaged Roads & Potholes', icon: Construction, desc: 'Report road cracks, potholes, and unsafe pavements.' },
  { name: 'Garbage Accumulation', icon: Trash2, desc: 'Overflowing bins, illegal dumping, and missed pickups.' },
  { name: 'Water Leakage', icon: Droplets, desc: 'Burst pipes, leaking mains, and water wastage.' },
  { name: 'Drainage Problems', icon: Waves, desc: 'Blocked drains, waterlogging, and sewage overflow.' },
  { name: 'Broken Streetlights', icon: Lightbulb, desc: 'Non-functional streetlights and dark public zones.' },
  { name: 'Public Infrastructure Damage', icon: Building, desc: 'Damaged benches, railings, signage, and parks.' },
];

export default function LandingPage() {
  const [stats, setStats] = useState({ total: 0, resolved: 0, in_progress: 0, citizens: 0 });

  useEffect(() => {
    complaintsAPI
      .getPublicStats()
      .then((res) => setStats(res.data))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-civic-bg text-civic-text flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-lavender-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-lavender-600 to-civic-mutedBlue flex items-center justify-center text-white font-bold shadow-soft">
              CT
            </div>
            <span className="font-bold text-xl tracking-tight">CivicTrack</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-civic-subtext">
            <a href="#how-it-works" className="hover:text-civic-accent transition-colors">How It Works</a>
            <a href="#categories" className="hover:text-civic-accent transition-colors">Categories</a>
            <Link to="/explore" className="hover:text-civic-accent transition-colors">Explore Issues</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 rounded-xl text-sm font-medium text-civic-accent hover:bg-lavender-100 transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-lavender-600 text-white hover:bg-lavender-700 shadow-soft transition-all"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden py-16 sm:py-24 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-lavender-100 text-lavender-800 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Smart Civic Issue Reporting &amp; Resolution
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-civic-text leading-tight">
              Your City. <span className="text-lavender-600">Your Voice.</span> Your Impact.
            </h1>
            <p className="text-base sm:text-lg text-civic-subtext max-w-xl leading-relaxed">
              CivicTrack connects citizens directly with municipal authorities. Report potholes, garbage, water leaks, and infrastructure issues in seconds, and track every step until resolution.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/report"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-lavender-600 text-white font-semibold hover:bg-lavender-700 shadow-soft transition-all"
              >
                Report an Issue
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white text-civic-text font-semibold border border-lavender-200 hover:border-lavender-400 hover:bg-lavender-50 transition-all"
              >
                <MapPin className="w-4 h-4 text-lavender-600" />
                Explore Issues
              </Link>
            </div>
          </div>

          {/* Hero Visual Card */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-soft border border-lavender-100 space-y-5">
            <div className="rounded-2xl overflow-hidden border border-lavender-100">
              <img
                src="/images/hero-city.jpg"
                alt="Smart city neighborhood with civic infrastructure"
                className="w-full h-52 object-cover"
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-civic-subtext">Live Platform Snapshot</span>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                Active
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-lavender-50 border border-lavender-100">
                <p className="text-xs text-civic-subtext">Total Issues Reported</p>
                <p className="text-3xl font-bold text-lavender-700 mt-1">{stats.total}</p>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                <p className="text-xs text-civic-subtext">Issues Resolved</p>
                <p className="text-3xl font-bold text-emerald-700 mt-1">{stats.resolved}</p>
              </div>
              <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100">
                <p className="text-xs text-civic-subtext">In Progress</p>
                <p className="text-3xl font-bold text-civic-mutedBlue mt-1">{stats.in_progress}</p>
              </div>
              <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-100">
                <p className="text-xs text-civic-subtext">Registered Citizens</p>
                <p className="text-3xl font-bold text-lavender-800 mt-1">{stats.citizens}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 px-4 sm:px-8 bg-white border-y border-lavender-100">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-civic-text">How CivicTrack Works</h2>
            <p className="text-civic-subtext mt-2">Three simple steps from reporting a problem to seeing it fixed.</p>
          </div>
          <div className="mb-10 rounded-3xl overflow-hidden border border-lavender-100 shadow-soft bg-lavender-50/40">
            <img
              src="/images/civic-workflow.jpg"
              alt="CivicTrack citizen reporting to municipal resolution workflow"
              className="w-full max-h-80 object-cover"
            />
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                icon: Camera,
                title: 'Capture & Pin Location',
                desc: 'Snap photos of the issue, pick the exact spot on the interactive map, and submit in under a minute.',
              },
              {
                step: '02',
                icon: ShieldCheck,
                title: 'Smart Routing & Review',
                desc: 'Authorities review your complaint, assign the right municipal department, and post progress updates.',
              },
              {
                step: '03',
                icon: CheckCircle2,
                title: 'Track Until Resolved',
                desc: 'Follow the visual status timeline, receive real-time notifications, and rate the resolution.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="p-6 rounded-2xl bg-civic-bg border border-lavender-100 hover:shadow-soft transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl bg-lavender-100 text-lavender-700 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-bold text-lavender-400">{item.step}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-civic-text mb-2">{item.title}</h3>
                  <p className="text-sm text-civic-subtext leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="py-16 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-civic-text">Issue Categories</h2>
            <p className="text-civic-subtext mt-2">Report any public infrastructure or sanitation issue in your neighborhood.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <div key={cat.name} className="bg-white p-6 rounded-2xl border border-lavender-100 shadow-card hover:shadow-soft transition-all">
                  <div className="w-11 h-11 rounded-xl bg-lavender-100 text-lavender-700 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-civic-text mb-1.5">{cat.name}</h3>
                  <p className="text-sm text-civic-subtext">{cat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 px-4 sm:px-8 bg-gradient-to-br from-lavender-700 to-civic-mutedBlue text-white">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
          <div>
            <Clock className="w-7 h-7 mb-3 text-lavender-200" />
            <h3 className="text-lg font-semibold mb-2">Faster Resolution</h3>
            <p className="text-sm text-lavender-100">Automated department routing and priority classification cut response times.</p>
          </div>
          <div>
            <MapPin className="w-7 h-7 mb-3 text-lavender-200" />
            <h3 className="text-lg font-semibold mb-2">Full Transparency</h3>
            <p className="text-sm text-lavender-100">Public issue maps and step-by-step timelines keep everyone accountable.</p>
          </div>
          <div>
            <ShieldCheck className="w-7 h-7 mb-3 text-lavender-200" />
            <h3 className="text-lg font-semibold mb-2">Data-Driven Governance</h3>
            <p className="text-sm text-lavender-100">Heatmaps and analytics help city leaders allocate resources where they matter most.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-lavender-100 py-10 px-4 sm:px-8 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-civic-subtext">
          <div className="flex items-center gap-2 font-semibold text-civic-text">
            <span className="w-7 h-7 rounded-lg bg-lavender-600 text-white flex items-center justify-center text-xs font-bold">CT</span>
            CivicTrack
          </div>
          <p>&copy; {new Date().getFullYear()} CivicTrack Public Issue Reporting Platform.</p>
          <div className="flex gap-6">
            <Link to="/explore" className="hover:text-civic-accent">Explore Map</Link>
            <Link to="/login" className="hover:text-civic-accent">Sign In</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
