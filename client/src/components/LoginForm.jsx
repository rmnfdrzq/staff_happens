import { useState } from "react";
import { useAuth } from "./AuthContext";
import MessageModal from "./MessageModal";

const LoginForm = ({ show, handleClose }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();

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

  const handleModalClose = () => {
    setError("");
  };

  return (
    <MessageModal show={show} onClose={handleClose} title="Login">
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit} className="form-container">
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
        <div className="flex-row gap-sm">
          <button type="submit" className="btn btn-primary">
            Submit
          </button>
          <button
            type="button"
            onClick={handleClose}
            className="btn btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
      {error && (
        <MessageModal
          show={!!error}
          onClose={handleModalClose}
          title="Login Error"
          footer={
            <button className="btn btn-primary" onClick={handleModalClose}>
              Close
            </button>
          }
        >
          <p>{error}</p>
        </MessageModal>
      )}
    </MessageModal>
  );
};

export default LoginForm;
