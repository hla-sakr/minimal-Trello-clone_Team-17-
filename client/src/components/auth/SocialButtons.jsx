//Displays the Google login button and handles the Google authentication process

//Component from Google's React OAuth library
//provides the Google authentication button
import { GoogleLogin } from "@react-oauth/google";

//Gives this component access to googleLogin from AuthProvider
import useAuth from "../../hooks/useAuth";
import "./auth.css";
import googleLogo from "../../../public/google-logo.svg";

//heading: Controls the text displayed above the button
//onError: A function supplied by the parent component to display an error
export default function SocialButtons({ heading = "Or continue with:", onError }) {
  const { googleLogin } = useAuth();

  //This function runs when Google authentication succeeds
  async function handleGoogle(response) {
    try {
      //passes the Google credential to googleLogin
      //pass the Google ID token to googleLogin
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

      {/* Google button design */}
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

// there are two layers:
// 1. A custom button appearance (btn-social)
// 2. The actual Google Login component (GoogleLogin)
// The CSS positions the real Google button over the custom 
// appearance so the user sees your designed button but interacts with Google's authentication component.