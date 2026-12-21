//Creates a shared layout for application pages that should display the Navbar

import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../common/Navbar";
import Sidebar from "./Sidebar";

export default function AppLayout() {
    const { pathname } = useLocation();

    // Hide the workspace sidebar only on an individual board page
    const isBoardDetail = /^\/boards\/[^/]+$/.test(pathname);

    return (
        <>
            {/* Displays the navigation bar at the top */}
            <Navbar />
            {/* Displays whichever child page matches the current URL */}
            <div className={`app-body ${isBoardDetail ? "app-body-board" : ""}`}>
                {!isBoardDetail && <Sidebar />}

                <main className="app-main">
                    <Outlet />
                </main>
            </div>
        </>
    );
}

