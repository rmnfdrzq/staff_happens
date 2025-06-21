import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import "../../styles/components/Modal.css";

const AuthModal = ({ show, handleClose }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();

  /**
   * Handles the form submission for user login.
   * This asynchronous function prevents the default form submission behavior,
   * attempts to log in the user with the provided credentials, and handles
   * success or displays an error message.
   *
   * @param {Event} e The submit event object from the form.
   * @returns {Promise<void>} A Promise that resolves once the login attempt is complete.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login(username, password);
      handleClose();
      setUsername("");
      setPassword("");
    } catch (err) {
      setError(err.message || "Login failed");
    }
  };

  /**
   * Handles the closing of the authentication modal.
   * This function clears any displayed error messages.
   *
   * @returns {void}
   */
  const handleModalClose = () => {
    setError("");
    handleClose();
  };

  return (
    show && (
      <div className="auth-modal modal-overlay">
        <div className="modal-content liquidGlass-wrapper">
          <div className="liquidGlass-effect"></div>
          <div className="liquidGlass-tint"></div>
          <div className="liquidGlass-shine"></div>

          <div className="flex-column flex-center flex-between w-100">
            <div className="modal-header">
              <h2 className="modal-title">Login</h2>
              <button onClick={handleModalClose} className="modal-close-btn">
                &times;
              </button>
            </div>
            <div className="modal-body">
              <form
                onSubmit={handleSubmit}
                className="form-container flex-column flex-center gap-xl"
              >
                <div className="form-group">
                  <label htmlFor="username" className="form-label">
                    Username
                  </label>
                  <input
                    type="text"
                    id="username"
                    className="form-control"
                    placeholder="Enter username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="password" className="form-label">
                    Password
                  </label>
                  <input
                    type="password"
                    id="password"
                    className="form-control"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                {error && (
                  <div className="alert alert-danger text-s">{error}</div>
                )}
                <div className="flex-row gap-s">
                  <button type="submit" className="btn btn-primary">
                    Submit
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    )
  );
};

export default AuthModal;
