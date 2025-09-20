import api from './api';

export const leaveService = {
  submitLeave: async (leaveData) => {
    const response = await api.post('/leave', leaveData);
    return response.data;
  },

  getLeaveApplications: async (params = {}) => {
    const queryParams = new URLSearchParams();
    if (params.status) queryParams.append('status', params.status);
    if (params.employeeId) queryParams.append('employeeId', params.employeeId);

    const response = await api.get(`/leave?${queryParams.toString()}`);
    return response.data;
  },

  updateLeaveStatus: async (id, statusData) => {
    const response = await api.put(`/leave/${id}/status`, statusData);
    return response.data;
  },

  cancelLeave: async (id) => {
    const response = await api.delete(`/leave/${id}`);
    return response.data;
  }
};