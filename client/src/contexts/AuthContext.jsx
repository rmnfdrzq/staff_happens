import { createContext, useContext, useState, useEffect } from "react";
import {
  checkAuth,
  signup as apiSignup,
  login as apiLogin,
  logout as apiLogout,
} from "../api/userAPI";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /**
   * Handles user login by calling the API login function.
   * If successful, it updates the user state and returns true.
   * If unsuccessful, it logs the error and re-throws it.
   *
   * @param {string} username The username for login.
   * @param {string} password The password for login.
   * @returns {Promise<boolean>} A promise that resolves to true if login is successful.
   * @throws {Error} Throws an error if the login API call fails.
   */
  const login = async (username, password) => {
    try {
      const userData = await apiLogin(username, password);
      setUser(userData.user);
      return true;
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  /**
   * Handles user logout by calling the API logout function.
   * If successful, it clears the user state.
   * If unsuccessful, it logs the error and re-throws it.
   *
   * @returns {Promise<void>} A promise that resolves when logout is complete.
   * @throws {Error} Throws an error if the logout API call fails.
   */
  const logout = async () => {
    try {
      await apiLogout();
      setUser(null);
    } catch (error) {
      console.error("Logout error:", error);
      throw error;
    }
  };

  /**
   * Handles user registration by calling the API signup function.
   * If the server automatically logs in the user after registration,
   * this function updates the user state accordingly.
   * If unsuccessful, it logs the error and re-throws it.
   *
   * @param {string} username The username for registration.
   * @param {string} password The password for registration.
   * @returns {Promise<boolean>} A promise that resolves to true if signup (and subsequent auto-login) is successful.
   * @throws {Error} Throws an error if the signup API call fails.
   */
  const signup = async (username, password) => {
    try {
      const userData = await apiSignup(username, password);
      setUser(userData.user);
      return true;
    } catch (error) {
      console.error("Signup error:", error);
      throw error;
    }
  };

  useEffect(() => {
    const verifyAuth = async () => {
      try {
        const response = await checkAuth();
        if (response.isAuthenticated) {
          setUser(response.user);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Authentication check failed:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    verifyAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, login, logout, signup, isAuthenticated: !!user, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
