import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import Header from "../components/layout/header";
import Footer from "../components/layout/Footer";
import authService from "../services/authService";
import "./ResetPasswordPage.css";

const ResetPasswordPage = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        password: "",
        confirmPassword: ""
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setMessage("");

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match");
            setLoading(false);
            return;
        }

        if (formData.password.length < 8) {
            setError("Password must be at least 8 characters");
            setLoading(false);
            return;
        }

        try {
            await authService.resetPassword(token, formData.password);
            setMessage("Password reset successfully! Redirecting to login...");
            setTimeout(() => {
                navigate("/login");
            }, 3000);
        } catch (err) {
            setError(err.message || "Failed to reset password. The link may be invalid or expired.");
            console.error("Reset password error:", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="reset-password-page">
            <Header />
            <div className="reset-password-container">
                <div className="reset-password-card">
                    <div className="reset-password-header">
                        <h2>Set New Password</h2>
                        <p>Please enter your new password below.</p>
                    </div>

                    {message && (
                        <div className="message success-message">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                <polyline points="22 4 12 14.01 9 11.01" />
                            </svg>
                            <span>{message}</span>
                        </div>
                    )}

                    {error && (
                        <div className="message error-message">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="8" x2="12" y2="12" />
                                <line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="reset-password-form">
                        <div className="form-group">
                            <label htmlFor="password">New Password</label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Enter new password"
                                required
                                disabled={loading || message}
                                minLength="8"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="confirmPassword">Confirm Password</label>
                            <input
                                type="password"
                                id="confirmPassword"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Confirm new password"
                                required
                                disabled={loading || message}
                            />
                        </div>

                        <button type="submit" className="submit-btn" disabled={loading || message}>
                            {loading ? (
                                <span className="loading-spinner"></span>
                            ) : (
                                "Reset Password"
                            )}
                        </button>
                    </form>

                    <div className="reset-password-footer">
                        <p>Back to <Link to="/login" className="login-link">Login</Link></p>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default ResetPasswordPage;
