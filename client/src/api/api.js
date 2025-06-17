const API_BASE_URL = "http://localhost:5000/api";

export const login = async (username, password) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Login failed");
  }
  return response.json();
};

export const logout = async () => {
  const response = await fetch(`${API_BASE_URL}/auth/logout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });
  if (!response.ok) {
    throw new Error("Logout failed");
  }
  return response.json();
};

export const checkAuth = async () => {
  const response = await fetch(`${API_BASE_URL}/auth/check`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  if (!response.ok) {
    throw new Error("Failed to check authentication status");
  }
  return response.json();
};

export const startNewGame = async () => {
  const response = await fetch(`${API_BASE_URL}/games/start`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to start new game");
  }
  return response.json();
};

export const getActiveGame = async () => {
  const response = await fetch(`${API_BASE_URL}/games/active`, {
    credentials: "include",
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to fetch active game state");
  }
  return response.json();
};

export const playRound = async (gameId, newCardId, proposedPositionIndex) => {
  const response = await fetch(`${API_BASE_URL}/games/play`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ gameId, newCardId, proposedPositionIndex }),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to play round");
  }
  return response.json();
};

export const getUserHistory = async (userId) => {
  const response = await fetch(`${API_BASE_URL}/users/${userId}/history`, {
    credentials: "include",
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to fetch user history");
  }
  return response.json();
};

export const getRandomCards = async (count, currentCards = []) => {
  const response = await fetch(`${API_BASE_URL}/cards/random`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ count: count, currentCards: currentCards }),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to fetch random cards");
  }
  return response.json();
};
