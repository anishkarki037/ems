import api from './api';

export const holidayService = {
  getAllHolidays: async () => {
    const response = await api.get('/holidays');
    return response.data;
  },

  getHolidaysByDateRange: async (startDate, endDate) => {
    const response = await api.get('/holidays/range', {
      params: { startDate, endDate }
    });
    return response.data;
  },

  createHoliday: async (holidayData) => {
    const response = await api.post('/holidays', holidayData);
    return response.data;
  },

  updateHoliday: async (id, holidayData) => {
    const response = await api.put(`/holidays/${id}`, holidayData);
    return response.data;
  },

  deleteHoliday: async (id) => {
    const response = await api.delete(`/holidays/${id}`);
    return response.data;
  }
};