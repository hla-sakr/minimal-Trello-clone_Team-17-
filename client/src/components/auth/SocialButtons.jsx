//Common component for social login buttons, used in login and signup pages

import "./auth.css";

const PasskeyIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#172B4D"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="8" cy="9" r="4.5" />
    <path d="M11.5 12.5 20 21M16 17l2.5-2.5M13.5 14.5 16 12" />
  </svg>
);

const GoogleIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h5.9a5.04 5.04 0 0 1-2.19 3.31v2.75h3.54c2.07-1.91 3.25-4.72 3.25-8.3z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.54-2.75c-.98.66-2.23 1.06-3.74 1.06-2.87 0-5.3-1.94-6.16-4.54H2.18v2.84A11 11 0 0 0 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.05l3.66 2.84C6.7 7.32 9.13 5.38 12 5.38z" />
  </svg>
);

// const MicrosoftIcon = () => (
//   <svg width="22" height="22" viewBox="0 0 24 24">
//     <rect x="2" y="2" width="9.5" height="9.5" fill="#F25022" />
//     <rect x="12.5" y="2" width="9.5" height="9.5" fill="#7FBA00" />
//     <rect x="2" y="12.5" width="9.5" height="9.5" fill="#00A4EF" />
//     <rect x="12.5" y="12.5" width="9.5" height="9.5" fill="#FFB900" />
//   </svg>
// );

// const AppleIcon = () => (
//   <svg width="22" height="22" viewBox="0 0 24 24" fill="#000">
//     <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
//   </svg>
// );

// const SlackIcon = () => (
//   <svg width="22" height="22" viewBox="0 0 24 24">
//     <rect x="14.5" y="2" width="3" height="8" rx="1.5" fill="#36C5F0" />
//     <rect x="14" y="14.5" width="8" height="3" rx="1.5" fill="#2EB67D" />
//     <rect x="6.5" y="14" width="3" height="8" rx="1.5" fill="#ECB22E" />
//     <rect x="2" y="6.5" width="8" height="3" rx="1.5" fill="#E01E5A" />
//     <circle cx="19.5" cy="5" r="1.7" fill="#36C5F0" />
//     <circle cx="19" cy="19.5" r="1.7" fill="#2EB67D" />
//     <circle cx="4.5" cy="19" r="1.7" fill="#ECB22E" />
//     <circle cx="5" cy="4.5" r="1.7" fill="#E01E5A" />
//   </svg>
// );

function SocialButton({ icon, label }) {
  return (
    <button type="button" className="btn-social" disabled title="Coming soon">
      {icon}
      <span>{label}</span>
    </button>
  );
}

export default function SocialButtons({ heading = "Or continue with:", passkey = false }) {
  return (
    <>
      {passkey && (
        <>
          <div className="auth-section-title">Or login with:</div>
          <SocialButton icon={<PasskeyIcon />} label="Passkey" />
        </>
      )}
      <div className="auth-section-title">{heading}</div>
      <SocialButton icon={<GoogleIcon />} label="Google" />
      {/* <SocialButton icon={<MicrosoftIcon />} label="Microsoft" />
      <SocialButton icon={<AppleIcon />} label="Apple" />
      <SocialButton icon={<SlackIcon />} label="Slack" /> */}
    </>
  );
}