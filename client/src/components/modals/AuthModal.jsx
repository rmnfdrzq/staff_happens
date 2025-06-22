import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import "../../styles/components/Modal.css";
import "../../styles/components/AuthModal.css";

const AuthModal = ({ show, handleClose }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [repeatedPassword, setRepeatedPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(true);
  const { login, signup } = useAuth();

  /**
   * Validates the input form fields (username, password, and repeated password) against specific validation criteria.
   *
   * @returns {boolean} Returns `true` if all fields pass validation; otherwise, returns `false`
   * and sets an appropriate error message using the `setError` function.
   */
  const verifyFields = () => {
    if (username.length < 4) {
      setError("Username should be at least of 4 characters");
      return false;
    }

    if (password.length < 4) {
      setError("Password should be at least of 4 characters");
      return false;
    }

    if (!isLoggingIn && password !== repeatedPassword) {
      setError("Your passwords do not match");
      return false;
    }

    return true;
  };

  /**
   * Handles changes in input field values, applying specific validation rules.
   * This function ensures that user input adheres to a defined set of allowed characters
   * and a maximum length limit before updating the corresponding state.
   *
   * @param {Object} event The DOM event object from the input change.
   * @param {EventTarget} event.target The input element that triggered the event.
   * @param {string} event.target.value The current value of the input field.
   * @param {string} event.target.id The ID of the input field (e.g.: "username", "password", "repeat_password").
   */
  const handleInputChange = (event) => {
    const newValue = event.target.value;

    const regex = /^[a-zA-Z0-9.,\-_!*()?À-ÿ]*$/;

    let updatedValue = newValue;

    if (!regex.test(newValue)) {
      updatedValue = newValue
        .split("")
        .filter((char) => regex.test(char))
        .join("");
    }

    if (updatedValue.length > 16) {
      updatedValue = updatedValue.substring(0, 16);
    }

    if (event.target.id === "username") setUsername(updatedValue);
    else if (event.target.id === "password") setPassword(updatedValue);
    else if (event.target.id === "repeat_password")
      setRepeatedPassword(updatedValue);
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

  /**
   * Handles the logic for switching between login and registration forms.
   * This function updates the component's state to reflect the currently selected
   * authentication mode (login or signup) and clears all input fields to ensure a clean slate
   * for the user.
   *
   * @param {string} option The string indicating the desired authentication mode.
   * Expected values are "login" or any other string (treated as "signup").
   */
  const handleSwitchOption = (option) => {
    if (option === "login") setIsLoggingIn(true);
    else setIsLoggingIn(false);
    setUsername("");
    setPassword("");
    setRepeatedPassword("");
  };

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
      const allFieldsVerified = verifyFields();
      if (!allFieldsVerified) return;

      if (isLoggingIn) await login(username, password);
      else await signup(username, password);
      handleClose();
      setUsername("");
      setPassword("");
      setRepeatedPassword("");
      setError("");
      setIsLoggingIn(true);
    } catch (err) {
      setError(err.message);
    }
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
              <h2 className="modal-title">
                {isLoggingIn ? "Login" : "Signup"}
              </h2>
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
                    onChange={(e) => handleInputChange(e)}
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
                    onChange={(e) => handleInputChange(e)}
                    required
                  />
                </div>
                {!isLoggingIn && (
                  <div className="form-group">
                    <label htmlFor="repeat_password" className="form-label">
                      Repeat password
                    </label>
                    <input
                      type="password"
                      id="repeat_password"
                      className="form-control"
                      placeholder="Password"
                      value={repeatedPassword}
                      onChange={(e) => handleInputChange(e)}
                      required
                    />
                  </div>
                )}
                {error && (
                  <div className="alert alert-danger text-s">{error}</div>
                )}
                {isLoggingIn ? (
                  <div className="flex-row gap-s login-signup-option">
                    <span>Don't have an account? </span>
                    <span
                      onClick={() => handleSwitchOption("signup")}
                      className="in-text-btn"
                    >
                      SignUp
                    </span>
                  </div>
                ) : (
                  <div className="flex-row gap-s login-signup-option">
                    <span>Already have an account? </span>
                    <span
                      onClick={() => handleSwitchOption("login")}
                      className="in-text-btn"
                    >
                      LogIn
                    </span>
                  </div>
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
