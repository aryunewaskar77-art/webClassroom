import api from './api';

export const submissionService = {
  getByAssignment: async (assignmentId) => {
    const response = await api.get(`/submissions/assignment/${assignmentId}`);
    return response.data;
  },

  create: async (submissionData) => {
    const response = await api.post('/submissions', submissionData);
    return response.data;
  },

  grade: async (id, grade, feedback) => {
    const response = await api.put(`/submissions/${id}/grade`, {
      grade,
      feedback,
    });
    return response.data;
  },
};

