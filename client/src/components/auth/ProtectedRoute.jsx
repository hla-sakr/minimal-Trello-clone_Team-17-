/* if someone tries to visit: http://localhost:5173/profile
But they haven't logged in. We don't want them to access the profile page.
We need something that checks whether the user is authenticated before displaying certain pages.
That's the job of ProtectedRoute */

import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <p>Loading...</p>;
  }

  //Navigate is provided by React Router, It redirects the user to the login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}