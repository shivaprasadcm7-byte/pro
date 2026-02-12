import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import registrationService from "../services/registrationService";
import Header from "../components/layout/header";
import Footer from "../components/layout/Footer";

// Actually simpler to just redirect to Login if not auth,
// but prompts says "If they don't have account: Create Account -> Login -> Verify".
// So I will redirect to /login?redirect=/verify-registration/:token

const VerificationPage = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated, loading: authLoading } = useAuth();
    const [verifying, setVerifying] = useState(false);
    const [status, setStatus] = useState("idle"); // idle, verifying, success, error
    const [message, setMessage] = useState("");

    useEffect(() => {
        if (authLoading) return;

        if (!isAuthenticated) {
            // Redirect to login with return url
            // encodeURIComponent ensures the path is treated as a single param
            navigate(`/login?redirect=${encodeURIComponent(`/verify-registration/${token}`)}`);
            return;
        }

        // If authenticated, we will wait for user to click Confirm
        if (isAuthenticated) {
            // Just set status to 'ready'
            setStatus("ready");
        }

    }, [isAuthenticated, authLoading, token, navigate]);

    const handleVerify = async () => {
        setVerifying(true);
        try {
            await registrationService.verifyRegistration(token);
            setStatus("success");
            setMessage("Your participation has been successfully verified! 🎉");
        } catch (err) {
            setStatus("error");
            setMessage(err.message || "Verification failed. The link may be invalid or expired.");
        } finally {
            setVerifying(false);
        }
    };

    if (authLoading || (status === "idle" && !isAuthenticated)) {
        return <div className="loading">Checking authentication...</div>;
    }

    return (
        <div className="verification-page">
            <Header />
            <div style={{
                minHeight: "60vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#f8f9fa"
            }}>
                <div style={{
                    background: "white",
                    padding: "40px",
                    borderRadius: "12px",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                    textAlign: "center",
                    maxWidth: "500px",
                    width: "90%"
                }}>
                    {status === "ready" && (
                        <div>
                            <div style={{ fontSize: "48px", marginBottom: "20px" }}>👋</div>
                            <h2 style={{ marginBottom: "10px" }}>Confirm Participation</h2>
                            <p style={{ color: "#4b5563", marginBottom: "30px" }}>
                                You have been invited to join a team for this event.
                                Click the button below to confirm your participation.
                            </p>
                            <button
                                className="btn btn-primary"
                                onClick={handleVerify}
                                disabled={verifying}
                            >
                                {verifying ? "Verifying..." : "Confirm & Join Team"}
                            </button>
                        </div>
                    )}

                    {status === "verifying" && (
                        <div>
                            <h3>Verifying...</h3>
                            <div className="loading-spinner"></div>
                        </div>
                    )}

                    {status === "success" && (
                        <div>
                            <div style={{ fontSize: "48px", marginBottom: "20px" }}>✅</div>
                            <h2 style={{ color: "#10b981", marginBottom: "10px" }}>Verified!</h2>
                            <p style={{ color: "#4b5563", marginBottom: "30px" }}>{message}</p>
                            <button className="btn btn-primary" onClick={() => navigate("/student/dashboard")}>
                                Go to Dashboard
                            </button>
                        </div>
                    )}

                    {status === "error" && (
                        <div>
                            <div style={{ fontSize: "48px", marginBottom: "20px" }}>❌</div>
                            <h2 style={{ color: "#ef4444", marginBottom: "10px" }}>Verification Failed</h2>
                            <p style={{ color: "#4b5563", marginBottom: "30px" }}>{message}</p>
                            <button className="btn btn-secondary" onClick={() => navigate("/")}>
                                Go Home
                            </button>
                        </div>
                    )}
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default VerificationPage;
