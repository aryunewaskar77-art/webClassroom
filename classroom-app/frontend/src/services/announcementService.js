import api from './api';

export const announcementService = {
  getByClassroom: async (classroomId) => {
    const response = await api.get(`/announcements/classroom/${classroomId}`);
    return response.data;
  },

  create: async (announcementData) => {
    const response = await api.post('/announcements', announcementData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/announcements/${id}`);
    return response.data;
  },
};

