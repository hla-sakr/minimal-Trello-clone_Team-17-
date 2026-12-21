/**This file manages the authentication state of the entire React application. 
 It 
 1. communicates with the backend, 
 2. saves the Trello JWT
 3. remembers the logged-in user
 4. handles logout. 
 Instead of making every page independently check the token and call the backend, you create one central authentication */

import { useState, useEffect } from "react"; //Stores user and loading state, Checks authentication when the app loads
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { AuthContext } from "./authContext";
import { getToken, setToken, clearToken } from "../utils/tokenStorage";
import { disconnectSocket } from "../api/socket";

//children: Represents all components wrapped inside AuthProvider
export default function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); //are we still checking the token?

    const navigate = useNavigate();

    //On first load: if a token exists, ask the server who it belongs to
    //useEffect checking authentication on refresh
    //Runs once when the component mounts
    //Its job is to restore the logged-in user's session after refreshing the browser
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
            .finally(() => setLoading(false)); //loading must stop in both cases
    }, []);

    //API request + updating React state
    // 1. Sends email and password to the backend.
    // 2. Backend validates credentials.
    // 3. Backend returns JWT and user information
    async function login(email, password, remember = true) {
        const res = await api.post("/auth/login", { email, password });
        setToken(res.data.data.token, remember);
        setUser(res.data.data.user);
    }

    //Same as login just send the name extra to create a new account in database
    async function register(name, email, password) {
        const res = await api.post("/auth/register", { name, email, password });
        setToken(res.data.data.token, true);
        setUser(res.data.data.user);
    }

    function logout() {
        disconnectSocket(); //disconnects the current user's Socket.IO connection
        clearToken(); //removes the stored JWT
        setUser(null); //updates React authentication state
        navigate("/login", { replace: true }); //redirects to login
        //replace: true mean?
        // Replaces the current browser history entry instead of adding another one
        // This helps prevent returning to the previous protected page using the Back button
    }

    //Same idea as normal login, but instead of sending email and password:
    // 1. Google provides an identity credential.
    // 2. The frontend sends it to the backend.
    // 3. The backend verifies it.
    // 4. Your backend returns your application's JWT and user.
    async function googleLogin(credential) {
        const res = await api.post("/auth/google", { credential });
        setToken(res.data.data.token, true);
        setUser(res.data.data.user);
    }

    return (
        // The Provider makes the information available to its children
        // value: specifies what information is shared
        // children represents the components placed inside the provider -> "app"

        // The value prop is an object that contains the
        //  1. user state 2. setUser function 3.loading state 3.login 4.register 5.logout functions. 
        // This allows any component that consumes this context to access these values and functions.
        <AuthContext.Provider
            value={{
                user,
                setUser,
                loading,
                login,
                register,
                googleLogin,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}