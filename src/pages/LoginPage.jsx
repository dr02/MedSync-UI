import { useNavigate } from "react-router-dom";
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/authApi';
import { useState } from "react";

export default function LoginPage() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(null)
        setLoading(true)

        try {
            const response = await authApi.login({ email, password })
            const data = response.data

            const jwtToken = data.token || data.jwt || data.accessToken
            if(!jwtToken) {
                throw { message: "Token is missing in login response.", traceId: "N/A" }
            }

            login(jwtToken, {
                username: data.username || email,
                role: data.role || data.roles || "USER",
            });
            navigate("/dashboard")
        } catch(error) {
            setError({
                message: error.message || "Invalid Credentials",
                traceId: error.traceId || "N/A",
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{ maxWidth: "400px", margin: "80px auto", padding: "24px", border: "1px solid #ddd", borderRadius: "8px" }}>
            <h2>MedSync Login</h2>
            
            {error && (
                <div style={{ background: "#fee2e2", color: "#991b1b", padding: "10px", borderRadius: "6px", marginBottom: "16px" }}>
                    <div><strong>Error:</strong> {error.message}</div>
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: "12px" }}>
                    <label style={{display: "block", marginBottom: "4px"}}>Username</label>
                    <input type="text" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}/>
                </div>

                <div style={{ marginBottom: "16px" }}>
                    <label style={{display: "block", marginBottom: "4px"}}>Password</label>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: "100%", padding: "8px", boxSizing: "border-box" }} />
                </div>

                <button type="submit" disabled={loading} style={{ width: "100%", padding: "10px", cursor: "pointer"}}>{loading ? "Signing In..." : "Login"}</button>
            </form>
        </div>
    );
}