/**
 * identical to useAuth
 * The difference is that it accesses ThemeContext instead of AuthContext
 */

import { useContext } from "react";
import { ThemeContext } from "../context/themeContext";

export default function useTheme() {
    //retrives values come from: <ThemeContext.Provider value={{ mode, setMode }}></ThemeContext.Provider>
    const ctx = useContext(ThemeContext);
    if (!ctx) 
        throw new Error("useTheme must be used inside <ThemeProvider>");
    return ctx;
}