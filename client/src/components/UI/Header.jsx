import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import AuthModal from "../modals/AuthModal";
import "../../styles/components/Header.css";
import "../../styles/glassEffect.css";

const Header = () => {
  const { user, logout } = useAuth();

  const [showLoginModal, setShowLoginModal] = useState(false);

  /**
   * Handles the user logout process.
   *
   * @returns {Promise<void>} A Promise that resolves once the logout operation is attempted.
   * It handles errors during the logout process.
   */
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <div>
      <header className="header liquidGlass-wrapper menu">
        <div className="liquidGlass-effect"></div>
        <div className="liquidGlass-tint"></div>
        <div className="liquidGlass-shine"></div>

        <div className="flex-row flex-between liquidGlass-text">
          <nav className="nav-links">
            <Link to="/" className="nav-link">
              Home
            </Link>
            <Link to="/instructions" className="nav-link">
              Instructions
            </Link>
            <Link to="/game" className="nav-link">
              Play Game
            </Link>
          </nav>
          <div className="auth-section">
            {user ? (
              <>
                <span className="auth-username">
                  <span className="text-light">
                    <Link to="/profile" className="nav-link">
                      {user.username}
                    </Link>
                  </span>
                </span>
                <button onClick={handleLogout} className="btn btn-primary">
                  Logout
                </button>
              </>
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                className="btn btn-primary"
              >
                Login
              </button>
            )}
          </div>

          <AuthModal
            show={showLoginModal}
            handleClose={() => setShowLoginModal(false)}
          />
        </div>
      </header>
    </div>
  );
};

export default Header;
