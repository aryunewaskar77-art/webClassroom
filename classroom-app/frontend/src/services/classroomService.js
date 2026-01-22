import api from './api';

export const classroomService = {
  getAll: async () => {
    const response = await api.get('/classrooms');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/classrooms/${id}`);
    return response.data;
  },

  create: async (classroomData) => {
    const response = await api.post('/classrooms', classroomData);
    return response.data;
  },

  update: async (id, classroomData) => {
    const response = await api.put(`/classrooms/${id}`, classroomData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/classrooms/${id}`);
    return response.data;
  },

  join: async (classCode) => {
    const response = await api.post('/classrooms/join', { classCode });
    return response.data;
  },
};

