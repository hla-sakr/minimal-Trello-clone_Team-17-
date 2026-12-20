//Creates a shared layout for application pages that should display the Navbar

import { Outlet } from "react-router-dom";
import Navbar from "../common/Navbar";

export default function AppLayout() {
    return (
        <>
            {/* Displays the navigation bar at the top */}
            <Navbar />
            {/* Displays whichever child page matches the current URL */}
            <Outlet />
        </>
    );
}

