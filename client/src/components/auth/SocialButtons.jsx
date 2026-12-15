//Component for Google login buttons, used in login and signup pages

//Component from Google's React OAuth library. It displays Google's sign-in interface
import { GoogleLogin } from "@react-oauth/google";

//Gives this component access to googleLogin from AuthProvider
import useAuth from "../../hooks/useAuth";
import "./auth.css";
import googleLogo from "../../../public/google-logo.svg";

//heading: Controls the text displayed above the button.
//onError: A function supplied by the parent component to display an error.
export default function SocialButtons({ heading = "Or continue with:", onError }) {
  const { googleLogin } = useAuth();

  async function handleGoogle(response) {
    try {
      //passes the Google credential to googleLogin
      await googleLogin(response.credential);
    } catch (err) {
      onError?.(err.response?.data?.message || "Google sign-in failed");
    }
  }

  return (
    <>
      <div className="auth-section-title">
        {heading}
      </div>

      <div className="google-btn-wrapper">
        <div className="btn-social" aria-hidden="true">
          <img
            src={googleLogo}
            alt="Google"
            width="20"
            height="20"
          />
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

/*<GoogleLogin
            onSuccess={handleGoogle}
            onError={() => onError?.("Google sign-in failed")}
            width="320"
          />*/
//This is the component from:
//import { GoogleLogin } from "@react-oauth/google";

// Its props are:
// onSuccess:	Function called when Google authentication succeeds.
// onError:	Function called if Google sign-in fails.
// width:	Width of the Google button.