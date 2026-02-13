import { useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/layout/header";
import Footer from "../components/layout/Footer";
import authService from "../services/authService";
import { useAuth } from "../context/AuthContext";
import "./ForgotPasswordPage.css";

const ForgotPasswordPage = () => {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const { isAuthenticated } = useAuth(); // Assuming isAuthenticated is consistent naming

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setMessage("");

        try {
            const response = await authService.requestPasswordReset(email);
            setMessage(response.message || "If an account with that email exists, a password reset link has been sent.");
            setEmail(""); // Clear email on success
        } catch (err) {
            setError(err.message || "Failed to request password reset. Please try again.");
            console.error("Forgot password error:", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="forgot-password-page">
            <Header />
            <div className="forgot-password-container">
                <div className="forgot-password-card">
                    <div className="forgot-password-header">
                        <h2>Reset Password</h2>
                        <p>Enter your email address to receive a password reset link.</p>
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

                    <form onSubmit={handleSubmit} className="forgot-password-form">
                        <div className="form-group">
                            <label htmlFor="email">Email Address</label>
                            <input
                                type="email"
                                id="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                                required
                                disabled={loading}
                            />
                        </div>

                        <button type="submit" className="submit-btn" disabled={loading}>
                            {loading ? (
                                <span className="loading-spinner"></span>
                            ) : (
                                "Send Reset Link"
                            )}
                        </button>
                    </form>

                    <div className="forgot-password-footer">
                        <p>Remember your password? <Link to="/login" className="login-link">Log in</Link></p>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default ForgotPasswordPage;
