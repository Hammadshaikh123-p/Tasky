import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckSquare, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import "./Auth.css";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            await login(email, password);
            toast.success("Login successful");
            navigate("/dashboard");
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Login failed"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-banner">
                <div className="auth-logo">
                    <CheckSquare size={32} />
                    <span>Tasky.</span>
                </div>

                <div>
                    <h1>Manage work.<br />Achieve more.</h1>
                    <p>
                        Organize tasks, collaborate with your
                        team and stay on top of deadlines.
                    </p>

                    <div className="auth-preview">
                        <p>✓ Design dashboard</p>
                        <p>✓ Develop backend</p>
                        <p>○ Review project</p>
                    </div>
                </div>

                <small>Your productivity starts here.</small>
            </div>

            <div className="auth-content">
                <form className="auth-form" onSubmit={handleSubmit}>
                    <h2>Welcome back!</h2>
                    <p>Sign in to your Tasky account.</p>

                    <label>Email address</label>
                    <input
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label>Password</label>
                    <div className="password-field">
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />

                        <button
                            type="button"
                            aria-label="Toggle password visibility"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>

                    <button
                        className="auth-button"
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Sign in"}
                    </button>

                    <div className="auth-footer">
                        Don't have an account?{" "}
                        <Link to="/register">Sign up</Link>
                    </div>
                </form>
            </div>
        </div>
    );
}