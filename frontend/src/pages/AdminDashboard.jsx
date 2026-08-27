import { useState, useEffect } from 'react';
import useAuthStore from '../store/authStore';
import useQueueStore from '../store/queueStore';
import { useNavigate } from 'react-router-dom';
import { 
  Building, 
  Users, 
  Clock, 
  CheckCircle, 
  BarChart3, 
  TrendingUp, 
  Plus, 
  Trash2, 
  Download, 
  Layers, 
  Star,
  Flame,
  UserCheck
} from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useAuthStore();
  const { 
    analytics, 
    fetchAnalytics, 
    allUsers, 
    fetchAdminUsers,
    createService,
    deleteService,
    isLoading,
    successMessage,
    error,
    clearMessages
  } = useQueueStore();

  const [activeTab, setActiveTab] = useState('overview');
  const [showAddServiceModal, setShowAddServiceModal] = useState(false);
  const [newServiceData, setNewServiceData] = useState({
    name: '',
    description: '',
    prefix: '',
    location: '',
    operatingHours: '09:00 AM - 05:00 PM',
    averageServiceTime: 3
  });

  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchAnalytics();
    fetchAdminUsers();
  }, [user, navigate, fetchAnalytics, fetchAdminUsers]);

  const handleCreateService = async (e) => {
    e.preventDefault();
    const success = await createService(newServiceData);
    if (success) {
      setShowAddServiceModal(false);
      setNewServiceData({
        name: '',
        description: '',
        prefix: '',
        location: '',
        operatingHours: '09:00 AM - 05:00 PM',
        averageServiceTime: 3
      });
    }
  };

  const handleExportCSV = () => {
    if (!analytics?.servicePerformance) return;
    const headers = 'Service Name,Prefix,Avg Service Time (min),Currently Waiting,Total Served,Rating\n';
    const rows = analytics.servicePerformance.map(s => 
      `"${s.name}","${s.prefix}",${s.averageServiceTimeMinutes},${s.currentlyWaiting},${s.totalServed},${s.rating}`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `queueless_report_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const summary = analytics?.summary || {
    tokensServedToday: 0,
    currentlyWaiting: 0,
    avgWaitTimeMinutes: 0,
    activeCounters: 0,
    totalStudents: 0,
    totalStaff: 0
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Top Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs uppercase font-extrabold tracking-widest text-indigo-400 bg-white/10 px-3 py-1 rounded-full">
            Admin Operations Dashboard
          </span>
          <h1 className="text-3xl font-black mt-2">Campus Queue Management</h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Real-time analytics, peak hour trends, services, and counter assignments.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowAddServiceModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center space-x-1.5 transition shadow"
          >
            <Plus className="w-4 h-4" />
            <span>Add Service</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="bg-gray-800 hover:bg-gray-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center space-x-1.5 transition border border-gray-700"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-gray-200 pb-2">
        {['overview', 'services', 'users'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition ${
              activeTab === tab 
                ? 'bg-blue-600 text-white shadow-sm' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Key Metric Tiles */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between text-blue-600 mb-2">
                <span className="text-xs font-bold text-gray-400 uppercase">Tokens Served Today</span>
                <CheckCircle className="w-5 h-5" />
              </div>
              <p className="text-3xl font-black text-gray-900">{summary.tokensServedToday}</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between text-amber-500 mb-2">
                <span className="text-xs font-bold text-gray-400 uppercase">Currently Waiting</span>
                <Users className="w-5 h-5" />
              </div>
              <p className="text-3xl font-black text-amber-600">{summary.currentlyWaiting}</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between text-indigo-600 mb-2">
                <span className="text-xs font-bold text-gray-400 uppercase">Average Wait Time</span>
                <Clock className="w-5 h-5" />
              </div>
              <p className="text-3xl font-black text-indigo-600">{summary.avgWaitTimeMinutes} min</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between text-emerald-600 mb-2">
                <span className="text-xs font-bold text-gray-400 uppercase">Active Counters</span>
                <Building className="w-5 h-5" />
              </div>
              <p className="text-3xl font-black text-emerald-600">{summary.activeCounters}</p>
            </div>
          </div>

          {/* Service Performance Table */}
          <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm">
            <h3 className="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              <span>Service Performance & Live Wait Analytics</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b text-xs font-bold text-gray-400 uppercase tracking-wider">
                    <th className="pb-3">Service Name</th>
                    <th className="pb-3">Prefix</th>
                    <th className="pb-3">Avg Service Duration</th>
                    <th className="pb-3">Waiting Now</th>
                    <th className="pb-3">Served Today</th>
                    <th className="pb-3">Student Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {analytics?.servicePerformance?.map((srv) => (
                    <tr key={srv.serviceId} className="hover:bg-gray-50/80 transition">
                      <td className="py-4 font-bold text-gray-800">{srv.name}</td>
                      <td className="py-4">
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-800 font-extrabold rounded-md text-xs">
                          {srv.prefix}
                        </span>
                      </td>
                      <td className="py-4 font-semibold text-indigo-600">
                        {srv.averageServiceTimeMinutes} min
                      </td>
                      <td className="py-4 font-bold text-amber-600">
                        {srv.currentlyWaiting}
                      </td>
                      <td className="py-4 font-bold text-emerald-600">
                        {srv.totalServed}
                      </td>
                      <td className="py-4">
                        <span className="inline-flex items-center text-xs font-bold text-yellow-700 bg-yellow-100 px-2.5 py-0.5 rounded-full">
                          <Star className="w-3 h-3 fill-yellow-500 text-yellow-500 mr-1" />
                          {srv.rating} / 5
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Peak Hours Breakdown */}
          <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm">
            <h3 className="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-500" />
              <span>Campus Peak Traffic Hours (Today)</span>
            </h3>

            <div className="grid grid-cols-3 sm:grid-cols-9 gap-2 text-center">
              {analytics?.peakHoursData?.map((item) => (
                <div key={item.time} className={`p-3 rounded-2xl border ${
                  item.count > 3 ? 'bg-amber-50 border-amber-300' : 'bg-gray-50 border-gray-200'
                }`}>
                  <p className="text-[10px] font-bold text-gray-400">{item.time}</p>
                  <p className={`text-xl font-black mt-1 ${item.count > 3 ? 'text-amber-700' : 'text-gray-800'}`}>
                    {item.count}
                  </p>
                  <p className="text-[9px] text-gray-400">tokens</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SERVICES TAB */}
      {activeTab === 'services' && (
        <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-4">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg font-black text-gray-900">Manage Campus Services</h3>
            <button
              onClick={() => setShowAddServiceModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center space-x-1"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Service</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analytics?.servicePerformance?.map((srv) => (
              <div key={srv.serviceId} className="p-5 rounded-2xl border border-gray-200 flex justify-between items-start">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-black flex items-center justify-center text-xs">
                      {srv.prefix}
                    </span>
                    <h4 className="font-extrabold text-base text-gray-900">{srv.name}</h4>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Configured Avg Time: <strong>{srv.averageServiceTimeMinutes} min</strong></p>
                  <p className="text-xs text-gray-500">Status: <strong className="text-green-600">Active</strong></p>
                </div>

                <button
                  onClick={() => deleteService(srv.serviceId)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                  title="Deactivate Service"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-lg font-black text-gray-900 mb-4">Campus Users Directory</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-xs font-bold text-gray-400 uppercase tracking-wider">
                  <th className="pb-3">Name</th>
                  <th className="pb-3">Email</th>
                  <th className="pb-3">Role</th>
                  <th className="pb-3">Joined Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {allUsers?.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-50 transition">
                    <td className="py-3.5 font-bold text-gray-800">{u.name}</td>
                    <td className="py-3.5 text-gray-600">{u.email}</td>
                    <td className="py-3.5">
                      <span className={`text-xs font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                        u.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                        u.role === 'staff' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3.5 text-xs text-gray-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Service Modal */}
      {showAddServiceModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl">
            <h3 className="text-xl font-black text-gray-900 mb-4">Add Campus Facility Service</h3>
            
            <form onSubmit={handleCreateService} className="space-y-4 text-xs font-bold text-gray-700">
              <div>
                <label className="block mb-1">Service Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sports Equipment Counter"
                  value={newServiceData.name}
                  onChange={(e) => setNewServiceData({ ...newServiceData, name: e.target.value })}
                  className="w-full p-2.5 border rounded-xl font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block mb-1">Token Prefix Letter</label>
                <input
                  type="text"
                  maxLength={2}
                  placeholder="e.g. S"
                  value={newServiceData.prefix}
                  onChange={(e) => setNewServiceData({ ...newServiceData, prefix: e.target.value.toUpperCase() })}
                  className="w-full p-2.5 border rounded-xl font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Service details and instructions..."
                  value={newServiceData.description}
                  onChange={(e) => setNewServiceData({ ...newServiceData, description: e.target.value })}
                  className="w-full p-2.5 border rounded-xl font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block mb-1">Location / Room Number</label>
                <input
                  type="text"
                  placeholder="e.g. Ground Floor Gym Block"
                  value={newServiceData.location}
                  onChange={(e) => setNewServiceData({ ...newServiceData, location: e.target.value })}
                  className="w-full p-2.5 border rounded-xl font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block mb-1">Estimated Avg Service Time (Minutes)</label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={newServiceData.averageServiceTime}
                  onChange={(e) => setNewServiceData({ ...newServiceData, averageServiceTime: Number(e.target.value) })}
                  className="w-full p-2.5 border rounded-xl font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex space-x-3 pt-3">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl transition"
                >
                  {isLoading ? 'Creating...' : 'Create Service'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddServiceModal(false)}
                  className="px-4 py-2.5 border border-gray-300 text-gray-600 rounded-xl"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
