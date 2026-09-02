import { useState, useEffect } from 'react';
import useAuthStore from '../store/authStore';
import useQueueStore from '../store/queueStore';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { 
  Ticket, 
  UserCheck, 
  Play, 
  SkipForward, 
  RotateCcw, 
  Coffee, 
  CheckCircle, 
  AlertCircle, 
  Users, 
  Clock, 
  QrCode, 
  Search, 
  Sparkles,
  Building,
  Radio,
  Layers
} from 'lucide-react';
import { api } from '../store/authStore';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

const StaffDashboard = () => {
  const { user } = useAuthStore();
  const { 
    staffQueue, 
    fetchStaffQueue, 
    callNextToken, 
    completeToken,
    skipToken,
    recallToken,
    toggleCounterBreak,
    switchCounter,
    isLoading,
    error,
    successMessage,
    clearMessages
  } = useQueueStore();
  
  const [searchTokenInput, setSearchTokenInput] = useState('');
  const [verifiedTokenData, setVerifiedTokenData] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    if (!user || (user.role !== 'staff' && user.role !== 'admin')) {
      navigate('/login');
      return;
    }
    fetchStaffQueue();

    const timer = setTimeout(() => {
      clearMessages();
    }, 4000);
    return () => clearTimeout(timer);
  }, [user, navigate, fetchStaffQueue, clearMessages]);

  // Real-time socket listener for staff counter
  useEffect(() => {
    const srvId = staffQueue?.counter?.serviceId?._id || staffQueue?.counter?.serviceId;
    if (!srvId) return;

    const socket = io(SOCKET_URL);
    socket.emit('join_queue', srvId.toString());

    socket.on('QUEUE_UPDATED', () => {
      fetchStaffQueue();
    });

    return () => {
      socket.emit('leave_queue', srvId.toString());
      socket.disconnect();
    };
  }, [staffQueue?.counter?.serviceId, fetchStaffQueue]);

  const { waitingTokens, currentToken, counter, stats, allCounters, allServices } = staffQueue;

  const isBreak = counter?.status === 'break';

  // Handle Token Verification Search (QR or Token #)
  const handleVerifyToken = async (e) => {
    e.preventDefault();
    if (!searchTokenInput.trim()) return;

    setIsVerifying(true);
    setVerifyError(null);
    setVerifiedTokenData(null);

    try {
      // Parse QR JSON if pasted directly
      let query = searchTokenInput.trim();
      try {
        const parsed = JSON.parse(query);
        if (parsed.tokenNumber) query = parsed.tokenNumber;
        else if (parsed.tokenId) query = parsed.tokenId;
      } catch (err) {
        // regular string token number
      }

      const res = await api.get(`/tokens/verify/${query}`);
      setVerifiedTokenData(res.data);
    } catch (err) {
      setVerifyError(err.response?.data?.message || 'Token not found or invalid');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Toast Alerts */}
      {successMessage && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-xl shadow-md flex items-center justify-between animate-in fade-in">
          <div className="flex items-center space-x-3">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <p className="text-sm font-bold text-green-800">{successMessage}</p>
          </div>
          <button onClick={clearMessages} className="text-xs font-semibold text-green-600">Dismiss</button>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl shadow-md flex items-center justify-between animate-in fade-in">
          <div className="flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-sm font-bold text-red-800">{error}</p>
          </div>
          <button onClick={clearMessages} className="text-xs font-semibold text-red-600">Dismiss</button>
        </div>
      )}

      {/* Top Banner & Station Info */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
              Staff Portal • Counter #{counter?.counterNumber || 1}
            </span>
            <span className={`inline-flex items-center text-xs font-bold px-3 py-1 rounded-full ${
              isBreak ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'
            }`}>
              <span className={`w-2 h-2 rounded-full mr-1.5 ${isBreak ? 'bg-amber-500' : 'bg-green-500 animate-pulse'}`}></span>
              {isBreak ? 'ON BREAK' : 'COUNTER ACTIVE'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900">
            {counter?.serviceId?.name || 'Campus Counter Station'}
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Logged in as: <strong className="text-gray-700">{user?.name}</strong> • Location: {counter?.serviceId?.location || 'Main Campus'}
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={toggleCounterBreak}
            disabled={isLoading}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 transition ${
              isBreak 
                ? 'bg-green-600 hover:bg-green-700 text-white shadow-md' 
                : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
            }`}
          >
            <Coffee className="w-4 h-4" />
            <span>{isBreak ? 'Resume Counter' : 'Put on Break'}</span>
          </button>
        </div>
      </div>

      {/* Real-time Statistics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Students Served Today</p>
            <p className="text-2xl font-black text-gray-900">{stats?.tokensServedToday ?? 0}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-indigo-100 text-indigo-600 rounded-xl">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Average Service Time</p>
            <p className="text-2xl font-black text-indigo-600">{stats?.averageServiceTimeMinutes ?? 2.5} min</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-amber-100 text-amber-600 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Currently in Queue</p>
            <p className="text-2xl font-black text-amber-600">{waitingTokens?.length ?? 0}</p>
          </div>
        </div>
      </div>

      {/* Main Grid: Serving Station + Queue List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Currently Serving Station & Actions */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Serving Card */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-6 md:p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-black text-gray-900">Current Serving Station</h3>
              {currentToken && (
                <span className="bg-blue-100 text-blue-800 text-xs font-extrabold px-3 py-1 rounded-full uppercase">
                  Active Interaction
                </span>
              )}
            </div>

            {/* Token Big Display */}
            <div className="bg-gradient-to-b from-blue-50/60 to-slate-50 border-2 border-dashed border-blue-200 rounded-3xl p-8 text-center mb-6">
              <p className="text-xs font-extrabold uppercase tracking-widest text-blue-700 mb-2">
                Currently At Counter #{counter?.counterNumber || 1}
              </p>

              {currentToken ? (
                <div>
                  <div className="text-6xl sm:text-7xl font-black text-blue-600 flex items-center justify-center gap-3">
                    <Ticket className="w-12 h-12 text-blue-500" />
                    {currentToken.tokenNumber}
                  </div>

                  <div className="mt-3 flex items-center justify-center gap-2">
                    <span className="text-sm font-bold text-gray-800">{currentToken.userId?.name}</span>
                    {currentToken.priority && currentToken.priority !== 'normal' && (
                      <span className="text-[10px] font-black uppercase bg-purple-100 text-purple-700 px-2.5 py-0.5 rounded-full">
                        {currentToken.priority}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-gray-400 mt-1">
                    Called at: {new Date(currentToken.calledAt || currentToken.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              ) : (
                <div className="py-6">
                  <Ticket className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p className="text-xl font-bold text-gray-400">No Student Currently Serving</p>
                  <p className="text-xs text-gray-400 mt-1">Click "Call Next Token" to serve the next student in line.</p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                onClick={callNextToken}
                disabled={isBreak || waitingTokens?.length === 0 || isLoading}
                className="col-span-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center space-x-2 transition shadow-md disabled:bg-gray-300"
              >
                <Play className="w-5 h-5 fill-white" />
                <span>Call Next Token</span>
              </button>

              <button
                onClick={() => currentToken && completeToken(currentToken._id)}
                disabled={!currentToken || isLoading}
                className="bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center space-x-2 transition shadow-md disabled:bg-gray-300"
              >
                <UserCheck className="w-5 h-5" />
                <span>Complete</span>
              </button>

              <button
                onClick={() => currentToken && skipToken(currentToken._id)}
                disabled={!currentToken || isLoading}
                className="border-2 border-red-200 text-red-600 hover:bg-red-50 font-bold py-3.5 px-4 rounded-xl flex items-center justify-center space-x-1.5 transition disabled:opacity-40 disabled:border-gray-200 disabled:text-gray-400"
              >
                <SkipForward className="w-4 h-4" />
                <span>Skip</span>
              </button>
            </div>

            {currentToken && (
              <div className="mt-3 flex justify-end">
                <button
                  onClick={() => currentToken && recallToken(currentToken._id)}
                  disabled={isLoading}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Re-call / Ring Audio Alert</span>
                </button>
              </div>
            )}
          </div>

          {/* QR Code / Token Lookup Tool */}
          <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-gray-700 mb-3 flex items-center gap-2">
              <QrCode className="w-4 h-4 text-blue-600" />
              <span>Token QR & Number Verifier</span>
            </h3>

            <form onSubmit={handleVerifyToken} className="flex gap-2 mb-3">
              <input
                type="text"
                value={searchTokenInput}
                onChange={(e) => setSearchTokenInput(e.target.value)}
                placeholder="Scan QR data or enter Token # (e.g. C104)"
                className="flex-1 text-sm p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isVerifying}
                className="bg-gray-900 hover:bg-black text-white px-5 py-3 rounded-xl font-bold text-xs transition flex items-center space-x-1.5"
              >
                <Search className="w-4 h-4" />
                <span>{isVerifying ? 'Verifying...' : 'Verify'}</span>
              </button>
            </form>

            {verifyError && (
              <p className="text-xs font-bold text-red-600 bg-red-50 p-2 rounded-lg">{verifyError}</p>
            )}

            {verifiedTokenData && (
              <div className="bg-green-50 border border-green-200 p-4 rounded-xl text-xs space-y-1">
                <p className="font-extrabold text-green-900 text-sm">✅ Verified Valid Token: {verifiedTokenData.tokenNumber}</p>
                <p className="text-green-800">Student: <strong>{verifiedTokenData.userId?.name}</strong> ({verifiedTokenData.userId?.email})</p>
                <p className="text-green-700">Status: <strong className="uppercase">{verifiedTokenData.status}</strong> • Priority: {verifiedTokenData.priority}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Waiting Queue List */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-6 flex flex-col max-h-[800px]">
          <div className="flex justify-between items-center pb-4 border-b border-gray-100 mb-4">
            <div>
              <h3 className="font-extrabold text-gray-900">Waiting Queue</h3>
              <p className="text-xs text-gray-400">Sorted by priority tier</p>
            </div>
            <span className="bg-blue-100 text-blue-800 text-xs font-black px-3 py-1 rounded-full">
              {waitingTokens?.length || 0} Waiting
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {waitingTokens && waitingTokens.length > 0 ? (
              waitingTokens.map((t, idx) => (
                <div 
                  key={t._id} 
                  className={`p-3.5 rounded-2xl border transition ${
                    idx === 0 ? 'bg-blue-50/50 border-blue-200 shadow-sm' : 'bg-gray-50/70 border-gray-200'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-gray-400">#{idx + 1}</span>
                      <span className="text-lg font-black text-gray-900">{t.tokenNumber}</span>
                    </div>

                    {t.priority && t.priority !== 'normal' ? (
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full">
                        {t.priority}
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-gray-400">Normal</span>
                    )}
                  </div>

                  <div className="flex justify-between items-center text-xs text-gray-500 mt-2">
                    <span className="font-semibold text-gray-700">{t.userId?.name || 'Student'}</span>
                    <span>{new Date(t.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-16 text-gray-400">
                <Users className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                <p className="font-bold text-sm">Waiting Queue is Empty</p>
                <p className="text-xs mt-0.5">New tokens will show here in real-time.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;
