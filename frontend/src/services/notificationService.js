import api from './api';

const notificationService = {
    // Get user notifications
    getNotifications: async () => {
        try {
            const response = await api.get('/notifications');
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    // Mark notification as read
    markAsRead: async (id) => {
        try {
            const response = await api.put(`/notifications/${id}/read`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    // Mark all as read
    markAllAsRead: async () => {
        try {
            const response = await api.put('/notifications/read-all');
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },
};

export default notificationService;
