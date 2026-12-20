//purpose is to create a reusable layout component for the Login and Signup pages.

import Logo from "../common/Logo";
//CSS containing the logo styles
import "../common/navbar.css";
//Imports the styles used by authentication pages
import "./auth.css";

// This component receives two props:
// - title: The heading displayed inside the card
// - children: The content placed inside the card (It represents whatever you place between the opening and closing tags of a component)
export default function AuthCard({ title, children }) {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo"><Logo size={36} /></div>
        <h1 className="auth-title">{title}</h1>
        {children}
      </div>
    </div>
  );
}

// example:
// <AuthCard title="Create an account">
//   <SignupForm />
// </AuthCard>
// Now children receives <SignupForm />