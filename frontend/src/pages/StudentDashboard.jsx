import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/layout/header";
import Footer from "../components/layout/Footer";
import { useAuth } from "../context/AuthContext";
import eventService from "../services/eventService";
import registrationService from "../services/registrationService";
import feedbackService from "../services/feedbackService";
import "./StudentDashboard.css";

const StudentDashboard = () => {
    const { user, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        eventsRegistered: 0,
        upcomingEvents: 0,
        achievements: 0,
        certificates: 0
    });

    useEffect(() => {
        if (!isAuthenticated) {
            navigate("/student/login");
            return;
        }

        const fetchData = async () => {
            try {
                const response = await eventService.getAllEvents();
                const allEvents = response.data || [];
                setEvents(allEvents.slice(0, 4)); // Show first 4 events
                setStats({
                    eventsRegistered: Math.floor(Math.random() * 10) + 1,
                    upcomingEvents: allEvents.length,
                    achievements: Math.floor(Math.random() * 5),
                    certificates: Math.floor(Math.random() * 3)
                });
            } catch (error) {
                console.error("Error fetching events:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [isAuthenticated, navigate]);

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const [registrations, setRegistrations] = useState([]);
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [selectedEventForFeedback, setSelectedEventForFeedback] = useState(null);
    const [feedbackData, setFeedbackData] = useState({ rating: 5, message: '' });

    // Fetch registrations
    useEffect(() => {
        if (isAuthenticated && user) {
            const fetchRegistrations = async () => {
                try {
                    const res = await registrationService.getUserRegistrations(user._id);
                    if (res.success) {
                        setRegistrations(res.data);
                        console.log('Fetched registrations:', res.data);
                        // Log event dates for debugging
                        res.data.forEach(reg => {
                            if (reg.event) {
                                const eventDate = new Date(reg.event.date);
                                const isPast = eventDate < new Date();
                                console.log(`Event: ${reg.event.title}, Date: ${reg.event.date}, isPast: ${isPast}`);
                            }
                        });
                    }
                } catch (error) {
                    console.error("Error fetching registrations:", error);
                }
            };
            fetchRegistrations();
        }
    }, [isAuthenticated, user]);

    const handleOpenFeedback = (event) => {
        setSelectedEventForFeedback(event);
        setFeedbackData({ rating: 5, message: '' });
        setShowFeedbackModal(true);
    };

    const handleCloseFeedback = () => {
        setShowFeedbackModal(false);
        setSelectedEventForFeedback(null);
    };

    const handleSubmitFeedback = async (e) => {
        e.preventDefault();
        try {
            await feedbackService.submitFeedback({
                eventId: selectedEventForFeedback._id,
                rating: parseInt(feedbackData.rating),
                message: feedbackData.message
            });
            alert("Feedback submitted successfully!");
            handleCloseFeedback();
        } catch (error) {
            alert(error.message || "Failed to submit feedback");
        }
    };

    return (
        <>
            <Header />

            <main className="dashboard student-dashboard">
                {/* Welcome Section */}
                <section className="dashboard-welcome">

                    <div className="container">
                        <div className="welcome-content">
                            <div className="welcome-text">
                                <h1>Welcome back, {user?.name || "Student"}! 👋</h1>
                                <p>Ready to discover new events and grow your skills?</p>
                            </div>
                            <div className="welcome-actions">
                                <Link to="/events" className="btn-primary">Explore Events</Link>
                                <Link to="/achievements" className="btn-secondary">My Achievements</Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Stats Section (Keep as is) */}
                <section className="dashboard-stats">

                    <div className="container">
                        <div className="stats-grid">
                            <div className="stat-card">
                                <div className="stat-icon events">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                        <line x1="16" y1="2" x2="16" y2="6" />
                                        <line x1="8" y1="2" x2="8" y2="6" />
                                        <line x1="3" y1="10" x2="21" y2="10" />
                                    </svg>
                                </div>
                                <div className="stat-info">
                                    <span className="stat-value">{stats.eventsRegistered}</span>
                                    <span className="stat-label">Events Registered</span>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon upcoming">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="12" cy="12" r="10" />
                                        <polyline points="12 6 12 12 16 14" />
                                    </svg>
                                </div>
                                <div className="stat-info">
                                    <span className="stat-value">{stats.upcomingEvents}</span>
                                    <span className="stat-label">Upcoming Events</span>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon achievements">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="12" cy="8" r="6" />
                                        <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
                                    </svg>
                                </div>
                                <div className="stat-info">
                                    <span className="stat-value">{stats.achievements}</span>
                                    <span className="stat-label">Achievements</span>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon certificates">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                        <polyline points="14 2 14 8 20 8" />
                                        <line x1="16" y1="13" x2="8" y2="13" />
                                        <line x1="16" y1="17" x2="8" y2="17" />
                                    </svg>
                                </div>
                                <div className="stat-info">
                                    <span className="stat-value">{stats.certificates}</span>
                                    <span className="stat-label">Certificates</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* My Registered Events Section - NEW */}
                <section className="dashboard-section">
                    <div className="container">
                        <div className="section-header">
                            <h2>My Registered Events</h2>
                        </div>
                        {registrations.length > 0 ? (
                            <div className="events-preview-grid">
                                {registrations
                                    .filter(reg => reg.event && reg.event._id) // Filter out null/deleted events
                                    .map((reg) => {
                                        const event = reg.event;
                                        // Safely check if event date is in the past
                                        const eventDate = event.date ? new Date(event.date) : null;
                                        const isPast = eventDate && eventDate < new Date();

                                        return (
                                            <div key={reg._id} className="event-preview-card">
                                                <div className="event-preview-content">
                                                    <h3>{event.title || 'Untitled Event'}</h3>
                                                    <p>{eventDate ? eventDate.toLocaleDateString() : 'Date TBA'}</p>
                                                    <div className="event-status">
                                                        <span className={`badge ${isPast ? 'badge-secondary' : 'badge-primary'}`}>
                                                            {isPast ? 'Completed' : 'Upcoming'}
                                                        </span>
                                                    </div>
                                                    {isPast && (
                                                        <button
                                                            className="btn btn-outline-primary btn-sm"
                                                            style={{ marginTop: '10px' }}
                                                            onClick={() => handleOpenFeedback(event)}
                                                        >
                                                            Give Feedback
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>
                        ) : (
                            <p>You haven't registered for any events yet.</p>
                        )}
                    </div>
                </section>

                {/* Upcoming Events Section (Keep as is) */}
                <section className="dashboard-section">
                    <div className="container">
                        <div className="section-header">
                            <h2>Recommended Events</h2>
                            <Link to="/events" className="view-all-link">View All</Link>
                        </div>
                        {/* ... (Existing recommended events list) ... */}
                        {loading ? (
                            <p>Loading events...</p>
                        ) : events.length > 0 ? (
                            <div className="events-preview-grid">
                                {events.map((event) => (
                                    <div key={event._id} className="event-preview-card" onClick={() => navigate(`/event/${event._id}`)}>
                                        <div className="event-preview-content">
                                            <h3>{event.title}</h3>
                                            <p>{formatDate(event.date)}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p>No events available.</p>
                        )}
                    </div>
                </section>

                {/* Quick Links Section (Keep as is) */}
                <section className="dashboard-section quick-links-section">
                    <div className="container">
                        <h2>Quick Actions</h2>
                        <div className="quick-links-grid">
                            <Link to="/events" className="quick-link-card"><h3>Browse Events</h3></Link>
                            <Link to="/achievements" className="quick-link-card"><h3>My Achievements</h3></Link>
                            <Link to="/blog" className="quick-link-card"><h3>Read Blog</h3></Link>
                        </div>
                    </div>
                </section>
            </main>

            {/* Feedback Modal */}
            {showFeedbackModal && (
                <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div className="modal-content" style={{ background: 'white', padding: '20px', borderRadius: '8px', maxWidth: '500px', width: '100%' }}>
                        <h2>Feedback for {selectedEventForFeedback?.title}</h2>
                        <form onSubmit={handleSubmitFeedback}>
                            <div className="form-group" style={{ marginBottom: '15px' }}>
                                <label>Rating (1-5)</label>
                                <select
                                    className="form-control"
                                    value={feedbackData.rating}
                                    onChange={(e) => setFeedbackData({ ...feedbackData, rating: e.target.value })}
                                    style={{ width: '100%', padding: '8px' }}
                                >
                                    <option value="5">5 - Excellent</option>
                                    <option value="4">4 - Very Good</option>
                                    <option value="3">3 - Good</option>
                                    <option value="2">2 - Fair</option>
                                    <option value="1">1 - Poor</option>
                                </select>
                            </div>
                            <div className="form-group" style={{ marginBottom: '15px' }}>
                                <label>Comments</label>
                                <textarea
                                    className="form-control"
                                    rows="4"
                                    value={feedbackData.message}
                                    onChange={(e) => setFeedbackData({ ...feedbackData, message: e.target.value })}
                                    required
                                    placeholder="Share your experience..."
                                    style={{ width: '100%', padding: '8px' }}
                                />
                            </div>
                            <div className="modal-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                                <button type="button" className="btn btn-secondary" onClick={handleCloseFeedback}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Submit Feedback</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <Footer />
        </>
    );
};

export default StudentDashboard;
