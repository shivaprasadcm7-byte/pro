import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Header from "../components/layout/header";
import Footer from "../components/layout/Footer";
import eventService from "../services/eventService";
import registrationService from "../services/registrationService";
import "./EventRegistration.css";

const EventRegistrationPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        teamName: "",
        teamSize: 1, // Default 1 (Individual)
        teamLeader: {
            name: "",
            email: "",
            phone: "",
            college: "",
        },
        teamMembers: [],
    });

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                const response = await eventService.getEventById(id);
                setEvent(response.data);
            } catch (err) {
                setError("Failed to load event details");
            } finally {
                setLoading(false);
            }
        };
        fetchEvent();
    }, [id]);

    // Handle Team Size Change
    const handleTeamSizeChange = (e) => {
        const size = parseInt(e.target.value) || 1;

        // Validate against limit
        if (event?.teamSizeLimit && size > event.teamSizeLimit) {
            // Don't set, just warn? Or clamp?
            // Let's allow typing but specific validation on blur or submit is better UI,
            // but for simplicity let's clamp or just set it and show error later.
            // Or just warn immediately.
        }

        // Dynamic Team Members update
        // If size increases, add empty members. If decreases, slice array.
        // Leader is always included in size. So members array length = size - 1.
        const numberOfMembersNeeded = Math.max(0, size - 1);

        let currentMembers = [...formData.teamMembers];
        if (numberOfMembersNeeded > currentMembers.length) {
            // Add members
            const toAdd = numberOfMembersNeeded - currentMembers.length;
            for (let i = 0; i < toAdd; i++) {
                currentMembers.push({ name: "", email: "" });
            }
        } else if (numberOfMembersNeeded < currentMembers.length) {
            // Remove members
            currentMembers = currentMembers.slice(0, numberOfMembersNeeded);
        }

        setFormData({
            ...formData,
            teamSize: size,
            teamMembers: currentMembers,
        });
    };

    const handleLeaderChange = (e) => {
        setFormData({
            ...formData,
            teamLeader: { ...formData.teamLeader, [e.target.name]: e.target.value },
        });
    };

    const handleMemberChange = (index, field, value) => {
        const updatedMembers = [...formData.teamMembers];
        updatedMembers[index][field] = value;
        setFormData({ ...formData, teamMembers: updatedMembers });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        // Validation
        if (event?.teamSizeLimit && formData.teamSize > event.teamSizeLimit) {
            setError(`Team size cannot exceed ${event.teamSizeLimit}`);
            return;
        }

        // Phone validation (10 digits)
        if (!/^\d{10}$/.test(formData.teamLeader.phone)) {
            setError("Team Leader phone number must be exactly 10 digits");
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.teamLeader.email)) {
            setError("Please enter a valid Team Leader email");
            return;
        }

        // Check all members populated
        for (const m of formData.teamMembers) {
            if (!m.name || !m.email) {
                setError("Please fill in all team member details");
                return;
            }
            if (!emailRegex.test(m.email)) {
                setError(`Invalid email for team member: ${m.name}`);
                return;
            }
        }

        setSubmitting(true);
        try {
            await registrationService.registerForEvent(id, formData);
            setSuccess(true);
        } catch (err) {
            setError(err.message || "Registration failed");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="loading">Loading...</div>;

    if (success) {
        return (
            <div className="registration-page">
                <Header />
                <div className="registration-container">
                    <div className="registration-card success-message">
                        <div className="success-icon">✓</div>
                        <h2>Event Registered Successfully!</h2>
                        <p>A confirmation email has been sent to the Team Leader.</p>
                        <p>Verification emails have been sent to all team members.</p>
                        <button className="btn btn-primary" onClick={() => navigate("/events")}>
                            Browse More Events
                        </button>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="registration-page">
            <Header />
            <div className="registration-container">
                <div className="registration-card">
                    <div className="registration-header">
                        <h2>Register for {event?.title}</h2>
                        <p>Complete the form below to secure your spot</p>
                    </div>

                    {error && <div className="error-message">{error}</div>}

                    <form className="registration-form" onSubmit={handleSubmit}>

                        {/* Team Info */}
                        <div className="form-section">
                            <h3>Team Details</h3>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Team Name *</label>
                                    <input
                                        className="form-control"
                                        placeholder="Enter unique team name"
                                        value={formData.teamName}
                                        onChange={(e) => setFormData({ ...formData, teamName: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Team Size * (Max: {event?.teamSizeLimit})</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        min="1"
                                        max={event?.teamSizeLimit}
                                        value={formData.teamSize}
                                        onChange={handleTeamSizeChange}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Team Leader Info */}
                        <div className="form-section">
                            <h3>Team Leader (You)</h3>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Full Name *</label>
                                    <input
                                        name="name"
                                        className="form-control"
                                        value={formData.teamLeader.name}
                                        onChange={handleLeaderChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Email *</label>
                                    <input
                                        type="email"
                                        name="email"
                                        className="form-control"
                                        value={formData.teamLeader.email}
                                        onChange={handleLeaderChange}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Phone Number (10 digits) *</label>
                                    <input
                                        type="text"
                                        name="phone"
                                        className="form-control"
                                        placeholder="e.g. 9876543210"
                                        maxLength="10"
                                        value={formData.teamLeader.phone}
                                        onChange={handleLeaderChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>College Name *</label>
                                    <input
                                        name="college"
                                        className="form-control"
                                        value={formData.teamLeader.college}
                                        onChange={handleLeaderChange}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Team Members - Dynamic */}
                        {formData.teamMembers.length > 0 && (
                            <div className="form-section">
                                <h3>Team Members ({formData.teamMembers.length})</h3>
                                {formData.teamMembers.map((member, index) => (
                                    <div key={index} className="member-card">
                                        <div className="member-header">Member {index + 1}</div>
                                        <div className="form-row">
                                            <div className="form-group">
                                                <label>Name *</label>
                                                <input
                                                    className="form-control"
                                                    value={member.name}
                                                    onChange={(e) =>
                                                        handleMemberChange(index, "name", e.target.value)
                                                    }
                                                    required
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label>Email *</label>
                                                <input
                                                    type="email"
                                                    className="form-control"
                                                    value={member.email}
                                                    onChange={(e) =>
                                                        handleMemberChange(index, "email", e.target.value)
                                                    }
                                                    required
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <button type="submit" className="submit-btn" disabled={submitting}>
                            {submitting ? "Registering..." : "Submit Registration"}
                        </button>
                    </form>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default EventRegistrationPage;
