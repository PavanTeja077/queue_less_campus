import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Users, Zap, ShieldCheck, Sparkles, Building, Layers } from 'lucide-react';
import useAuthStore from '../store/authStore';

const Home = () => {
  const { user } = useAuthStore();

  return (
    <div className="max-w-6xl mx-auto space-y-16 py-6 sm:py-10">
      {/* Hero Section */}
      <div className="flex flex-col items-center justify-center text-center space-y-6">
        <div className="inline-flex items-center space-x-2 bg-blue-50 border border-blue-200 px-4 py-1.5 rounded-full text-blue-700 text-xs font-black uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Smart Multi-Service Campus Queue Management</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-gray-900 tracking-tight max-w-3xl leading-tight">
          Skip the Line. <span className="text-blue-600">Save Your Time.</span>
        </h1>

        <p className="text-base sm:text-xl text-gray-600 max-w-2xl">
          Real-time smart token generator, dynamic ETA predictions based on historical service duration, QR passes, and instant live sync across campus counters.
        </p>

        <div className="flex flex-wrap justify-center gap-4 pt-2">
          {user ? (
            <Link 
              to={user.role === 'staff' ? '/staff' : user.role === 'admin' ? '/admin' : '/student'}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-2xl font-black text-sm transition shadow-lg flex items-center space-x-2"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link 
                to="/register" 
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-2xl font-black text-sm transition shadow-lg flex items-center space-x-2"
              >
                <span>Join a Queue</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link 
                to="/login" 
                className="bg-white hover:bg-gray-50 text-gray-800 border-2 border-gray-200 px-8 py-3.5 rounded-2xl font-black text-sm transition"
              >
                Sign In
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Feature Highlights Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-7 rounded-3xl shadow-sm border border-gray-200 hover:border-blue-300 transition">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-4 font-black">
            <Clock className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-lg text-gray-900 mb-2">Dynamic Smart ETA</h3>
          <p className="text-gray-500 text-xs leading-relaxed">
            Calculated accurately by multiplying people ahead by historical average service duration divided by active counters.
          </p>
        </div>

        <div className="bg-white p-7 rounded-3xl shadow-sm border border-gray-200 hover:border-blue-300 transition">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mb-4 font-black">
            <Zap className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-lg text-gray-900 mb-2">Instant Socket.IO Sync</h3>
          <p className="text-gray-500 text-xs leading-relaxed">
            When staff calls, serves, or completes a token, all student screens and queue counters update instantly without any page refresh.
          </p>
        </div>

        <div className="bg-white p-7 rounded-3xl shadow-sm border border-gray-200 hover:border-blue-300 transition">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mb-4 font-black">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-lg text-gray-900 mb-2">5+ Campus Counters</h3>
          <p className="text-gray-500 text-xs leading-relaxed">
            Covers Canteen, Library, Administration Office, Accounts Section, Examination Cell, with QR code verification and staff portals.
          </p>
        </div>
      </div>

      {/* Pre-seeded Demo Credentials Cheat Sheet */}
      <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl">
        <div className="flex items-center space-x-2 text-indigo-400 text-xs font-extrabold uppercase tracking-widest mb-3">
          <ShieldCheck className="w-4 h-4" />
          <span>Hackathon Demo Fast Access (Password: 123456)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white/10 p-4 rounded-2xl border border-white/10">
            <p className="text-xs font-bold text-gray-400 uppercase">👨🎓 Student Account</p>
            <p className="font-mono text-sm font-bold text-white mt-1">pavan@queueless.com</p>
            <p className="text-[11px] text-gray-400 mt-1">Join queues, QR passes, feedback</p>
          </div>

          <div className="bg-white/10 p-4 rounded-2xl border border-white/10">
            <p className="text-xs font-bold text-gray-400 uppercase">👨💼 Staff Account</p>
            <p className="font-mono text-sm font-bold text-white mt-1">staff1@queueless.com</p>
            <p className="text-[11px] text-gray-400 mt-1">Call next, complete, skip, break</p>
          </div>

          <div className="bg-white/10 p-4 rounded-2xl border border-white/10">
            <p className="text-xs font-bold text-gray-400 uppercase">👨💻 Admin Account</p>
            <p className="font-mono text-sm font-bold text-white mt-1">admin@queueless.com</p>
            <p className="text-[11px] text-gray-400 mt-1">Analytics, peak hours, reports</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
