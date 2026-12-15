import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import AuthCard from "../components/auth/AuthCard";
import SocialButtons from "../components/auth/SocialButtons";
import useAuth from "../hooks/useAuth";
import getErrorMessage from "../utils/getErrorMessage";

export default function LoginPage() {
  const { login } = useAuth();
  const [step, setStep] = useState(1); // 1 = email, 2 = password
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const [checking, setChecking] = useState(false);

  async function handleContinue(e) {
    e.preventDefault();
    setError("");
    setChecking(true);
    try {
      const res = await api.post("/auth/check-email", { email: email.trim() });
      if (res.data.data.exists) {
        setStep(2);                                   //known email: ask for the password
      } else {
        // unknown email: go to sign-up and carry the email along
        navigate("/register", { state: { email: email.trim() } });
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setChecking(false);
    }
  }

  function changeEmail() {
    setPassword("");
    setError("");
    setStep(1);
  }

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email.trim(), password, remember);
      // PublicRoute redirects to /boards once user is set
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <AuthCard title="Log in to continue">
      {error && <div className="auth-error">{error}</div>}

      {step === 1 ? (
        <form onSubmit={handleContinue}>
          <label className="auth-label" htmlFor="email">
            Email<span className="req">*</span>
          </label>
          <input id="email" type="email" className="auth-input" placeholder="Enter your email"
            value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />

          <label className="auth-check">
            <input type="checkbox" checked={remember}
              onChange={(e) => setRemember(e.target.checked)} />
            Remember me
            <span className="info-dot"
              title="Stay logged in on this device. Only use on a device you trust.">i</span>
          </label>

          <button className="btn-primary" disabled={checking}>
            {checking ? "Checking..." : "Continue"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleLogin}>
          <div className="auth-email-row">
            <span>{email}</span>
            <button type="button" className="link-btn" onClick={changeEmail}>Change</button>
          </div>

          <label className="auth-label" htmlFor="password">
            Password<span className="req">*</span>
          </label>
          <input id="password" type="password" className="auth-input" placeholder="Enter your password"
            value={password} onChange={(e) => setPassword(e.target.value)} required autoFocus />

          <button className="btn-primary" disabled={submitting}>
            {submitting ? "Logging in..." : "Log in"}
          </button>
        </form>
      )}

      {step === 1 && <SocialButtons passkey heading="Or continue with:" />}

      <div className="auth-links">
        <a href="#" onClick={(e) => e.preventDefault()} title="Not available yet">Can&apos;t log in?</a>
        <span className="dot">•</span>
        <Link to="/register" className="purple">Create an account</Link>
      </div>
    </AuthCard>
  );
}