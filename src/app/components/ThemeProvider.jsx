"use client";

import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext({
    theme: "light",
    toggleTheme: () => { },
    setTheme: () => { },
});

const STORAGE_KEY = "joinforgood_theme";

function applyThemeToDom(mode) {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (mode === "dark") {
        root.classList.add("dark");
        root.style.colorScheme = "dark";
    } else {
        root.classList.remove("dark");
        root.style.colorScheme = "light";
    }
    root.setAttribute("data-theme", mode);
}

export function ThemeProvider({ children }) {
    const [theme, setThemeState] = useState("light");
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const saved =
            typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
        const initial = saved === "dark" || saved === "light" ? saved : "light";
        setThemeState(initial);
        applyThemeToDom(initial);
        setMounted(true);
    }, []);

    function setTheme(nextTheme) {
        const valid = nextTheme === "dark" ? "dark" : "light";
        setThemeState(valid);
        if (typeof window !== "undefined") {
            localStorage.setItem(STORAGE_KEY, valid);
        }
        applyThemeToDom(valid);
    }

    function toggleTheme() {
        setTheme(theme === "dark" ? "light" : "dark");
    }

    return (
        <ThemeContext.Provider
            value={{
                theme: mounted ? theme : "light",
                toggleTheme,
                setTheme,
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    return useContext(ThemeContext);
}