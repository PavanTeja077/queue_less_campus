import { useEffect } from 'react';
import { X, History, CheckCircle, XCircle, Clock, ArrowRight } from 'lucide-react';
import useQueueStore from '../../store/queueStore';

const TokenHistoryModal = ({ onClose }) => {
  const { history, fetchHistory } = useQueueStore();

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return <span className="inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" /> Served</span>;
      case 'serving':
        return <span className="inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 animate-pulse"><Clock className="w-3 h-3 mr-1" /> Serving</span>;
      case 'waiting':
        return <span className="inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full bg-yellow-100 text-yellow-800"><Clock className="w-3 h-3 mr-1" /> Waiting</span>;
      case 'cancelled':
        return <span className="inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700"><XCircle className="w-3 h-3 mr-1" /> Cancelled</span>;
      case 'skipped':
        return <span className="inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full bg-red-100 text-red-700"><XCircle className="w-3 h-3 mr-1" /> Skipped</span>;
      default:
        return <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600">{status}</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 relative flex flex-col max-h-[85vh] animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center pb-4 border-b border-gray-100">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Token History</h3>
              <p className="text-xs text-gray-500">Your past campus queue tokens</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {history && history.length > 0 ? (
            history.map((t) => (
              <div 
                key={t._id}
                className="p-4 rounded-xl border border-gray-200 hover:border-blue-300 transition bg-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center space-x-3 mb-1">
                    <span className="text-xl font-black text-blue-700">{t.tokenNumber}</span>
                    {getStatusBadge(t.status)}
                    {t.priority && t.priority !== 'normal' && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full">
                        {t.priority}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-gray-800">{t.serviceId?.name || 'Campus Service'}</p>
                  <p className="text-xs text-gray-500">{t.serviceId?.location || 'Main Campus'}</p>
                </div>

                <div className="text-left sm:text-right text-xs text-gray-500 space-y-1">
                  <p>Created: {new Date(t.createdAt).toLocaleDateString()} {new Date(t.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  {t.completedAt && (
                    <p className="text-green-600 font-medium">
                      Completed: {new Date(t.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  )}
                  {t.serviceTimeSeconds > 0 && (
                    <p className="text-gray-400">Duration: {Math.round(t.serviceTimeSeconds / 60)} min</p>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-gray-500">
              <History className="w-12 h-12 mx-auto text-gray-300 mb-2" />
              <p className="font-medium">No token history found</p>
              <p className="text-xs text-gray-400">Your generated tokens will appear here.</p>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-gray-100">
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium rounded-xl transition"
          >
            Close History
          </button>
        </div>
      </div>
    </div>
  );
};

export default TokenHistoryModal;
