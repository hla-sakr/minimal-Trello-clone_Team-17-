// Route guards. 
// ProtectedRoute: not logged in → /login. 
// PublicRoute: logged in → /boards, so you can't see the login page.

import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

export default function PublicRoute() {
  const { user, loading } = useAuth();
  if (loading)
    return <p>Loading...</p>;
  return user ? <Navigate to="/boards" replace /> : <Outlet />;
}