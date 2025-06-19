import { useState } from "react";
import MessageModal from "../components/modals/MessageModal";
import { useAuth } from "../contexts/AuthContext";
import { startNewGame, getActiveGame, getRandomCards } from "../api/api";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { resetSummary } from "../redux/summarySlice";
import { resetGame, setGame } from "../redux/gameSlice";
import "../styles/pages/GamePage.css";

const StartGamePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isAuthenticated, loading: authLoading } = useAuth();
  const [error, setError] = useState("");

  // Initialize or reset the game
  const initializeGame = async (demoMode = false) => {
    setError("");
    dispatch(resetSummary()); // Clear game summary
    dispatch(resetGame()); // Clear game data

    try {
      // For anonymous users, start new game
      if (demoMode) {
        const cards = await getRandomCards(3);

        // Mark cards as initial
        const initialCards = cards.map((card) => ({
          ...card,
          status: "initial",
        }));

        const gamePayload = {
          info: { id: "demo", status: "in_progress", cards_collected: 3 },
          cards: initialCards,
        };

        // Set new demo game data
        dispatch(setGame(gamePayload));
        navigate("/game/demo");
      } else {
        if (!isAuthenticated) {
          setError("Please log in to start a full game");
          return;
        }
        const activeGame = await getActiveGame();

        if (activeGame.info?.status === "in_progress") {
          dispatch(setGame(activeGame)); // Set current game data
          navigate(`/game/${activeGame.info.id}`);
        } else if (activeGame.message?.startsWith("No active game")) {
          const response = await startNewGame();

          dispatch(setGame(response)); // Set new game data
          navigate(`/game/${response.game.id}`);
        } else {
          setError("Oops, something went wrong...");
          return;
        }
      }
    } catch (err) {
      console.error("Error initializing game:", err);
      setError(err.message || "Failed to start game");
    }
  };

  const handleModalClose = () => {
    setError("");
  };

  return (
    <div className="container">
      {error.length > 0 && (
        <div className="margin-top-xl text-center">
          <MessageModal
            show={true}
            onClose={() => handleModalClose()}
            message={{ title: "Error", body: error }}
          />
        </div>
      )}

      <div className="game-mode-selector margin-top-xl text-center">
        <h2>Choose your game mode:</h2>
        <div className="flex-column flex-center gap-l margin-top-lg">
          <div className="game-mode-option flex-column flex-center gap-s">
            <button
              onClick={() => initializeGame(false)}
              className="btn btn-primary"
            >
              Full Game
            </button>
            <p>Only for registered users</p>
          </div>

          <div className="game-mode-option flex-column flex-center gap-s">
            <button
              onClick={() => initializeGame(true)}
              className="btn btn-primary"
            >
              Demo Game
            </button>
            <p>Play only 1 round</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StartGamePage;
