import { Link, useNavigate, useLocation } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { LogOut, User as UserIcon, Shield, Layers, LayoutDashboard, ArrowLeft } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isHome = location.pathname === '/';

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16 sm:h-20">
          {/* Logo & Back */}
          <div className="flex items-center space-x-3">
            {!isHome && (
              <button
                onClick={() => navigate(-1)}
                className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition hidden sm:flex items-center"
                title="Go back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}

            <Link to="/" className="flex items-center space-x-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black shadow-md group-hover:scale-105 transition">
                Q
              </div>
              <div>
                <span className="text-lg sm:text-xl font-black text-gray-900 tracking-tight">
                  QueueLess<span className="text-blue-600">Campus</span>
                </span>
                <span className="hidden md:inline-block ml-2 text-[10px] uppercase font-bold text-gray-400 border border-gray-200 px-1.5 py-0.5 rounded">
                  v2.0 Smart
                </span>
              </div>
            </Link>
          </div>

          {/* Nav Actions */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {user ? (
              <>
                {/* Role Portals */}
                <Link
                  to="/student"
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                    location.pathname === '/student'
                      ? 'bg-blue-50 text-blue-600 border border-blue-200'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Student</span>
                </Link>

                {(user.role === 'staff' || user.role === 'admin') && (
                  <Link
                    to="/staff"
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                      location.pathname === '/staff'
                        ? 'bg-indigo-50 text-indigo-600 border border-indigo-200'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Staff Portal</span>
                  </Link>
                )}

                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                      location.pathname === '/admin'
                        ? 'bg-purple-50 text-purple-600 border border-purple-200'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>Admin</span>
                  </Link>
                )}

                {/* User Pill */}
                <div className="hidden lg:flex items-center bg-gray-100 px-3 py-1.5 rounded-xl text-xs text-gray-700 font-bold">
                  <UserIcon className="w-3.5 h-3.5 mr-1.5 text-gray-500" />
                  {user.name}
                  <span className="ml-1.5 uppercase text-[9px] bg-white px-1.5 py-0.5 rounded text-gray-500 border">
                    {user.role}
                  </span>
                </div>

                <button 
                  onClick={handleLogout}
                  className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition flex items-center text-xs font-bold"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Link 
                  to="/login" 
                  className="text-gray-600 hover:text-gray-900 font-bold text-xs px-3.5 py-2 rounded-xl hover:bg-gray-100 transition"
                >
                  Sign In
                </Link>
                <Link 
                  to="/register" 
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow-sm"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
