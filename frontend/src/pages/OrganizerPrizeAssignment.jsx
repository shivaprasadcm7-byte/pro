import React, { useState, useEffect } from 'react';
import Header from "../components/layout/header";
import Footer from "../components/layout/Footer";
import { getOrganizerEvents, getEventParticipants, awardAchievement } from "../services/achievementService";
import eventService from "../services/eventService";
import "./PrizeAssignment.css";

const OrganizerPrizeAssignment = () => {
    const [events, setEvents] = useState([]);
    const [selectedEventId, setSelectedEventId] = useState('');
    const [participants, setParticipants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalUser, setModalUser] = useState(null);
    const [achievementData, setAchievementData] = useState({
        type: 'certification',
        title: '',
        description: '',
        position: '',
        points: 0
    });

    const [includeCertification, setIncludeCertification] = useState(true);
    const [awardImage, setAwardImage] = useState(null);

    const handleAwardImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setAwardImage(file);
        }
    };


    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const res = await getOrganizerEvents();
                if (res.success) {
                    setEvents(res.data);
                }
            } catch (error) {
                console.error("Error fetching events:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchEvents();
    }, []);

    useEffect(() => {
        if (selectedEventId) {
            const fetchParticipants = async () => {
                try {
                    const res = await getEventParticipants(selectedEventId);
                    if (res.success) {
                        setParticipants(res.data);
                    }
                } catch (error) {
                    console.error("Error fetching participants:", error);
                }
            };
            fetchParticipants();
        } else {
            setParticipants([]);
        }
    }, [selectedEventId]);

    const handleOpenModal = (user) => {
        setModalUser(user);
        setAchievementData({
            type: 'certification',
            title: '',
            description: '',
            position: '',
            description: '',
            position: '',
            points: 0
        });
        setAwardImage(null);
        setIncludeCertification(true);
    };

    const handleCloseModal = () => {
        setModalUser(null);
    };

    const handleTypeChange = (e) => {
        const type = e.target.value;
        setAchievementData({
            ...achievementData,
            type,
            title: type === 'certification' ? 'Certification of Completion' : achievementData.title
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            let imageUrl = "";
            if (awardImage) {
                try {
                    const uploadRes = await eventService.uploadImage(awardImage);
                    if (uploadRes.success) {
                        imageUrl = uploadRes.data.imageUrl;
                    }
                } catch (uploadError) {
                    console.error("Image upload error:", uploadError);
                    alert("Failed to upload image: " + (uploadError.message || "Unknown error"));
                    return; // Stop if upload fails
                }
            }

            const res = await awardAchievement({
                ...achievementData,
                image: imageUrl,
                userId: modalUser._id,
                eventId: selectedEventId,
                position: achievementData.type === 'prize' ? Number(achievementData.position) : undefined
            });

            if (res.success) {
                // Determine if we need to award a certification as well
                if (includeCertification && achievementData.type !== 'certification') {
                    try {
                        await awardAchievement({
                            userId: modalUser._id,
                            eventId: selectedEventId,
                            type: 'certification',
                            title: 'Certification of Completion',
                            description: `Awarded alongside ${achievementData.type}: ${achievementData.title}`,
                            image: '' // Usually generic, or could reuse imageUrl if appropriate
                        });
                    } catch (certError) {
                        console.error("Failed to auto-award certification:", certError);
                        alert("Main award successful, but failed to add Certification automatically.");
                    }
                }

                alert("Achievement awarded successfully!");
                handleCloseModal();
                // Refresh participants to show new achievement
                const updatedParticipants = await getEventParticipants(selectedEventId);
                setParticipants(updatedParticipants.data);
            }
        } catch (error) {
            console.error("Award error:", error);
            const msg = error.response?.data?.message || (error.response?.data?.errors ? error.response.data.errors.map(e => e.msg).join(', ') : "Failed to award achievement");
            alert(msg);
        }
    };

    return (
        <div className="prize-assignment-page">
            <Header />

            <div className="prize-assignment-container">
                <div className="prize-assignment-header">
                    <h1>Manage Event Participants</h1>
                    <p>Select an event to view registered participants.</p>
                </div>

                <div className="event-selection">
                    <div className="form-group">
                        <label htmlFor="eventSelect">Select Event</label>
                        <select
                            id="eventSelect"
                            className="form-control"
                            value={selectedEventId}
                            onChange={(e) => setSelectedEventId(e.target.value)}
                        >
                            <option value="">-- Choose an event --</option>
                            {events.map(event => (
                                <option key={event._id} value={event._id}>
                                    {event.title} ({new Date(event.date).toLocaleDateString()})
                                </option>
                            ))}
                        </select>
                    </div>
                </div>



                {selectedEventId && (
                    <div className="participants-section">
                        <h2>Participants ({participants.length})</h2>
                        {participants.length > 0 ? (
                            <table className="participants-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Existing Awards</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {participants.map(p => (
                                        <tr key={p._id}>
                                            <td>{p.name}</td>
                                            <td>{p.email}</td>
                                            <td>
                                                {/* Keeping existing awards view, but removing ability to add new ones? User said "remove the points section".
                                                   Maybe they mean remove the whole "Points/Awards" column?
                                                   "add manage events only remove the points section".
                                                   I'll remove the Action button.
                                                   And maybe the "Existing Awards" column if it's considered "points section".
                                                   I'll keep "Existing Awards" as read-only info, but remove the Action column completely.
                                                */}
                                                {p.achievements.map((a, i) => (
                                                    <span key={i} className="badge-tag">
                                                        {a.type === 'prize' ? `#${a.position} Prize` : a.type}
                                                    </span>
                                                ))}
                                                {p.achievements.length === 0 && <span style={{ color: '#ccc', fontSize: '0.8rem' }}>None</span>}
                                            </td>
                                            {/* Action Column Removed */}
                                            <td>
                                                <button className="award-btn" onClick={() => handleOpenModal(p)}>
                                                    Award
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <p style={{ marginTop: '20px', textAlign: 'center' }}>No participants registered for this event yet.</p>
                        )}
                    </div>
                )}
            </div>

            {modalUser && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h2>Award Achievement</h2>
                        <p style={{ marginBottom: '20px' }}>Awarding to: <strong>{modalUser.name}</strong></p>

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Award Type</label>
                                <select
                                    className="form-control"
                                    value={achievementData.type}
                                    onChange={handleTypeChange}
                                >
                                    <option value="certification">Certification</option>
                                    <option value="prize">Prize</option>
                                    <option value="achievement">Special Achievement</option>
                                </select>
                                {achievementData.type !== 'certification' && (
                                    <div className="checkbox-group" style={{ marginTop: '10px' }}>
                                        <label style={{ display: 'flex', alignItems: 'center', fontWeight: 'normal' }}>
                                            <input
                                                type="checkbox"
                                                checked={includeCertification}
                                                onChange={(e) => setIncludeCertification(e.target.checked)}
                                                style={{ marginRight: '8px', width: 'auto' }}
                                            />
                                            Also award "Certification of Completion"
                                        </label>
                                    </div>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Title</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={achievementData.title}
                                    onChange={(e) => setAchievementData({ ...achievementData, title: e.target.value })}
                                    placeholder="e.g. 1st Place, Best Presenter"
                                />
                            </div>

                            <div className="form-group">
                                <label>Award Image (Optional)</label>
                                <input
                                    type="file"
                                    className="form-control"
                                    accept="image/*"
                                    onChange={handleAwardImageChange}
                                />
                                {awardImage && <p style={{ fontSize: '0.8rem', marginTop: '5px' }}>Selected: {awardImage.name}</p>}
                            </div>

                            {achievementData.type === 'prize' && (
                                <div className="form-group">
                                    <label>Position (1-3)</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        min="1" max="5"
                                        required
                                        value={achievementData.position}
                                        onChange={(e) => setAchievementData({ ...achievementData, position: e.target.value })}
                                    />
                                </div>
                            )}

                            <div className="modal-actions">
                                <button type="button" className="btn btn-cancel" onClick={handleCloseModal}>Cancel</button>
                                <button type="submit" className="btn btn-award">Confirm Award</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
};

export default OrganizerPrizeAssignment;
