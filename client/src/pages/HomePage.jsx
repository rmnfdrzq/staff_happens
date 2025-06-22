import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import Card from "../components/UI/Card";
import "../styles/pages/HomePage.css";

const HomePage = () => {
  const { user } = useAuth();

  const previewCards = [
    {
      name: "Unexpected question in the exam",
      image: "unexpected_questions.png",
      bad_luck_index: 27.0,
    },
    {
      name: "Canceled lecture you were looking forward to",
      image: "canceled_lecture.png",
      bad_luck_index: 12.0,
    },
    {
      name: "Last-minute exam preparation",
      image: "last_minute.png",
      bad_luck_index: 47.0,
    },
  ];

  return (
    <div className="container home-page text-center">
      <h1 className="home-title">Welcome to Stuff Happens!</h1>
      <p>
        Experience the horrors of student life in this card game.
        <br />
        Guess the "bad luck index" of various situations to collect cards and
        win!
      </p>
      <div className="home-section">
        <div className="flex-column flex-center gap-xl">
          {/* <div className="game-summary-info flex-column w-100 flex-center gap-l">
            
          </div> */}

          <div className="home-cards flex-row">
            <div className="home-cards_container" id="home-card-1">
              <Card card={previewCards[0]} showBadLuckIndex={false} />
            </div>
            <div className="home-cards_container" id="home-card-2">
              <Card card={previewCards[1]} showBadLuckIndex={false} />
            </div>
            <div className="home-cards_container" id="home-card-3">
              <Card card={previewCards[2]} showBadLuckIndex={false} />
            </div>
          </div>

          {user ? (
            <>
              <div className="home-buttons">
                <Link to="/game" className="btn btn-primary">
                  Start New Game
                </Link>
              </div>
              <div className="home-login-info">
                <div className="flex-column flex-center gap-s">
                  <p>Don't know how to play? </p>
                  <Link to="/instructions" className="in-text-btn">
                    Check out the rules
                  </Link>
                  {/* <span onClick={} className="in-text-btn">Check out the rules</span> */}
                </div>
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

          <div className="game-summary-overlay">
            <div className="game-summary-glass-container liquidGlass-wrapper">
              <div className="liquidGlass-effect"></div>
              <div className="liquidGlass-tint"></div>
              <div className="liquidGlass-shine"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
