/* if someone tries to visit: http://localhost:5173/profile
But they haven't logged in. We don't want them to access the profile page.
We need something that checks whether the user is authenticated before displaying certain pages.
That's the job of ProtectedRoute */

import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

export default function ProtectedRoute() {
  //Checking authentication
  const { user, loading } = useAuth();

  if (loading) {
    return <p>Loading...</p>;
  }

  //!user means the user doesn't exist (is null or undefined)
  if (!user) {
    //Don't display the requested page, Redirect them to Login.
    return <Navigate to="/login" replace />;
  }

  //Displaying the requested page
  return <Outlet />;
}