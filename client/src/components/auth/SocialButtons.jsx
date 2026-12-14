//Common component for social login buttons, used in login and signup pages

// Common component for social login buttons, used in login and signup pages
import { GoogleLogin } from "@react-oauth/google";
import useAuth from "../../hooks/useAuth";
import "./auth.css";
import googleLogo from "../../../public/google-logo.svg";

export default function SocialButtons({ heading = "Or continue with:", onError }) {
  const { googleLogin } = useAuth();

  async function handleGoogle(response) {
    try {
      await googleLogin(response.credential);
    } catch (err) {
      onError?.(err.response?.data?.message || "Google sign-in failed");
    }
  }

  return (
    <>
      <div className="auth-section-title">{heading}</div>

      <div className="google-btn-wrapper">
        <div className="btn-social" aria-hidden="true">
          <img src={googleLogo} alt="Google" width="20" height="20" />
          <span>Google</span>
        </div>

        <div className="google-btn-overlay">
          <GoogleLogin
            onSuccess={handleGoogle}
            onError={() => onError?.("Google sign-in failed")}
            width="320"
          />
        </div>
      </div>
    </>
  );
}