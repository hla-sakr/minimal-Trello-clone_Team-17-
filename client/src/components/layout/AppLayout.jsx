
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