import { useState, useEffect } from "react";
import GameBoard from "../components/GameBoard";
import MessageModal from "../components/MessageModal";
import Card from "../components/Card";
import { useAuth } from "../components/AuthContext";
import { startNewGame, getActiveGame, getRandomCards } from "../api/api";
import "../styles/pages/GamePage.css";

const GamePage = () => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [gameData, setGameData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isDemo, setIsDemo] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [summaryDetails, setSummaryDetails] = useState({
    outcome: "",
    collectedCards: [],
  });

  // Initialize or reset the game
  const initializeGame = async (demoMode = false) => {
    setLoading(true);
    setError("");
    setShowSummary(false);
    setSummaryDetails({ outcome: "", collectedCards: [] });
    setIsDemo(demoMode);
    setGameData(null); // Clear previous game data

    try {
      if (demoMode) {
        const cards = await getRandomCards(3);

        // Mark cards as initial
        const initialCards = cards.map((card) => ({
          ...card,
          status: "initial",
        }));

        console.log("initialCards: ", initialCards);

        setGameData({
          info: { id: "demo", status: "in_progress", cards_collected: 3 },
          cards: initialCards,
        });
      } else {
        if (!isAuthenticated) {
          setError("Please log in to start a full game.");
          setLoading(false);
          return;
        }
        // Starts game on backend, returns initial cards
        const response = await startNewGame();
        setGameData(response);
      }
      setLoading(false);
    } catch (err) {
      console.error("Error initializing game:", err);
      setError(err.message || "Failed to start game");
      setLoading(false);
    }
  };

  // Finish game handler
  const handleGameEnd = async (outcome) => {
    setShowSummary(true);
    let collectedCards = [];

    if (isDemo) {
      // In demo mode, gameData.cards contains initial cards + any won card
      // This is simplified as the backend doesn't track demo game state
      collectedCards = gameData.cards.filter(
        (card) => card.status === "initial" || card.status === "won"
      );
      // For demo, the 'new card' is handled client-side for simplicity
      // and won cards are added directly to gameData.cards in GameBoard for demo
    } else {
      // For full game, fetch the final state from the backend
      try {
        const finalGame = await getActiveGame(); // Fetch current game
        collectedCards = finalGame.cards.filter(
          (card) => card.status === "initial" || card.status === "won"
        );
      } catch (err) {
        console.error("Error fetching final game details:", err);
        setError("Failed to load final game summary.");
      }
    }
    setSummaryDetails({
      outcome: outcome,
      collectedCards: collectedCards.sort(
        (a, b) => a.bad_luck_index - b.bad_luck_index
      ),
    });
  };

  // Fetch atcitve game or start demo
  useEffect(() => {
    if (!authLoading) {
      if (isAuthenticated) {
        const fetchActiveGame = async () => {
          try {
            const activeGame = await getActiveGame();
            setGameData(activeGame);
            setLoading(false);
          } catch (err) {
            console.log(
              "No active game found, or error fetching:",
              err.message
            );
            setLoading(false); // No active game, allow user to choose
          }
        };

        fetchActiveGame();
      } else {
        // For unauthenticated, immediately start demo
        initializeGame(true);
      }
    }
  }, [isAuthenticated, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="container flex-center margin-top-xl">
        <div className="spinner"></div>
        <p className="margin-left-sm">Loading game...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container margin-top-xl text-center">
        <div className="alert alert-danger">{error}</div>
        <button
          onClick={() => initializeGame(isDemo)}
          className="btn btn-primary"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (showSummary) {
    return (
      <div className="container game-summary-section text-center">
        <div
          className={`alert ${
            summaryDetails.outcome === "won" ? "alert-success" : "alert-danger"
          }`}
        >
          <h2 className="game-title">
            Game {summaryDetails.outcome.toUpperCase()}!
          </h2>
          <p>You collected {summaryDetails.collectedCards.length} cards.</p>
        </div>
        <h3 className="margin-top-lg margin-bottom-lg">
          Your Collected Cards:
        </h3>
        <div className="flex-row flex-center gap-md margin-bottom-lg">
          {summaryDetails.collectedCards.map((card) => (
            <Card key={card.id} card={card} showBadLuckIndex={true} />
          ))}
        </div>
        <button
          onClick={() => initializeGame(isAuthenticated ? false : true)}
          className="btn btn-primary"
        >
          Play New Game
        </button>
      </div>
    );
  }

  // If authenticated but no game data, show choices
  if (isAuthenticated && !gameData) {
    return (
      <div className="container margin-top-xl text-center">
        <h2>Start Your Staff Happens Game!</h2>
        <p>Choose your game mode:</p>
        <div className="flex-row flex-center gap-md margin-top-lg">
          <button
            onClick={() => initializeGame(false)}
            className="btn btn-primary"
          >
            Start Full Game (Registered User)
          </button>
          <button
            onClick={() => initializeGame(true)}
            className="btn btn-secondary"
          >
            Play Demo Game (1 Round)
          </button>
        </div>
      </div>
    );
  }

  // Render GameBoard if gameData is available
  if (gameData) {
    return (
      <div className="game-page">
        <GameBoard
          initialGame={gameData}
          isDemo={isDemo}
          onGameEnd={handleGameEnd}
        />
      </div>
    );
  }

  return null;
};

export default GamePage;
