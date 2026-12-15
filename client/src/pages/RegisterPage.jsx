import { useState } from "react";
//Link:	Navigates to another page without reloading
//useLocation:	Retrieves information passed through React Router navigation.
import { Link, useLocation } from "react-router-dom";

//components used
import AuthCard from "../components/auth/AuthCard";
import SocialButtons from "../components/auth/SocialButtons";

//Accesses register authentication function from AuthContex
import useAuth from "../hooks/useAuth";
import getErrorMessage from "../utils/getErrorMessage";

//This is frontend validation
//backend should also validate passwords because users can bypass frontend validation
function checkPassword(p) {
  if (p.length < 8) 
    return "Password must be at least 8 characters";
  if (!/[A-Za-z]/.test(p) || !/\d/.test(p)) 
    return "Password must include a letter and a number";
  return "";
}

export default function RegisterPage() {
  const { register } = useAuth();
  const [name, setName] = useState("");

  const location = useLocation();
  //If the user was redirected from the login page with an email, pre-fill the email field
  const [email, setEmail] = useState(location.state?.email || "");

  //Tracks the entered password
  const [password, setPassword] = useState("");
  //Tracks any error messages to be displayed to the user
  const [error, setError] = useState("");
  //Tracks whether registration is in progress
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {

    //preventDefault() prevents the browser from reloading the page when the form is submitted
    e.preventDefault();

    //frontend validation for password
    const pwError = checkPassword(password);
    if (pwError)
      return setError(pwError);

    setError("");
    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <AuthCard title="Sign up for your account">
      {error && <div className="auth-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <label className="auth-label" htmlFor="name">Full name</label>
        <input 
          id="name" 
          className="auth-input" 
          placeholder="Enter full name" 
          maxLength={50}
          value={name} 
          onChange={(e) => setName(e.target.value)} 
          required />

        <label className="auth-label" htmlFor="email">Email</label>
        <input 
          id="email" 
          type="email" 
          className="auth-input" 
          placeholder="Enter your email"
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
          required />

        <label className="auth-label" htmlFor="password">Password</label>
        <input 
          id="password" 
          type="password" 
          className="auth-input"
          placeholder="At least 8 characters, a letter and a number"
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          required />

        <button className="btn-primary" disabled={submitting}>
          {submitting ? "Creating account..." : "Sign up"}
        </button>
      </form>

      <SocialButtons heading="Or sign up with:" onError={setError} />

      <div className="auth-links">
        <Link to="/login">Already have an account? Log in</Link>
      </div>
    </AuthCard>
  );
}