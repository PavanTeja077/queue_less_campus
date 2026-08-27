import { create } from 'zustand';
import { api } from './authStore';

const useQueueStore = create((set, get) => ({
  services: [],
  myToken: null,
  peopleAhead: 0,
  eta: { estimatedMinutes: 1, averageServiceTime: 3, activeCounters: 1, morningAvg: 3, afternoonAvg: 3 },
  currentServing: null,
  isCompleted: false,
  staffQueue: { 
    waitingTokens: [], 
    currentToken: null, 
    counter: null, 
    stats: { tokensServedToday: 0, averageServiceTimeMinutes: 3, currentQueueLength: 0 },
    allCounters: [],
    allServices: []
  },
  history: [],
  analytics: null,
  allUsers: [],
  allCounters: [],
  isLoading: false,
  error: null,
  successMessage: null,

  clearMessages: () => set({ error: null, successMessage: null }),

  fetchServices: async () => {
    try {
      const response = await api.get('/services');
      set({ services: response.data });
    } catch (error) {
      // Don't set error state — this is a background refresh, not a user action
      console.error('fetchServices error:', error);
    }
  },

  generateToken: async (serviceId, priority = 'normal') => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/tokens', { serviceId, priority });
      set({ 
        myToken: response.data.token,
        peopleAhead: response.data.peopleAhead || 0,
        eta: response.data.eta || { estimatedMinutes: 1, averageServiceTime: 3, activeCounters: 1 },
        isCompleted: false,
        isLoading: false,
        error: null,
        successMessage: `Token ${response.data.token?.tokenNumber} generated successfully!`
      });
      return true;
    } catch (error) {
      set({ 
        error: error.response?.data?.message || 'Failed to generate token', 
        isLoading: false 
      });
      return false;
    }
  },

  fetchMyToken: async () => {
    try {
      const response = await api.get('/tokens/my');
      set({ 
        myToken: response.data.token, 
        peopleAhead: response.data.peopleAhead ?? 0,
        eta: response.data.eta || { estimatedMinutes: 1, averageServiceTime: 3, activeCounters: 1 },
        currentServing: response.data.currentServing,
        isCompleted: Boolean(response.data.isCompleted),
        error: null
      });
    } catch (error) {
      set({ myToken: null, peopleAhead: 0, isCompleted: false, error: null });
    }
  },

  cancelMyToken: async (tokenId) => {
    set({ isLoading: true, error: null });
    try {
      await api.patch(`/tokens/${tokenId}/cancel`);
      set({ 
        myToken: null, 
        peopleAhead: 0, 
        isCompleted: false,
        isLoading: false,
        successMessage: 'Token cancelled successfully.' 
      });
      await get().fetchServices();
      return true;
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to cancel token', isLoading: false });
      return false;
    }
  },

  dismissCompletedToken: () => {
    set({ myToken: null, isCompleted: false });
  },

  fetchHistory: async () => {
    try {
      const response = await api.get('/tokens/history');
      set({ history: response.data });
    } catch (error) {
      console.error('History fetch error:', error);
    }
  },

  submitFeedback: async (tokenId, rating, comment) => {
    set({ isLoading: true, error: null });
    try {
      await api.post('/feedback', { tokenId, rating, comment });
      set({ 
        isLoading: false, 
        successMessage: 'Thank you for your rating!',
        myToken: null,
        isCompleted: false 
      });
      return true;
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to submit feedback', isLoading: false });
      return false;
    }
  },

  // Staff Actions
  fetchStaffQueue: async () => {
    try {
      const response = await api.get('/staff/queue');
      set({ staffQueue: response.data });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to fetch staff queue' });
    }
  },

  callNextToken: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/staff/next');
      await get().fetchStaffQueue();
      set({ 
        isLoading: false,
        successMessage: `Calling Token ${response.data.tokenNumber}`
      });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to call next token', isLoading: false });
    }
  },

  completeToken: async (tokenId) => {
    set({ isLoading: true, error: null });
    try {
      await api.patch(`/staff/token/${tokenId}/complete`);
      await get().fetchStaffQueue();
      set({ 
        isLoading: false,
        successMessage: 'Token marked completed.'
      });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to complete token', isLoading: false });
    }
  },

  skipToken: async (tokenId) => {
    set({ isLoading: true, error: null });
    try {
      await api.patch(`/staff/token/${tokenId}/skip`);
      await get().fetchStaffQueue();
      set({ 
        isLoading: false,
        successMessage: 'Token marked as skipped.'
      });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to skip token', isLoading: false });
    }
  },

  recallToken: async (tokenId) => {
    set({ isLoading: true, error: null });
    try {
      await api.patch(`/staff/token/${tokenId}/recall`);
      await get().fetchStaffQueue();
      set({ 
        isLoading: false,
        successMessage: 'Token recalled.'
      });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to recall token', isLoading: false });
    }
  },

  toggleCounterBreak: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.patch('/staff/counter/break');
      await get().fetchStaffQueue();
      set({ 
        isLoading: false,
        successMessage: `Counter status changed to ${response.data.status.toUpperCase()}`
      });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to toggle break', isLoading: false });
    }
  },

  switchCounter: async (counterId) => {
    set({ isLoading: true, error: null });
    try {
      await api.post('/staff/counter/select', { counterId });
      await get().fetchStaffQueue();
      set({ isLoading: false, successMessage: 'Counter switched successfully.' });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to switch counter', isLoading: false });
    }
  },

  // Admin Actions
  fetchAnalytics: async () => {
    try {
      const response = await api.get('/analytics/dashboard');
      set({ analytics: response.data });
    } catch (error) {
      console.error('Analytics fetch error:', error);
    }
  },

  fetchAdminUsers: async () => {
    try {
      const response = await api.get('/analytics/users');
      set({ allUsers: response.data });
    } catch (error) {
      console.error('Admin users fetch error:', error);
    }
  },

  createService: async (serviceData) => {
    set({ isLoading: true, error: null });
    try {
      await api.post('/services', serviceData);
      await get().fetchServices();
      await get().fetchAnalytics();
      set({ isLoading: false, successMessage: 'New service created successfully!' });
      return true;
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to create service', isLoading: false });
      return false;
    }
  },

  deleteService: async (serviceId) => {
    set({ isLoading: true, error: null });
    try {
      await api.delete(`/services/${serviceId}`);
      await get().fetchServices();
      await get().fetchAnalytics();
      set({ isLoading: false, successMessage: 'Service removed.' });
      return true;
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to delete service', isLoading: false });
      return false;
    }
  }
}));

export default useQueueStore;
