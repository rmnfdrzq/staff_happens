import { CONFIG } from "../../config";

const API_BASE_URL = CONFIG.API_BASE_URL;

/**
 * Sends a login request to the API with the provided username and password.
 * This function handles the network request, checks for a successful response,
 * and throws an error if authentication fails.
 *
 * @param {string} username The username for login.
 * @param {string} password The password for login.
 * @returns {Promise<Object>} A Promise that resolves with the JSON response from the server if login is successful.
 * @throws {Error} If the login attempt fails (e.g.: incorrect credentials, server error),
 * an error is thrown with a message from the server or a generic "Login failed" message.
 */
export const login = async (username, password) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
    credentials: "include",
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Login failed");
  }
  return response.json();
};

/**
 * Sends a logout request to the API.
 * This asynchronous function handles the network request to log out the current user.
 * It checks for a successful response and throws an error if the logout process fails.
 *
 * @returns {Promise<Object>} A Promise that resolves with the JSON response from the server upon successful logout.
 * @throws {Error} If the logout attempt fails (e.g.: server error), an error with the message "Logout failed" is thrown.
 */
export const logout = async () => {
  const response = await fetch(`${API_BASE_URL}/auth/logout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  });
  if (!response.ok) {
    throw new Error("Logout failed");
  }
  return response.json();
};

/**
 * Sends a request to register a new user on the server.
 * This asynchronous function dispatches user credentials (username and password)
 * to the API's registration endpoint. It handles both successful responses and errors,
 * returning user data upon successful registration or throwing an error otherwise.
 *
 * @param {string} username The username to register.
 * @param {string} password The password for the new user.
 * @returns {Promise<Object>} A Promise that resolves with the JSON response from the server
 * (typically containing information about the registered user, such as their ID and username)
 * upon successful registration.
 * @throws {Error} If the registration request fails (e.g.: username already taken,
 * a server error occurs), an error is thrown with a message from the server or a generic "Signup failed" message.
 */
export const signup = async (username, password) => {
  const response = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
    credentials: "include",
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Signup failed");
  }
  return response.json();
};

/**
 * Sends a request to the API to check the current authentication status of the user.
 * This asynchronous function performs a GET request and returns the authentication
 * status received from the server.
 *
 * @returns {Promise<Object>} A Promise that resolves with the JSON response from the server,
 * typically containing information about the user's authentication status (e.g.: `isAuthenticated: true/false`).
 * @throws {Error} If the request to check authentication status fails, an error with the message
 * "Failed to check authentication status" is thrown.
 */
export const checkAuth = async () => {
  const response = await fetch(`${API_BASE_URL}/auth/check`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  });
  if (!response.ok) {
    throw new Error("Failed to check authentication status");
  }
  return response.json();
};

/**
 * Sends a request to the API to retrieve the game history for a specific user.
 * This asynchronous function performs a GET request to the user's history endpoint,
 * expecting a successful response containing a list of past games.
 *
 * @param {number} userId The ID of the user whose game history is to be fetched.
 * @returns {Promise<Object>} A Promise that resolves with the JSON response from the server,
 * typically an object containing an array of game history entries.
 * @throws {Error} If the request to fetch user history fails (e.g.: user not found,
 * server error), an error with a message from the server or a generic "Failed to fetch user history"
 * message is thrown.
 */
export const getUserHistory = async (userId) => {
  const response = await fetch(`${API_BASE_URL}/user/${userId}/history`, {
    credentials: "include",
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to fetch user history");
  }
  return response.json();
};
