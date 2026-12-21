//Creates a shared layout for application pages that should display the Navbar

import { Outlet } from "react-router-dom";
import Navbar from "../common/Navbar";
import Sidebar from "./Sidebar";

export default function AppLayout() {
    return (
        <>
            {/* Displays the navigation bar at the top */}
            <Navbar />
            {/* Displays whichever child page matches the current URL */}
            <div className="app-body">
                <Sidebar />
                <main className="app-main">
                    <Outlet />
                </main>
            </div>
        </>
    );
}

