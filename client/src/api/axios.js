/*Axios is a JavaScript library used to send HTTP requests from your frontend to your backend. */
// this file automatically adds the token to the request header

import axios from "axios";

import { getToken, clearToken } from "../utils/tokenStorage";
import { disconnectSocket } from "./socket";

// 1. Creating an Axios instance
const api = axios.create({
  //Instead of writing the complete backend URL every time you send a request, 
  //you create one configured Axios instance and reuse it throughout the project
  //Then: api.get("/api/auth/me"); Automatically sends a request to:http://localhost:5000/api/auth/me
  baseURL: import.meta.env.VITE_API_URL,
});

//An interceptor is a function that runs automatically before a request is sent or after a response is received

//Runs BEFORE every request: attach the 
//Without an interceptor, you would need to manually attach the token every time you make a protected API request
api.interceptors.request.use((config) => {
  //Checks whether the browser has a saved token
  const token = getToken();
  if (token) {
    //The token is sent in the HTTP Authorization header
    //Authorization: Bearer YOUR_JWT_TOKEN
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

//Runs AFTER every response: if the token is bad, log out
//This interceptor handles responses coming back from the backend
api.interceptors.response.use(
  //If the request succeeds, Axios passes the response to the component that made the request
  (response) => response,

  //If the request fails, this function handles the error
  (error) => {
    //server returns 401 when the token is missing, expired (7 days), or the user was deleted
    //HTTP 401 means Unauthorized
    if (error.response?.status === 401) {
      disconnectSocket();
      clearToken();
      //frontend then clears the token and goes to login if the user is not already there
      if (window.location.pathname !== "/login") {
        //window.location.pathname returns the current URL path, ex: http://localhost:5173/profile
        //The pathname is: /profile
        window.location.href = "/login";
      }
    }
    //It passes the error back to the component that originally made the request
    return Promise.reject(error);
  }
);

export default api;