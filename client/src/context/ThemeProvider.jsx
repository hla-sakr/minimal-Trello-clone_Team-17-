import { useState, useEffect } from "react";
import { ThemeContext } from "./themeContext";

const QUERY = "(prefers-color-scheme: dark)";

function getInitialMode() {
    const saved = localStorage.getItem("theme");
    return saved === "light" || saved === "dark" || saved === "system" ? saved : "system";
}

export default function ThemeProvider({ children }) {
    const [mode, setMode] = useState(getInitialMode); // what the user CHOSE

    useEffect(() => {
        const media = window.matchMedia(QUERY);

        // What is ACTUALLY shown: light or dark
        function apply() {
            const dark = mode === "dark" || (mode === "system" && media.matches);
            document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
        }

        apply();
        localStorage.setItem("theme", mode);

        media.addEventListener("change", apply); // OS changed? re-apply
        return () => media.removeEventListener("change", apply); // cleanup
    }, [mode]);

    return (
        <ThemeContext.Provider value={{ mode, setMode }}>
            {children}
        </ThemeContext.Provider>
    );
}