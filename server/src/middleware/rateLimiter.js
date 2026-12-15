/*To control how many attempts for user to enter a wrong password or wrong email*/

import rateLimit from "express-rate-limit";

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