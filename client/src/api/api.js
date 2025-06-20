const API_BASE_URL = "http://localhost:5000/api";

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
    throw new Error(errorData.error || "Failed to fetch active game.");
  }

  return response.json();
};

export const deleteActiveGame = async (gameId) => {
  const response = await fetch(`/api/games/finish/${gameId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to finish game.");
  }
  return response.json();
};

export const getGameDetails = async (gameId) => {
  const response = await fetch(`/api/games/details/${gameId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to fetch game details.");
  }
  return response.json();
};

export const playRound = async (gameId, newCardId, proposedPosition) => {
  const response = await fetch(`${API_BASE_URL}/games/play`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ gameId, newCardId, proposedPosition }),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to play round");
  }
  return response.json();
};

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

export const getRandomCards = async (count, gameId) => {
  const response = await fetch(`${API_BASE_URL}/cards/random`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ count, gameId }),
    credentials: "include",
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to fetch random cards");
  }
  return response.json();
};
