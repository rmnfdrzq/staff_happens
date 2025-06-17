import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import LoginForm from "./LoginForm";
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
        <div class="liquidGlass-effect"></div>
        <div class="liquidGlass-tint"></div>
        <div class="liquidGlass-shine"></div>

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
                <button onClick={handleLogout} className="btn btn-secondary">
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

          <LoginForm
            show={showLoginModal}
            handleClose={() => setShowLoginModal(false)}
          />
        </div>
      </header>
    </div>
  );
};

export default Header;
