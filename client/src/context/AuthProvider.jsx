/**This file manages the authentication state of the entire React application. 
 It communicates with the backend, saves the Trello JWT, remembers the logged-in user, and handles logout. 
 Instead of making every page independently check the token and call the backend, you create one central authentication manager: AuthProvider*/

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { AuthContext } from "./authContext";
import { getToken, setToken, clearToken } from "../utils/tokenStorage";
import { disconnectSocket } from "../api/socket";

//localStorage keeps the token after a page refresh. 
//Without it, refreshing would log you out.

export default function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); //are we still checking the token?

    const navigate = useNavigate();

    //On first load: if a token exists, ask the server who it belongs to
    //useEffect checking authentication on refresh
    useEffect(() => {
        const token = getToken();
        if (!token) {
            //On refresh, user is null for a split second 
            //while /me runs Without loading,
            //the guard would think you're logged out and kick you to login.
            setLoading(false);
            return;
        }
        //The useEffect on load answers "I have a token, but is it still valid?" by calling GET /auth/me
        api.get("/auth/me")
            .then((res) => setUser(res.data.data))
            .catch(() => clearToken()) //if auth/ me returned Token expired, Token is invalid., User no longer exists.
            .finally(() => setLoading(false));
    }, []);

    async function login(email, password, remember = true) {
        const res = await api.post("/auth/login", { email, password });
        setToken(res.data.data.token, remember);
        setUser(res.data.data.user);
    }

    async function register(name, email, password) {
        const res = await api.post("/auth/register", { name, email, password });
        setToken(res.data.data.token, true);
        setUser(res.data.data.user);
    }

    function logout() {
        disconnectSocket();   //close the old user's socket
        clearToken();
        setUser(null);
        navigate("/login", { replace: true });
    }

    async function googleLogin(credential) {
        const res = await api.post("/auth/google", { credential });
        setToken(res.data.data.token, true);
        setUser(res.data.data.user);
    }

    return (
        // The Provider makes the information available to its children
        // value specifies what information is shared
        // children represents the components placed inside the provider -> app

        // The value prop is an object that contains the
        //  1. user state 2. setUser function 3.loading state 3.login 4.register 5.logout functions. 
        // This allows any component that consumes this context to access these values and functions.
        <AuthContext.Provider
            value={{ user, setUser, loading, login, register, googleLogin, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}