
import { useState, useEffect } from "react";
import { ThemeContext } from "./themeContext";

// There are three possible modes:
// light: Always use light theme.
// dark: Always use dark theme.
// system: Follow the operating system preference
const QUERY = "(prefers-color-scheme: dark)";

//localStorage stores data in the browser even after refreshing or closing it
//It retrieves the previously selected theme instead of resetting the application every time it opens
function getInitialMode() {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") {
        return saved;
    } else {
        return "system";
    }
}

export default function ThemeProvider({ children }) {
    //Stores the user's chosen theme
    const [mode, setMode] = useState(getInitialMode); 

    // Apply the theme
    useEffect(() => {
        // Detect system preference
        const media = window.matchMedia(QUERY);

        // What is ACTUALLY shown: light or dark
        function apply() {
            let theme = "light";
            if (mode === "dark") {
                theme = "dark";
            } else if (mode === "system" && media.matches) {
                theme = "dark";
            }

            //Apply theme to the HTML document
            document.documentElement.setAttribute("data-theme", theme);

            // DOM manipulation
            // document.documentElement refers to the HTML root element (<html>)
            // This adds an attribute: <html data-theme="dark"></html>
        }

        apply();
        //Save preference
        localStorage.setItem("theme", mode);

        media.addEventListener("change", apply); // OS changed? re-apply

        //Concept: useEffect cleanup
        //Removes the previous event listener when the effect runs again or the component unmounts
        return () => media.removeEventListener("change", apply); 
    }, [mode]);
    //The effect runs:
    //When ThemeProvider first mounts
    //Whenever mode changes

    return (
        <ThemeContext.Provider 
        value={{ 
            mode, 
            setMode 
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
}