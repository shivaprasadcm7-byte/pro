import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/layout/header';
import Footer from '../components/layout/Footer';
import notificationService from '../services/notificationService';
import registrationService from '../services/registrationService';
import './NotificationPage.css';

const NotificationPage = () => {
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const response = await notificationService.getNotifications();
            setNotifications(response.data);
        } catch (err) {
            setError('Failed to load notifications');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const handleMarkAllRead = async () => {
        try {
            await notificationService.markAllAsRead();
            // Update local state
            setNotifications(notifications.map(n => ({ ...n, read: true })));
        } catch (err) {
            console.error(err);
        }
    };

    const handleNotificationClick = async (notification) => {
        // If it's a verification request, don't mark as read or navigate yet
        if (notification.type === 'verification_request') return;

        // Mark as read if unread
        if (!notification.read) {
            try {
                await notificationService.markAsRead(notification._id);
                setNotifications(notifications.map(n =>
                    n._id === notification._id ? { ...n, read: true } : n
                ));
            } catch (err) {
                console.error(err);
            }
        }

        // Navigate if link exists
        if (notification.link) {
            navigate(notification.link);
        }
    };

    const handleConfirmVerification = async (notification, e) => {
        e.stopPropagation(); // Prevent item click
        try {
            if (!notification.metadata?.verificationToken) {
                alert("Invalid verification data");
                return;
            }

            // Call registration service to verify
            // We need to import registrationService if not already
            // Actually let's assume registrationService is available or import it.
            // Wait, I need to import it at top.
            await registrationService.verifyRegistration(notification.metadata.verificationToken);

            // Mark notification as read and maybe update message
            await notificationService.markAsRead(notification._id);
            setNotifications(notifications.map(n =>
                n._id === notification._id ? {
                    ...n,
                    read: true,
                    type: 'info', // Change type to simple info
                    message: n.message.replace('You have been invited', 'You accepted the invitation')
                } : n
            ));
            alert("Successfully verified!");
        } catch (err) {
            alert(err.message || "Verification failed");
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'registration': return <div className="notification-icon icon-registration">📝</div>;
            case 'verification': return <div className="notification-icon icon-verification">✅</div>;
            case 'verification_request': return <div className="notification-icon icon-verification">❓</div>;
            case 'alert': return <div className="notification-icon icon-alert">⚠️</div>;
            default: return <div className="notification-icon icon-verification">ℹ️</div>;
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('en-US', {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        }).format(date);
    };

    return (
        <div className="notification-page">
            <Header />
            <div className="notification-container">
                <div className="notification-header">
                    <h2>Notifications</h2>
                    {notifications.some(n => !n.read) && (
                        <button className="mark-all-read" onClick={handleMarkAllRead}>
                            Mark all as read
                        </button>
                    )}
                </div>

                {loading ? (
                    <div className="loading-spinner"></div>
                ) : error ? (
                    <div className="error-message">{error}</div>
                ) : notifications.length === 0 ? (
                    <div className="empty-notifications">
                        <div className="empty-icon">🔕</div>
                        <h3>No new notifications</h3>
                        <p>We'll notify you when something important happens.</p>
                    </div>
                ) : (
                    <div className="notification-list">
                        {notifications.map(notification => (
                            <div
                                key={notification._id}
                                className={`notification-item ${!notification.read ? 'unread' : ''}`}
                                onClick={() => handleNotificationClick(notification)}
                            >
                                {getIcon(notification.type)}
                                <div className="notification-content">
                                    <p className="notification-text">{notification.message}</p>
                                    <span className="notification-time">{formatDate(notification.createdAt)}</span>

                                    {notification.type === 'verification_request' && !notification.read && (
                                        <div style={{ marginTop: '10px' }}>
                                            <button
                                                onClick={(e) => handleConfirmVerification(notification, e)}
                                                style={{
                                                    backgroundColor: '#4f46e5',
                                                    color: 'white',
                                                    border: 'none',
                                                    padding: '6px 12px',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    fontWeight: '500'
                                                }}
                                            >
                                                Confirm Participation
                                            </button>
                                        </div>
                                    )}
                                </div>
                                {!notification.read && notification.type !== 'verification_request' && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#4f46e5' }}></div>}
                            </div>
                        ))}
                    </div>
                )}
            </div>
            <Footer />
        </div>
    );
};

export default NotificationPage;
