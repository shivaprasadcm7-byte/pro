import api from './api';

const feedbackService = {
    // Submit feedback
    submitFeedback: async (feedbackData) => {
        try {
            const response = await api.post('/feedback', feedbackData);
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    // Get feedback for an event
    getEventFeedback: async (eventId) => {
        try {
            const response = await api.get(`/feedback/event/${eventId}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    }
};

export default feedbackService;
