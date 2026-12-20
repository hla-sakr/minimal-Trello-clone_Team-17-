// Route guards. 
// PublicRoute: logged in → /boards, so you can't see the login page.

import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

export default function PublicRoute() {
  //Get authentication information
  const { user, loading } = useAuth();
  if (loading)
  {
    return <p>Loading...</p>;
  }

  //!user means the user doesn't exist (is null or undefined)
  if (!user) {
    //Don't display the requested page, Redirect them to Login.
    return <Navigate to="/boards" replace />;
  }

  //Displaying the requested page
  return <Outlet />;
}