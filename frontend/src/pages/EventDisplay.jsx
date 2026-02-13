import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import Header from "../components/layout/header";
import Footer from "../components/layout/Footer";
import eventService from "../services/eventService";
import registrationService from "../services/registrationService";
import feedbackService from "../services/feedbackService";
import "./EventDisplay.css";

const EventDisplay = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    const [event, setEvent] = useState(null);
    const [isRegistered, setIsRegistered] = useState(false);
    const [loading, setLoading] = useState(true);
    const [registering, setRegistering] = useState(false);
    const [error, setError] = useState("");
    const [feedbacks, setFeedbacks] = useState([]);
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [feedbackData, setFeedbackData] = useState({ rating: 5, message: '' });
    const [submittingFeedback, setSubmittingFeedback] = useState(false);

    // Fetch event data
    useEffect(() => {
        const fetchEvent = async () => {
            try {
                setLoading(true);
                const response = await eventService.getEventById(id);
                setEvent(response.data);

                // Check if user is already registered
                if (isAuthenticated) {
                    const regResponse = await registrationService.checkRegistration(id);
                    setIsRegistered(regResponse.isRegistered);
                }
            } catch (err) {
                setError("Failed to load event");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchEvent();
    }, [id, isAuthenticated]);

    const handleRegister = async () => {
        if (!isAuthenticated) {
            navigate("/login");
            return;
        }

        try {
            setRegistering(true);
            if (isRegistered) {
                alert("You are already registered for this event");
            } else {
                await registrationService.registerForEvent(id);
                setIsRegistered(true);
                alert("Successfully registered for the event!");
            }
        } catch (err) {
            alert(err.message || "Failed to register for event");
        } finally {
            setRegistering(false);
        }
    };

    // Fetch feedbacks
    useEffect(() => {
        const fetchFeedbacks = async () => {
            try {
                const response = await feedbackService.getEventFeedback(id);
                if (response.success) {
                    setFeedbacks(response.data || []);
                }
            } catch (err) {
                console.error("Error fetching feedbacks:", err);
            }
        };
        fetchFeedbacks();
    }, [id]);

    // Feedback handlers
    const handleOpenFeedback = () => {
        setFeedbackData({ rating: 5, message: '' });
        setShowFeedbackModal(true);
    };

    const handleCloseFeedback = () => {
        setShowFeedbackModal(false);
    };

    const handleSubmitFeedback = async (e) => {
        e.preventDefault();
        try {
            setSubmittingFeedback(true);
            await feedbackService.submitFeedback({
                eventId: id,
                rating: parseInt(feedbackData.rating),
                message: feedbackData.message
            });
            alert("Feedback submitted successfully!");
            handleCloseFeedback();
            // Refresh feedbacks
            const response = await feedbackService.getEventFeedback(id);
            if (response.success) {
                setFeedbacks(response.data || []);
            }
        } catch (error) {
            alert(error.message || "Failed to submit feedback");
        } finally {
            setSubmittingFeedback(false);
        }
    };

    // Format date
    const formatDate = (dateStr) => {
        if (!dateStr) return 'TBD';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="event-display-page">
                <Header />
                <div className="event-display-container">
                    <div className="event-loading">
                        <div className="loading-spinner"></div>
                        <p>Loading event details...</p>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    if (!event || error) {
        return (
            <div className="event-display-page">
                <Header />
                <div className="event-display-container">
                    <div className="event-error">
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" y1="8" x2="12" y2="12" />
                            <line x1="12" y1="16" x2="12.01" y2="16" />
                        </svg>
                        <h2>Event Not Found</h2>
                        <button onClick={() => navigate("/events")} className="back-btn">
                            Back to Events
                        </button>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="event-display-page">
            <Header />
            <div className="event-display-container">
                <button onClick={() => navigate("/events")} className="back-btn">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M19 12H5" />
                        <path d="M12 19l-7-7 7-7" />
                    </svg>
                    Back to Events
                </button>

                <div className="event-display-content">
                    <div className="event-image-section">
                        {event.image ? (
                            <img src={event.image} alt={event.title} className="event-main-image" />
                        ) : (
                            <div className="event-image-placeholder">
                                <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                    <line x1="16" y1="2" x2="16" y2="6" />
                                    <line x1="8" y1="2" x2="8" y2="6" />
                                    <line x1="3" y1="10" x2="21" y2="10" />
                                </svg>
                            </div>
                        )}
                    </div>

                    <div className="event-info-section">
                        <div className="event-header">
                            <span className="event-category">{event.category || 'Event'}</span>
                            <h1 className="event-title">{event.title}</h1>
                        </div>

                        <div className="event-meta">
                            <div className="meta-item">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                    <line x1="16" y1="2" x2="16" y2="6" />
                                    <line x1="8" y1="2" x2="8" y2="6" />
                                    <line x1="3" y1="10" x2="21" y2="10" />
                                </svg>
                                <span>{formatDate(event.date)}</span>
                            </div>
                            {event.location && (
                                <div className="meta-item">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                        <circle cx="12" cy="10" r="3" />
                                    </svg>
                                    <span>{event.location}</span>
                                </div>
                            )}
                            {event.duration && (
                                <div className="meta-item">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="12" cy="12" r="10" />
                                        <polyline points="12 6 12 12 16 14" />
                                    </svg>
                                    <span>{event.duration}</span>
                                </div>
                            )}
                            {event.capacity && (
                                <div className="meta-item">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                        <circle cx="9" cy="7" r="4" />
                                        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                    </svg>
                                    <span>{event.capacity} capacity</span>
                                </div>
                            )}
                        </div>

                        <div className="event-description">
                            <h2>About This Event</h2>
                            <p>{event.description}</p>
                        </div>

                        {event.prizes && (
                            <div className="event-description" style={{ marginTop: '30px' }}>
                                <h2>Prizes & Rewards</h2>
                                <p style={{ whiteSpace: 'pre-wrap' }}>{event.prizes}</p>
                            </div>
                        )}

                        <div className="event-type-badge">
                            <span className={`type-badge ${event.eventType}`}>
                                {event.eventType === "online" && "🌐 Online Event"}
                                {event.eventType === "offline" && "📍 In-Person Event"}
                                {event.eventType === "hybrid" && "🔄 Hybrid Event"}
                            </span>
                        </div>

                        <div className="event-footer">
                            <div className="event-price-section">
                                <span className="price-label">Price</span>
                                <span className="event-price">{event.price || 'Free'}</span>
                            </div>

                            <button
                                onClick={() => navigate(`/event/${id}/register`)}
                                className={`register-btn ${isRegistered ? "registered" : ""}`}
                                disabled={registering || isRegistered}
                            >
                                {isRegistered ? "✓ Registered" : "Register Now"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Feedback Section */}
                <div className="feedback-section">
                    <div className="container">
                        <h2 className="feedback-title">📝 Event Feedback & Reviews</h2>

                        {/* Show Give Feedback button if eligible */}
                        {isAuthenticated && isRegistered && event && new Date(event.date) < new Date() && (
                            <button
                                className="btn btn-primary give-feedback-btn"
                                onClick={handleOpenFeedback}
                            >
                                Give Feedback
                            </button>
                        )}

                        {/* Feedback List */}
                        <div className="feedbacks-list">
                            {feedbacks.length > 0 ? (
                                feedbacks.map((feedback) => (
                                    <div key={feedback._id} className="feedback-card">
                                        <div className="feedback-header">
                                            <div className="feedback-user">
                                                <div className="user-avatar">
                                                    {feedback.user?.name?.charAt(0).toUpperCase() || 'U'}
                                                </div>
                                                <span className="user-name">{feedback.user?.name || 'Anonymous'}</span>
                                            </div>
                                            <div className="feedback-rating">
                                                {[...Array(5)].map((_, i) => (
                                                    <span key={i} className={i < feedback.rating ? 'star filled' : 'star'}>
                                                        ⭐
                                                    </span>
                                                ))}
                                                <span className="rating-text">({feedback.rating}/5)</span>
                                            </div>
                                        </div>
                                        <p className="feedback-message">{feedback.message}</p>
                                        <span className="feedback-date">
                                            {new Date(feedback.createdAt).toLocaleDateString('en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                                year: 'numeric'
                                            })}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <div className="no-feedback">
                                    <p>No feedback yet. Be the first to share your experience!</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Feedback Modal */}
            {showFeedbackModal && (
                <div className="modal-overlay" onClick={handleCloseFeedback}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2>Submit Feedback for {event?.title}</h2>
                        <form onSubmit={handleSubmitFeedback}>
                            <div className="form-group">
                                <label>Rating (1-5)</label>
                                <select
                                    className="form-control"
                                    value={feedbackData.rating}
                                    onChange={(e) => setFeedbackData({ ...feedbackData, rating: e.target.value })}
                                >
                                    <option value="5">5 - Excellent</option>
                                    <option value="4">4 - Very Good</option>
                                    <option value="3">3 - Good</option>
                                    <option value="2">2 - Fair</option>
                                    <option value="1">1 - Poor</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Comments</label>
                                <textarea
                                    className="form-control"
                                    rows="4"
                                    value={feedbackData.message}
                                    onChange={(e) => setFeedbackData({ ...feedbackData, message: e.target.value })}
                                    required
                                    placeholder="Share your experience..."
                                />
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={handleCloseFeedback}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary" disabled={submittingFeedback}>
                                    {submittingFeedback ? 'Submitting...' : 'Submit Feedback'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
};

export default EventDisplay;
