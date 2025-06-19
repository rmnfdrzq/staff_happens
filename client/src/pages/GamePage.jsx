import { useState, useEffect } from "react";
import GameBoard from "../components/GameBoard";
import MessageModal from "../components/modals/MessageModal";
import Card from "../components/Card";
import { useAuth } from "../contexts/AuthContext";
import {
  startNewGame,
  getActiveGame,
  getRandomCards,
  getGameDetails,
} from "../api/api";
import "../styles/pages/GamePage.css";

const GamePage = () => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [gameData, setGameData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isDemo, setIsDemo] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const defaultSummaryDetails = {
    outcome: "",
    totalCardsCollected: 0,
    totalCardsLost: 0,
    allGameCards: [],
  };
  const [summaryDetails, setSummaryDetails] = useState(defaultSummaryDetails);

  // Initialize or reset the game
  const initializeGame = async (demoMode = false) => {
    setLoading(true);
    setError("");
    setShowSummary(false);
    setSummaryDetails(defaultSummaryDetails);
    setIsDemo(demoMode);
    setGameData(null); // Clear previous game data

    try {
      // For anonymous users, start new game
      if (demoMode) {
        const cards = await getRandomCards(3);

        // Mark cards as initial
        const initialCards = cards.map((card) => ({
          ...card,
          status: "initial",
        }));

        setGameData({
          info: { id: "demo", status: "in_progress", cards_collected: 3 },
          cards: initialCards,
        });
      } else {
        if (!isAuthenticated) {
          setError("Please log in to start a full game");
          setLoading(false);
          return;
        }
        const activeGame = await getActiveGame();

        if (activeGame.info?.status === "in_progress") {
          // If there is already an active game, set its data
          setGameData(activeGame);
        } else if (activeGame.message?.startsWith("No active game")) {
          // If no active game, initialize a new one
          const response = await startNewGame();
          setGameData(response);
        } else {
          setError("Oops, something went wrong...");
          setLoading(false);
          return;
        }
      }
      setLoading(false);
    } catch (err) {
      console.error("Error initializing game:", err);
      setError(err.message || "Failed to start game");
      setLoading(false);
    }
  };

  // Finish game handler
  const handleGameEnd = async (finalGameData) => {
    setShowSummary(true);
    let outcomeText = "";
    let finalCollectedCards = [];
    let finalLostCardsCount = 0;
    let allGameCardsForSummary = [];

    if (finalGameData === "start_new") {
      setGameData(null);
      setShowSummary(false);
      return;
    }

    if (isDemo) {
      outcomeText = "demo_finished";
      finalCollectedCards = gameData.cards.filter(
        (card) => card.status === "initial" || card.status === "won"
      );
      finalLostCardsCount = gameData.cards.filter(
        (card) => card.status === "lost"
      ).length;
      allGameCardsForSummary = gameData.cards;
    } else {
      // For full game, `finalGameData` is the game object from playRound response
      if (
        finalGameData &&
        typeof finalGameData === "object" &&
        finalGameData.status
      ) {
        outcomeText = finalGameData.status;

        try {
          // Use the new getGameDetails to fetch all cards for the summary
          const gameDetailsResponse = await getGameDetails(finalGameData.id);
          if (gameDetailsResponse && gameDetailsResponse.cards) {
            allGameCardsForSummary = gameDetailsResponse.cards;
            finalCollectedCards = gameDetailsResponse.cards.filter(
              (card) => card.status === "initial" || card.status === "won"
            );
            finalLostCardsCount = gameDetailsResponse.cards.filter(
              (card) => card.status === "lost"
            ).length;
          } else {
            console.error(
              "GamePage: Could not fetch all cards for summary via getGameDetails."
            );
            // Fallback to displaying counts from finalGameData if full cards can't be fetched
            finalCollectedCards = []; // Cannot display actual cards without fetching
            finalLostCardsCount = finalGameData.cards_lost || 0; // Use reported count from finalGameData
          }
        } catch (err) {
          console.error(
            "GamePage: Error fetching full game details for summary:",
            err
          );
          setError("Failed to load final game summary due to backend error.");
          // Fallback to displaying counts if fetching full cards fails
          finalCollectedCards = [];
          finalLostCardsCount = finalGameData.cards_lost || 0;
        }
      } else {
        console.error(
          "GamePage: handleGameEnd received unexpected finalGameData:",
          finalGameData
        );
        outcomeText = "unknown";
      }
    }

    setSummaryDetails({
      outcome: outcomeText,
      totalCardsCollected: finalCollectedCards.length,
      totalCardsLost: finalLostCardsCount,
      allGameCards: allGameCardsForSummary.sort(
        (a, b) => a.bad_luck_index - b.bad_luck_index
      ),
    });
  };

  const handleUpdateDemoCrads = (sortedCards) => {
    setGameData((prev) => ({
      ...prev,
      cards: sortedCards,
    }));
  };

  const handleModalClose = () => {
    setError("");
  };

  return (
    <div className="container">
      {(authLoading || loading) && (
        <div className="flex-center margin-top-xl">
          <div className="spinner"></div>
          <p className="margin-left-sm">Loading...</p>
        </div>
      )}

      {error.length > 0 && (
        <div className="margin-top-xl text-center">
          <MessageModal
            show={true}
            onClose={() => handleModalClose()}
            message={{ title: "Error", body: error }}
          />
        </div>
      )}

      {showSummary && (
        <div className="game-summary-section">
          <div className="game-summary-info flex-column w-100 flex-center gap-l">
            <div>
              <h2 className="game-title">
                {summaryDetails.outcome === "demo_finished"
                  ? "Demo game finished!"
                  : "Game finished!"}
              </h2>
            </div>
            <h3>You collected {summaryDetails.totalCardsCollected}/6 cards:</h3>
            <div className="game-summary_cards-list flex-row flex-center gap-m">
              {summaryDetails.allGameCards
                .filter(
                  (card) => card.status === "won" || card.status === "initial"
                )
                .map((card) => (
                  <Card key={card.id} card={card} showBadLuckIndex={true} />
                ))}
            </div>
            <button
              onClick={() => handleGameEnd("start_new")}
              className="btn btn-primary margin-top-ll"
            >
              Start new game
            </button>
          </div>

          <div className="game-summary-overlay">
            <div className="game-summary-glass-container liquidGlass-wrapper">
              <div className="liquidGlass-effect"></div>
              <div className="liquidGlass-tint"></div>
              <div className="liquidGlass-shine"></div>
            </div>
          </div>
        </div>
      )}

      {!gameData && !showSummary && (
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
      )}

      {gameData && !showSummary && (
        <div className="game-page">
          <GameBoard
            onUpdateDemoCards={(sortedCards) =>
              handleUpdateDemoCrads(sortedCards)
            }
            initialGame={gameData}
            isDemo={isDemo}
            onGameEnd={handleGameEnd}
          />
        </div>
      )}
    </div>
  );
};

export default GamePage;
