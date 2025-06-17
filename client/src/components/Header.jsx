import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import AuthModal from "./modals/AuthModal";
import "../styles/components/Header.css";
import "../styles/glassEffect.css";

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showLoginModal, setShowLoginModal] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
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
            {user && (
              <Link to="/profile" className="nav-link">
                Profile
              </Link>
            )}
          </nav>
          <div className="auth-section">
            {user ? (
              <>
                <span className="auth-username">
                  <span className="text-light">{user.username}</span>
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
