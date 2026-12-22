/*To control how many attempts for user to enter a wrong password or wrong email*/

import rateLimit from "express-rate-limit";

// Instead of manually writing code to count requests, we use the express-rate-limit library.

// It handles:
// - Tracking requests by IP
// - Maintaining request counts
// - Managing time windows
// - Rejecting requests that exceed the limit
// - Sending rate-limit headers
// - Returning a configurable error response

export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,//15 minutes
    limit: 10,//10 tries per IP
    skipSuccessfulRequests: true, //only failed logins count
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many attempts. Try again in 15 minutes." },
});

export const emailCheckLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30, // 30 checks per IP per 15 minutes
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many attempts. Try again later." },
});