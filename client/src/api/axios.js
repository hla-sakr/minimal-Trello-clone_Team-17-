/*Axios is a JavaScript library used to send HTTP requests from your frontend to your backend. */
// this file automatically adds the token to the request header

import axios from "axios";

import { getToken, clearToken } from "../utils/tokenStorage";
import { disconnectSocket } from "./socket";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

//Runs BEFORE every request: attach the token
api.interceptors.request.use((config) => {
  //Checks whether the browser has a saved token
  const token = getToken();
  if (token)
    config.headers.Authorization = `Bearer ${token}`;
  return config;
});

//Runs AFTER every response: if the token is bad, log out
api.interceptors.response.use(
  (response) => response,
  (error) => {
    //server returns 401 when the token is missing, expired (7 days), or the user was deleted.
    if (error.response?.status === 401) {
      disconnectSocket();
      clearToken();
      //frontend then clears the token and goes to login if the user is not already there.
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;