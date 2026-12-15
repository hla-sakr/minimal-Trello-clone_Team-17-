import { useState } from "react";
//Link:	Navigates to another page without reloading
//useNavigate:  Allows programmatic navigation to different routes in the application
import { Link, useNavigate } from "react-router-dom";

//api to make requests to checkemail function/endpoint in backend
import api from "../api/axios";

//components used
import AuthCard from "../components/auth/AuthCard";
import SocialButtons from "../components/auth/SocialButtons";

//Accesses login authentication function from AuthContex
import useAuth from "../hooks/useAuth";
import getErrorMessage from "../utils/getErrorMessage";

export default function LoginPage() {
  //extract the login function
  const { login } = useAuth();
  //Determines which login form is displayed
  const [step, setStep] = useState(1); // 1 = email, 2 = password
  //Stores the entered email
  const [email, setEmail] = useState("");
  //Stores the entered password
  const [password, setPassword] = useState("");
  //Stores the state of the "Remember me" checkbox
  const [remember, setRemember] = useState(false);
  //Stores any error messages to be displayed to the user
  const [error, setError] = useState("");
  //Indicates whether login is in progress
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  //Indicates whether email verification is in progress
  const [checking, setChecking] = useState(false);

  //this function executes when the user submits the first form.
  async function handleContinue(e) {
    e.preventDefault();
    setError("");
    //Indicates that the application is currently checking the emai
    setChecking(true);
    try {
      const res = await api.post("/auth/check-email", { email: email.trim() });
      if (res.data.data.exists) {
        //Changes the step from 1 to 2.
        // React re-renders the page and displays the password form instead of the email form
        setStep(2); //known email: ask for the password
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

  //this function handles the second step
  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      /**Instead of directly sending an API request here, the component calls the login function obtained from useAuth().
      The login function inside AuthProvider is responsible for implementing the actual authentication process */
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
          <input id="email"
            type="email"
            className="auth-input"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus />

          <label className="auth-check">
            <input type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)} />
            Remember me
          </label>

          <button className="btn-primary" disabled={checking}>
            {checking ? "Checking..." : "Continue"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleLogin}>
          <div className="auth-email-row">
            <span>{email}</span>
            <button type="button"
              className="link-btn"
              onClick={changeEmail}>Change</button>
          </div>

          <label className="auth-label" htmlFor="password">
            Password<span className="req">*</span>
          </label>
          <input
            id="password"
            type="password"
            className="auth-input"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoFocus />

          <button className="btn-primary" disabled={submitting}>
            {submitting ? "Logging in..." : "Log in"}
          </button>
        </form>
      )}

      {step === 1 && <SocialButtons passkey heading="Or continue with:" onError={setError} />}

      <div className="auth-links">
        <Link to="/register" className="purple">Create an account</Link>
      </div>
    </AuthCard>
  );
}