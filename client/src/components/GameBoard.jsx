import { useState, useEffect, useRef } from "react";
import Card from "./Card";
import MessageModal from "./modals/MessageModal";
import { getActiveGame, playRound, getRandomCards } from "../api/api";
import "../styles/pages/GamePage.css";

const GameBoard = ({
  initialGame,
  isDemo = false,
  onGameEnd,
  onUpdateDemoCards,
}) => {
  const [game, setGame] = useState(initialGame);
  const [currentCards, setCurrentCards] = useState([]);
  const [newCard, setNewCard] = useState(null);
  const [proposedPosition, setProposedPosition] = useState(null);
  const defaultMessage = {
    title: undefined,
    body: undefined,
  };
  const [message, setMessage] = useState(defaultMessage);
  const [showModal, setShowModal] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [loadingRound, setLoadingRound] = useState(false);
  const [roundNumber, setRoundNumber] = useState(
    initialGame.cards?.filter((c) => c.round_number).length + 1
  );
  const timerRef = useRef(null);
  const isTimerRunningRef = useRef(false);
  const isActionInProgressRef = useRef(false);
  const newCardIdRef = useRef(null);

  const TIME = 30; // 30 seconds for timer

  useEffect(() => {
    if (initialGame && initialGame.cards?.length > 0)
      setCurrentCards(
        initialGame.cards
          ?.filter((c) => c.status === "initial" || c.status === "won")
          .sort((a, b) => a.bad_luck_index - b.bad_luck_index)
      );
  }, [initialGame]);

  const fetchGameState = async () => {
    try {
      const fetchedGame = await getActiveGame();
      if (fetchedGame.info) {
        setGame(fetchedGame);
        setCurrentCards(
          fetchedGame.cards
            ?.filter((c) => c.status === "initial" || c.status === "won")
            .sort((a, b) => a.bad_luck_index - b.bad_luck_index) || []
        );
        setRoundNumber(
          (fetchedGame.cards?.filter((c) => c.round_number).length || 0) + 1
        );
      } else {
        console.log("No active game found during fetchGameState in GameBoard.");
      }
    } catch (error) {
      console.error("Error fetching game state in GameBoard:", error);
    }
  };

  const executePlayRound = async (gameId, cardId, position) => {
    if (isActionInProgressRef.current) {
      return;
    }
    isActionInProgressRef.current = true;
    setLoadingRound(true);
    clearInterval(timerRef.current);
    isTimerRunningRef.current = false;
    setMessage(defaultMessage); // Reset message before new round

    try {
      const response = await playRound(gameId, cardId, position);

      if (response.isInitialDraw) {
        setNewCard(response.newCard);
        if (response.newCard) {
          setCountdown(TIME);
          isTimerRunningRef.current = true;
          timerRef.current = setInterval(() => {
            setCountdown((prev) => {
              if (prev <= 1) {
                clearInterval(timerRef.current);
                isTimerRunningRef.current = false;
                if (!isActionInProgressRef.current) {
                  // Only call if no action is already in progress
                  handleTimeExpired();
                }
                return 0;
              }
              return prev - 1;
            });
          }, 1000);
        } else {
          setMessage({
            title: "Game Over",
            body: "No more unique cards available. Game might end soon!",
          });
          setShowModal(true);
          setLoadingRound(false);
          isActionInProgressRef.current = false;
        }
      } else {
        setMessage({ title: "Round result", body: response.message });
        setShowModal(true);

        if (response.game && response.game.status !== "in_progress") {
          setGame(response.game);
        } else {
          await fetchGameState(); // Refresh game state for next round if game is still in progress
        }
        setNewCard(null); // Clear the card after round is processed
        setProposedPosition(null);
      }
    } catch (error) {
      console.error("Error playing round:", error);
      setMessage({
        title: "Error",
        body: "Error playing round. Please try again",
      });
      setShowModal(true);
    } finally {
      setLoadingRound(false);
      isActionInProgressRef.current = false;
    }
  };

  const startRound = async () => {
    if (isActionInProgressRef.current) return; // Prevent double click
    setLoadingRound(true);
    setMessage(defaultMessage);
    setProposedPosition(null);
    setNewCard(null);

    if (isDemo) {
      try {
        const response = await getRandomCards(1, game.info.id);
        const drawnCardData = response[0];
        if (drawnCardData) {
          setNewCard(drawnCardData);
          setCountdown(TIME);
          isTimerRunningRef.current = true;
          timerRef.current = setInterval(() => {
            setCountdown((prev) => {
              if (prev <= 1) {
                clearInterval(timerRef.current);
                isTimerRunningRef.current = false;
                handleTimeExpired();
                return 0;
              }
              return prev - 1;
            });
          }, 1000);
        } else {
          setMessage({
            title: "Game Over",
            body: "No more unique cards for demo!",
          });
          setShowModal(true);
        }
      } catch (error) {
        console.error("Error starting demo round:", error);
        setMessage({
          title: "Error",
          body: "Error starting demo round. Please try again",
        });
        setShowModal(true);
      } finally {
        setLoadingRound(false);
      }
      return;
    }

    // position -2 means just to return a card
    await executePlayRound(game.info.id, null, -2);
  };

  const handlePositionClick = (index) => {
    if (newCard && !isActionInProgressRef.current) {
      // Ensure no action is in progress
      setProposedPosition(index);
    }
  };

  const handleConfirmPlacement = async () => {
    if (isActionInProgressRef.current) return; // Prevent double click or concurrent action

    if (proposedPosition === null) {
      setMessage({
        title: "Error",
        body: "Please select a position for the new card",
      });
      setShowModal(true);
      return;
    }
    if (!newCard) {
      setMessage({ title: "Error", body: "No new card to place" });
      setShowModal(true);
      return;
    }

    if (isDemo) {
      clearInterval(timerRef.current);
      isTimerRunningRef.current = false;

      const isCorrectDemo =
        newCard.bad_luck_index >
          (currentCards[proposedPosition - 1]?.bad_luck_index || -Infinity) &&
        newCard.bad_luck_index <
          (currentCards[proposedPosition]?.bad_luck_index || Infinity);

      let msg = "";
      if (isCorrectDemo) {
        const newCardWithStatus = {
          ...newCard,
          status: "won",
          round_number: roundNumber,
        };
        const updatedCards = [
          ...currentCards.slice(0, proposedPosition),
          newCardWithStatus,
          ...currentCards.slice(proposedPosition),
        ];
        setCurrentCards(
          updatedCards.sort((a, b) => a.bad_luck_index - b.bad_luck_index)
        );
        onUpdateDemoCards(
          updatedCards.sort((a, b) => a.bad_luck_index - b.bad_luck_index)
        );
        msg = "Correct! You got the card";
      } else {
        msg = "Incorrect position. You did not get the card";
      }
      setMessage({ title: "Round result", body: msg });
      setShowModal(true);
      setNewCard(null);
      setProposedPosition(null);
      return;
    }

    await executePlayRound(game.info.id, newCard.id, proposedPosition);
  };

  const handleModalClose = async () => {
    setShowModal(false);

    if (!isDemo && game.info?.status !== "in_progress") {
      onGameEnd(game); // Pass the updated game object to parent
      return;
    }

    if (isDemo && message.title === "Round result") {
      onGameEnd("demo_finished"); // Finish demo game after 1st round
      return;
    }
  };

  const handleTimeExpired = async () => {
    clearInterval(timerRef.current);
    isTimerRunningRef.current = false;

    if (isActionInProgressRef.current) {
      return; // If already handling an action
    }

    setMessage({
      title: "Round result",
      body: "Time expired! You did not get the card",
    });
    setShowModal(true);

    if (isDemo) {
      const updatedCards = [
        ...currentCards,
        { ...newCard, status: "lost", round_number: roundNumber },
      ];
      setCurrentCards(
        updatedCards.sort((a, b) => a.bad_luck_index - b.bad_luck_index)
      );
      onUpdateDemoCards(
        updatedCards.sort((a, b) => a.bad_luck_index - b.bad_luck_index)
      );
      setNewCard(null);
      setProposedPosition(null);
      return;
    }

    if (newCardIdRef.current) {
      await executePlayRound(game.info.id, newCardIdRef.current, -1); // -1 indicates timeout
    } else {
      console.error(
        "handleTimeExpired: newCardIdRef.current was null, no card to send as lost."
      );
      setLoadingRound(false);
      isActionInProgressRef.current = false;
    }
  };

  const renderCardsAndInsertionPoints = () => {
    const elements = [];
    elements.push(
      <div
        key="pos-start"
        className={`insertion-point ${
          proposedPosition === 0 ? "selected" : ""
        }`}
        onClick={() => handlePositionClick(0)}
      >
        Place Here
      </div>
    );

    currentCards.forEach((card, index) => {
      elements.push(<Card key={card.id} card={card} showBadLuckIndex={true} />); //
      elements.push(
        <div
          key={`pos-${card.id}-${index + 1}`} //
          className={`insertion-point ${
            proposedPosition === index + 1 ? "selected" : ""
          }`}
          onClick={() => handlePositionClick(index + 1)}
        >
          Place Here
        </div>
      );
    });
    return elements;
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        isTimerRunningRef.current = false;
      }
    };
  }, []);

  useEffect(() => {
    console.log("newCard: ", newCard);
    console.log("game: ", game);
    console.log("currentCards: ", currentCards);
  }, [game, currentCards, newCard]);

  // Remember current newCard ID
  useEffect(() => {
    if (newCard?.id) {
      newCardIdRef.current = newCard.id;
    }
  }, [newCard]);

  return (
    <div className="game-board-container gap-xl">
      <div className="flex-row flex-between">
        <span className="game-title text-m text-inactive">
          {isDemo ? "Demo game" : ""}
        </span>
        <span className="game-title text-m">
          Collected cards: {currentCards?.length}/6
        </span>
      </div>

      <div className="game-board-layout">
        {currentCards?.length === 0 && !newCard && !loadingRound && !isDemo ? (
          <p>Start a round to get your first cards!</p>
        ) : newCard ? (
          <div className="game-board-layout flex-column">
            <div className="new-card-section flex-center gap-xl ">
              <div className="new-card-container flex-row flex-between liquidGlass-wrapper padding-md">
                <div className="liquidGlass-effect"></div>
                <div className="liquidGlass-tint"></div>
                <div className="liquidGlass-shine"></div>

                <div className="new-card-wrapper">
                  <img
                    src={`http://localhost:5000/images/${newCard.image}`}
                    alt={newCard.name}
                    className="new-card-image"
                  />
                </div>
                <div className="situation-description flex-column gap-xl">
                  <h3>Your situation:</h3>
                  <p>{newCard.name}</p>
                  <p className="margin-top-md text-danger">
                    Time left: {countdown} seconds
                  </p>
                  <div className="flex-center margin-top-lg">
                    <button
                      onClick={handleConfirmPlacement}
                      className="btn btn-primary"
                      disabled={proposedPosition === null}
                    >
                      Confirm
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div className="game-board-layout user-selection">
              {renderCardsAndInsertionPoints()}
            </div>
          </div>
        ) : (
          currentCards.map((card) => (
            <Card key={card.id} card={card} showBadLuckIndex={true} />
          ))
        )}
      </div>

      <div className="flex-center">
        {!newCard && !loadingRound && game.info?.status === "in_progress" && (
          <button onClick={() => startRound()} className="btn btn-primary">
            {currentCards?.length === 0 ? "Start Game" : "New Round"}
          </button>
        )}
        {game.info?.status !== "in_progress" && !loadingRound && (
          <button
            onClick={() => onGameEnd("start_new")}
            className="btn btn-primary"
          >
            Start New Game
          </button>
        )}
      </div>

      <MessageModal
        show={showModal}
        onClose={() => handleModalClose()}
        message={message}
      />
    </div>
  );
};

export default GameBoard;
