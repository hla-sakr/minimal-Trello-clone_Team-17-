import { useState, useEffect } from "react";
import api from "../api/axios";
import { AuthContext } from "./authContext";

//localStorage keeps the token after a page refresh. 
//Without it, refreshing would log you out.

export default function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); //are we still checking the token?

    //On first load: if a token exists, ask the server who it belongs to
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            //On refresh, user is null for a split second 
            //while /me runs. Without loading,
            //the guard would think you're logged out and kick you to login.
            setLoading(false);
            return;
        }
        //The useEffect on load answers "I have a token, but is it still valid?" by calling GET /auth/me
        api.get("/auth/me")
            .then((res) => setUser(res.data.data))
            .catch(() => localStorage.removeItem("token"))
            .finally(() => setLoading(false));
    }, []);

    async function login(email, password) {
        const res = await api.post("/auth/login", { email, password });
        localStorage.setItem("token", res.data.data.token);
        setUser(res.data.data.user);
    }

    async function register(name, email, password) {
        const res = await api.post("/auth/register", { name, email, password });
        localStorage.setItem("token", res.data.data.token);
        setUser(res.data.data.user);
    }

    function logout() {
        localStorage.removeItem("token");
        setUser(null);
    }

    return (
        // The Provider makes the information available to its children.
        // value specifies what information is shared.
        // children represents the components placed inside the provider.
        <AuthContext.Provider
            value={{ user, setUser, loading, login, register, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}