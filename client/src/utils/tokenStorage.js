/*The remember me check button in the login form*/

// A token in localStorage survives closing the browser. A token in sessionStorage disappears when the tab or browser closes. 
// So:
// Checked → localStorage (stay logged in)
// Unchecked → sessionStorage (logged out when you close the browser)

const KEY = "token";

export function getToken() {
    return localStorage.getItem(KEY) || sessionStorage.getItem(KEY);
}

export function setToken(token, remember = true) {
    clearToken(); //never keep two copies
    (remember ? localStorage : sessionStorage).setItem(KEY, token);
}

export function clearToken() {
    localStorage.removeItem(KEY);
    sessionStorage.removeItem(KEY);
}