import api from './api';

export const scheduleService = {
    getSchedule: async (classroomId) => {
        const response = await api.get(`/schedules/${classroomId}`);
        return response.data;
    },

    updateSchedule: async (classroomId, scheduleData) => {
        const response = await api.put(`/schedules/${classroomId}`, scheduleData);
        return response.data;
    },
};
