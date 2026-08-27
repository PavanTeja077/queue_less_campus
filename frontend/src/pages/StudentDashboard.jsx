import { useState, useEffect, useRef } from 'react';
import useAuthStore from '../store/authStore';
import useQueueStore from '../store/queueStore';
import { useNavigate } from 'react-router-dom';
import QueueStatus from '../components/queue/QueueStatus';
import FeedbackModal from '../components/student/FeedbackModal';
import TokenHistoryModal from '../components/student/TokenHistoryModal';
import { io } from 'socket.io-client';
import { 
  Building, 
  Clock, 
  Users, 
  History, 
  Flame, 
  CheckCircle, 
  AlertCircle, 
  MapPin, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  Coffee
} from 'lucide-react';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

const StudentDashboard = () => {
  const { user } = useAuthStore();
  const { 
    services, 
    fetchServices, 
    generateToken, 
    myToken, 
    fetchMyToken,
    isCompleted,
    dismissCompletedToken,
    isLoading,
    error,
    successMessage,
    clearMessages
  } = useQueueStore();
  
  const [selectedPriority, setSelectedPriority] = useState('normal');
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const navigate = useNavigate();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchServices();
    fetchMyToken();

    // Auto clear alerts after 4s
    const timer = setTimeout(() => {
      clearMessages();
    }, 4000);
    return () => clearTimeout(timer);
  }, [user, navigate, fetchServices, fetchMyToken, clearMessages]);

  // Socket.IO: listen for counter status changes to auto-refresh services
  useEffect(() => {
    const socket = io(SOCKET_URL);
    socketRef.current = socket;

    // Join a global campus room to receive all events
    socket.emit('join_queue', 'campus_global');

    socket.on('QUEUE_UPDATED', (data) => {
      // Refresh services whenever counter status changes, tokens generated/completed, etc.
      if (['COUNTER_STATUS_CHANGED', 'TOKEN_GENERATED', 'TOKEN_COMPLETED', 'TOKEN_CANCELLED', 'TOKEN_SKIPPED'].includes(data.action)) {
        fetchServices();
      }
    });

    return () => {
      socket.emit('leave_queue', 'campus_global');
      socket.disconnect();
    };
  }, [fetchServices]);

  const handleJoinQueue = async (serviceId) => {
    await generateToken(serviceId, selectedPriority);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Toast Notifications */}
      {successMessage && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-xl shadow-md flex items-center justify-between animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center space-x-3">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <p className="text-sm font-bold text-green-800">{successMessage}</p>
          </div>
          <button onClick={clearMessages} className="text-xs font-semibold text-green-600 hover:text-green-800">
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl shadow-md flex items-center justify-between animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-sm font-bold text-red-800">{error}</p>
          </div>
          <button onClick={clearMessages} className="text-xs font-semibold text-red-600 hover:text-red-800">
            Dismiss
          </button>
        </div>
      )}

      {/* Top Welcome Header */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-800 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs uppercase font-extrabold tracking-widest text-blue-200 bg-white/10 px-3 py-1 rounded-full">
            Campus Queue Portal
          </span>
          <h1 className="text-3xl sm:text-4xl font-black mt-2">
            Welcome, {user?.name} 👋
          </h1>
          <p className="text-sm sm:text-base text-blue-100 mt-1 max-w-xl">
            Book smart queue tokens for campus facilities, track live progress in real-time, and eliminate physical queues.
          </p>
        </div>

        <button
          onClick={() => setShowHistoryModal(true)}
          className="bg-white/15 hover:bg-white/25 text-white border border-white/20 px-5 py-2.5 rounded-xl font-bold text-sm flex items-center space-x-2 transition backdrop-blur-sm"
        >
          <History className="w-4 h-4" />
          <span>My Token History</span>
        </button>
      </div>

      {/* Conditional View: Service Completed / Active Queue / Available Services */}
      {isCompleted && myToken ? (
        <div className="py-6">
          <FeedbackModal token={myToken} onDismiss={dismissCompletedToken} />
        </div>
      ) : myToken ? (
        <div className="space-y-6">
          <QueueStatus />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Priority Selection Bar */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <div>
                <h4 className="text-sm font-bold text-gray-900">Priority Category</h4>
                <p className="text-xs text-gray-500">Select your queue priority tier</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'normal', label: 'Normal (Student)' },
                { id: 'faculty', label: 'Faculty' },
                { id: 'staff', label: 'Campus Staff' },
                { id: 'emergency', label: 'Emergency / Fast-track' }
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPriority(p.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                    selectedPriority === p.id
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Available Campus Services Grid */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-2xl font-black text-gray-900">Available Campus Services</h3>
                <p className="text-xs text-gray-500">Pick a counter to join its live queue instantly</p>
              </div>
              <button 
                onClick={fetchServices}
                className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-lg"
              >
                Refresh Counters
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services && services.length > 0 ? (
                services.map((service) => (
                  <div 
                    key={service._id} 
                    className={`bg-white rounded-3xl p-6 shadow-sm hover:shadow-xl border transition duration-200 flex flex-col justify-between group ${
                      service.allCountersOnBreak ? 'border-orange-300 opacity-80' : 'border-gray-200'
                    }`}
                  >
                    <div>
                      {/* Header with Peak / Break Indicator */}
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 rounded-2xl font-black flex items-center justify-center text-base ${
                            service.allCountersOnBreak 
                              ? 'bg-orange-100 text-orange-700' 
                              : 'bg-blue-100 text-blue-700'
                          }`}>
                            {service.prefix || 'S'}
                          </div>
                          <div>
                            <h4 className="font-extrabold text-lg text-gray-900 group-hover:text-blue-600 transition">
                              {service.name}
                            </h4>
                            <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3 text-gray-400" />
                              {service.location || 'Main Campus'}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          {service.allCountersOnBreak && (
                            <span className="inline-flex items-center text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-orange-100 text-orange-800">
                              <Coffee className="w-3 h-3 mr-0.5 text-orange-600" /> On Break
                            </span>
                          )}
                          {service.isPeakHour && !service.allCountersOnBreak && (
                            <span className="inline-flex items-center text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                              <Flame className="w-3 h-3 mr-0.5 text-amber-600" /> Peak Hour
                            </span>
                          )}
                        </div>
                      </div>

                      <p className="text-xs text-gray-600 mb-5 leading-relaxed">
                        {service.description}
                      </p>

                      {/* Break Notice Banner */}
                      {service.allCountersOnBreak && (
                        <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 mb-4 flex items-center gap-2">
                          <Coffee className="w-4 h-4 text-orange-500 shrink-0" />
                          <p className="text-xs font-semibold text-orange-700">
                            All counters are currently on break. Queue is paused — please check back shortly.
                          </p>
                        </div>
                      )}

                      {/* Queue Stats Row */}
                      <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-2xl text-center mb-5 border border-slate-100">
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase">Waiting</p>
                          <p className="text-base font-black text-gray-800 mt-0.5">{service.waitingCount ?? 0}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase">Est. Wait</p>
                          <p className="text-base font-black text-indigo-600 mt-0.5">~{service.estimatedWaitMinutes ?? 3}m</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase">Counters</p>
                          <p className={`text-base font-black mt-0.5 ${
                            service.allCountersOnBreak ? 'text-orange-600' : 'text-emerald-600'
                          }`}>
                            {service.allCountersOnBreak 
                              ? 'On Break' 
                              : `${service.activeCounters ?? 1} Active`}
                          </p>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleJoinQueue(service._id)}
                      disabled={isLoading || !service.isActive || service.allCountersOnBreak}
                      className={`w-full font-bold py-3 px-4 rounded-xl flex items-center justify-center space-x-2 transition shadow-md group-hover:shadow-lg ${
                        service.allCountersOnBreak
                          ? 'bg-orange-200 text-orange-700 cursor-not-allowed'
                          : 'bg-blue-600 hover:bg-blue-700 text-white disabled:bg-gray-300'
                      }`}
                    >
                      {service.allCountersOnBreak ? (
                        <>
                          <Coffee className="w-4 h-4" />
                          <span>Counter On Break</span>
                        </>
                      ) : (
                        <>
                          <span>Join Queue</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                ))
              ) : (
                <div className="col-span-3 text-center py-12 text-gray-500 bg-white rounded-2xl border">
                  <Building className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p className="font-bold">No campus services available at the moment.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Token History Modal */}
      {showHistoryModal && (
        <TokenHistoryModal onClose={() => setShowHistoryModal(false)} />
      )}
    </div>
  );
};

export default StudentDashboard;
