import { useState } from "react";
import MessageModal from "../components/modals/MessageModal";
import { useAuth } from "../contexts/AuthContext";
import {
  startNewGame,
  getActiveGame,
  getRandomCards,
  deleteActiveGame,
} from "../api/api";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { resetSummary } from "../redux/summarySlice";
import { resetGame, setGame } from "../redux/gameSlice";
import "../styles/pages/GamePage.css";

const StartGamePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isAuthenticated, loading: authLoading } = useAuth();
  const defaultMessage = { title: undefined, body: undefined };
  const [message, setMessage] = useState(defaultMessage);
  const [showModal, setShowModal] = useState(false);
  const [foundGame, setFoundGame] = useState(undefined);

  // Initialize or reset the game
  const initializeGame = async (demoMode = false) => {
    handleModalClose();
    setFoundGame(undefined);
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
          setMessage({
            title: "Error",
            body: "Please log in to start a full game",
          });
          setShowModal(true);
          return;
        }
        const activeGame = await getActiveGame();

        if (activeGame.info?.status === "in_progress") {
          setFoundGame(activeGame);
          setMessage({
            title: "Active game found",
            body: "You alrady have an active game. Do you want to continue it or start a new one?",
            options: ["Continue", "New Game"],
          });
          setShowModal(true);
          // dispatch(setGame(activeGame)); // Set current game data
          // navigate(`/game/${activeGame.info.id}`);
        } else if (activeGame.message?.startsWith("No active game")) {
          const response = await startNewGame();

          dispatch(setGame(response)); // Set new game data
          navigate(`/game/${response.game.id}`);
        } else {
          setMessage({
            title: "Error",
            body: "Oops, something went wrong... Please, try again",
          });
          setShowModal(true);
          return;
        }
      }
    } catch (err) {
      console.error("Error initializing game:", err);
      setMessage({
        title: "Error",
        body: err.message || "Failed to start game",
      });
      setShowModal(true);
    }
  };

  const handleSwitchActiveGame = async (option) => {
    handleModalClose();

    try {
      if (option === "Continue") {
        dispatch(setGame(foundGame)); // Set current game data
        navigate(`/game/${foundGame.info.id}`);
      } else {
        const finishGame = await deleteActiveGame(foundGame.info.id);
        console.log("finishGame: ", finishGame);
        if (finishGame?.message === "Finished") {
          const newGame = await startNewGame(); // Request new game

          dispatch(setGame(newGame)); // Set new game data
          navigate(`/game/${newGame.game.id}`);

          handleModalClose();
        } else {
          setMessage({
            title: "Error",
            body: "Error finishing the active game. Please, try again",
          });
          setShowModal(true);
        }
      }
    } catch (error) {
      console.error("Error starting game: ", error);
      setMessage({
        title: "Error",
        body: "Oops, something went wrong... Please, try again",
      });
      setShowModal(true);
    }
  };

  const handleModalClose = () => {
    setMessage(defaultMessage);
    setShowModal(false);
  };

  return (
    <div className="container">
      {/* {error.length > 0 && (
        <div className="margin-top-xl text-center"> */}
      <MessageModal
        show={showModal}
        onClose={() => handleModalClose()}
        message={message}
        onAction={(option) => handleSwitchActiveGame(option)}
      />
      {/* </div>
      )} */}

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
