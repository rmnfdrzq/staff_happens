import { Link } from "react-router-dom";
import { useAuth } from "../components/AuthContext";
import "../styles/pages/HomePage.css";
// import "../styles/_base.css";

const HomePage = () => {
  const { user } = useAuth();

  return (
    <div className="container home-page text-center">
      <h1 className="home-title">Welcome to Staff Happens!</h1>
      <p className="home-lead">
        Experience the horrors of student life in this single-player card game.
        Guess the "bad luck index" of various situations to collect cards and
        win!
      </p>
      <hr />
      <div className="home-section">
        {user ? (
          <>
            <p>
              You are logged in as{" "}
              <strong className="text-primary">{user.username}</strong>.
            </p>
            <div className="home-buttons">
              <Link to="/game" className="btn btn-primary">
                Start New Game
              </Link>
              <Link to="/profile" className="btn btn-secondary">
                View Profile
              </Link>
            </div>
          </>
        ) : (
          <>
            <p>Login to save your game history and play full games.</p>
            <div className="home-buttons">
              <Link to="/game" className="btn btn-secondary">
                Play Demo Game (1 round)
              </Link>
            </div>
            <p className="margin-top-lg">
              New user? Check out the{" "}
              <Link to="/instructions">instructions</Link>.
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default HomePage;
