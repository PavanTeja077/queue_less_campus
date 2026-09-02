import { useState, useEffect } from 'react';
import useQueueStore from '../../store/queueStore';
import { io } from 'socket.io-client';
import { 
  Ticket, 
  Users, 
  Clock, 
  QrCode, 
  XCircle, 
  CheckCircle, 
  Radio, 
  Activity, 
  TrendingUp, 
  Flame, 
  Sparkles,
  ArrowLeft
} from 'lucide-react';
import QRTokenModal from '../student/QRTokenModal';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

const QueueStatus = () => {
  const { 
    myToken, 
    peopleAhead, 
    eta, 
    currentServing, 
    fetchMyToken, 
    cancelMyToken, 
    isLoading 
  } = useQueueStore();
  const [showQR, setShowQR] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  // Real-time socket connection
  useEffect(() => {
    if (!myToken) return;

    const srvId = myToken.serviceId?._id || myToken.serviceId;
    if (!srvId) return;

    const socket = io(SOCKET_URL);
    socket.emit('join_queue', srvId.toString());

    socket.on('QUEUE_UPDATED', () => {
      fetchMyToken();
    });

    return () => {
      socket.emit('leave_queue', srvId.toString());
      socket.disconnect();
    };
  }, [myToken?.serviceId, fetchMyToken]);

  if (!myToken) return null;

  const isServing = myToken.status === 'serving';
  const isWaiting = myToken.status === 'waiting';

  // Calculate dynamic progress
  const totalInQueue = peopleAhead + 1;
  const progressPercent = isServing ? 100 : Math.max(10, Math.min(90, Math.round(100 / (peopleAhead + 1))));

  const handleCancel = async () => {
    await cancelMyToken(myToken._id);
    setConfirmCancel(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Main Live Queue Status Card */}
      <div className={`bg-white rounded-3xl shadow-xl border-2 transition-all duration-300 overflow-hidden ${
        isServing ? 'border-green-400 shadow-green-100 ring-4 ring-green-100' : 'border-blue-200'
      }`}>
        {/* Top Header Banner */}
        <div className={`px-6 py-4 flex items-center justify-between ${
          isServing ? 'bg-green-600 text-white' : 'bg-gradient-to-r from-blue-600 to-indigo-700 text-white'
        }`}>
          <div>
            <span className="text-xs uppercase tracking-widest font-bold opacity-80">
              Campus Service Counter
            </span>
            <h3 className="text-xl font-black flex items-center gap-2">
              {myToken.serviceId?.name || 'Service Queue'}
            </h3>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="relative flex h-3 w-3">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isServing ? 'bg-green-300' : 'bg-blue-300'
              }`}></span>
              <span className={`relative inline-flex rounded-full h-3 w-3 ${
                isServing ? 'bg-white' : 'bg-emerald-400'
              }`}></span>
            </span>
            <span className="text-xs font-bold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
              {isServing ? 'NOW SERVING YOU' : 'LIVE IN QUEUE'}
            </span>
          </div>
        </div>

        <div className="p-6 md:p-8">
          {/* Serving Highlight Alert */}
          {isServing && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-2xl flex items-center space-x-3 text-green-900 animate-bounce">
              <div className="p-2 bg-green-500 text-white rounded-xl">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div>
                <p className="font-extrabold text-base">It's Your Turn! Please proceed to the counter.</p>
                <p className="text-xs text-green-700">Show your token or QR pass to the staff.</p>
              </div>
            </div>
          )}

          {/* Token Display & Progress */}
          <div className="text-center my-4">
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">Your Token Number</p>
            <div className={`text-6xl md:text-7xl font-black tracking-tight inline-flex items-center justify-center gap-2 ${
              isServing ? 'text-green-600' : 'text-blue-600'
            }`}>
              <Ticket className="w-12 h-12 md:w-16 md:h-16" />
              {myToken.tokenNumber}
            </div>

            {myToken.priority && myToken.priority !== 'normal' && (
              <div className="mt-2">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-purple-100 text-purple-700">
                  <Sparkles className="w-3.5 h-3.5 mr-1" /> Priority: {myToken.priority}
                </span>
              </div>
            )}
          </div>

          {/* Progress Bar */}
          <div className="my-6">
            <div className="flex justify-between text-xs font-bold text-gray-500 mb-2">
              <span>Queue Status</span>
              <span>{isServing ? '100% Ready' : `${peopleAhead} ahead`}</span>
            </div>
            <div className="w-full bg-gray-100 h-3.5 rounded-full overflow-hidden p-0.5 border border-gray-200">
              <div 
                className={`h-full rounded-full transition-all duration-700 ${
                  isServing ? 'bg-green-500' : 'bg-gradient-to-r from-blue-500 to-indigo-600'
                }`}
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>

          {/* Stats Grid with Dynamic ETA */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 my-6">
            {/* People Ahead */}
            <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl text-center">
              <div className="flex justify-center text-blue-500 mb-1">
                <Users className="w-5 h-5" />
              </div>
              <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">People Ahead</p>
              <p className="text-3xl font-black text-gray-900 mt-1">
                {isServing ? '0' : peopleAhead}
              </p>
              <p className="text-[10px] text-gray-400 mt-0.5">
                {peopleAhead === 0 ? 'You are next!' : `${peopleAhead} students waiting`}
              </p>
            </div>

            {/* Smart Dynamic ETA */}
            <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl text-center">
              <div className="flex justify-center text-indigo-500 mb-1">
                <Clock className="w-5 h-5" />
              </div>
              <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Smart ETA</p>
              <p className="text-3xl font-black text-indigo-600 mt-1">
                {isServing ? '< 1m' : `~${eta?.estimatedMinutes || 3} min`}
              </p>
              <p className="text-[10px] text-gray-400 mt-0.5">
                Dynamic calculation
              </p>
            </div>

            {/* Active Counters / Current Token */}
            <div className="col-span-2 sm:col-span-1 bg-slate-50 border border-slate-100 p-4 rounded-2xl text-center">
              <div className="flex justify-center text-emerald-500 mb-1">
                <Radio className="w-5 h-5" />
              </div>
              <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Active Counter</p>
              <p className="text-2xl font-black text-gray-800 mt-1">
                {eta?.activeCounters || 1} Active
              </p>
              <p className="text-[10px] text-gray-400 mt-0.5">
                Avg: {eta?.averageServiceTime || 2.5}m / person
              </p>
            </div>
          </div>

          {/* Smart Queue Insights Box */}
          <div className="bg-blue-50/70 border border-blue-100 rounded-2xl p-4 flex items-start space-x-3 text-xs text-blue-900 mb-6">
            <TrendingUp className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Historical Queue Prediction</p>
              <p className="text-blue-700 mt-0.5">
                Calculated using actual completed tokens: Morning Avg: <strong>{eta?.morningAvg || 2.5}m</strong> | Afternoon Avg: <strong>{eta?.afternoonAvg || 2.1}m</strong>. Active counters are serving quickly.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={() => setShowQR(true)}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center space-x-2 transition shadow-md hover:shadow-lg"
            >
              <QrCode className="w-5 h-5" />
              <span>Show QR Token</span>
            </button>

            {!confirmCancel ? (
              <button
                onClick={() => setConfirmCancel(true)}
                className="px-5 py-3.5 border-2 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 font-bold rounded-xl flex items-center justify-center space-x-1.5 transition"
              >
                <XCircle className="w-5 h-5" />
                <span>Cancel Token</span>
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleCancel}
                  disabled={isLoading}
                  className="px-4 py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition"
                >
                  {isLoading ? 'Cancelling...' : 'Confirm Cancel'}
                </button>
                <button
                  onClick={() => setConfirmCancel(false)}
                  className="px-3 py-3.5 border border-gray-300 text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  Back
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* QR Code Modal Popup */}
      {showQR && (
        <QRTokenModal token={myToken} onClose={() => setShowQR(false)} />
      )}
    </div>
  );
};

export default QueueStatus;
