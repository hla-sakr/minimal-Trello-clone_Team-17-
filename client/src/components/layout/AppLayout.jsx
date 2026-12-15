
import { Outlet } from "react-router-dom";
import Navbar from "../common/Navbar";

export default function AppLayout() {
    return (
        <>
            <Navbar />
            <Outlet />
        </>
    );
}

// Outlet is provided by React Router.

// It means: render the currently selected child page here