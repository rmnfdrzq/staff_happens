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
  const [currentCards, setCurrentCards] = useState(
    initialGame.cards
      .filter((c) => c.status === "initial" || c.status === "won")
      .sort((a, b) => a.bad_luck_index - b.bad_luck_index)
  );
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
    initialGame.cards.filter((c) => c.round_number).length + 1
  );
  const timerRef = useRef(null);
  const isTimerRunningRef = useRef(false);

  const fetchGameState = async () => {
    try {
      const fetchedGame = await getActiveGame();
      setGame(fetchedGame.game);
      setCurrentCards(
        fetchedGame.cards
          .filter((c) => c.status === "initial" || c.status === "won")
          .sort((a, b) => a.bad_luck_index - b.bad_luck_index)
      );
      setRoundNumber(
        fetchedGame.cards.filter((c) => c.round_number).length + 1
      );
    } catch (error) {
      console.error("Error fetching game state:", error);
    }
  };

  useEffect(() => {
    console.log(currentCards);
  }, [currentCards]);

  const startRound = async () => {
    setMessage(defaultMessage);
    setProposedPosition(null);
    setNewCard(null); // Stop timer
    setShowModal(false);
    setLoadingRound(true);

    try {
      let drawnCardData;
      if (isDemo) {
        const demoCards = await getRandomCards(1, currentCards);
        drawnCardData = demoCards[0];
      } else {
        const response = await playRound(game.id, null, null);
        if (response.game && response.game.status !== "in_progress") {
          setGame(response.game);
          onGameEnd(response.game.status);
          setLoadingRound(false);
          return;
        }
        drawnCardData = response.drawnCard;
      }
      setNewCard(drawnCardData); // Start timer
      setLoadingRound(false);
    } catch (error) {
      console.error("Error starting new round:", error);
      setMessage({
        title: "Error",
        body: "Error starting new round. Please try again",
      });
      setShowModal(true);
      setLoadingRound(false);
    }
  };

  const handlePositionClick = (index) => {
    if (newCard) {
      setProposedPosition(index);
    }
  };

  const handleConfirmPlacement = async () => {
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

    clearInterval(timerRef.current); // Stop timer
    isTimerRunningRef.current = false;

    if (isDemo) {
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

      // setNewCard(null); // End demo round
      // onGameEnd("demo_finished"); // Finish demo game after first round

      return;
    }

    try {
      const response = await playRound(game.id, newCard.id, proposedPosition);

      setMessage({ title: "Round result", body: response.message });
      setShowModal(true);

      await fetchGameState();

      if (response.game && response.game.status !== "in_progress") {
        onGameEnd(response.game.status);
      }
      setNewCard(null); // Card processed, clear it from display
    } catch (error) {
      console.error("Error playing round:", error);
      setMessage({
        title: "Error",
        body: "Error playing round. Please try again",
      });
      setShowModal(true);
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
      elements.push(<Card key={card.id} card={card} showBadLuckIndex={true} />);
      elements.push(
        <div
          key={`pos-${index + 1}`}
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

  // Close modal window
  const handleModalClose = () => {
    if (message.title === "Round result" && isDemo) {
      setNewCard(null); // End demo round
      onGameEnd("demo_finished"); // Finish demo game after first round
    }
    setShowModal(false);
  };

  const handleTimeExpired = async () => {
    clearInterval(timerRef.current);
    isTimerRunningRef.current = false;

    setMessage({
      title: "Round result",
      body: "Time expired! You did not get the card",
    });

    setShowModal(true);

    if (!isDemo) {
      try {
        const response = await playRound(game.id, newCard.id, -1);

        setMessage({ title: "Round result", body: response.message });

        await fetchGameState();

        if (response.game && response.game.status !== "in_progress") {
          onGameEnd(response.game.status);
        }
        setNewCard(null);
      } catch (error) {
        console.error("Error handling time expiration:", error);
        setMessage({
          title: "Error",
          body: "Error handling time expiration. Please try again",
        });
      }
    }
  };

  // Timer controller
  useEffect(() => {
    if (
      newCard &&
      game.info.status === "in_progress" &&
      !isTimerRunningRef.current
    ) {
      setCountdown(30); // Reset timer in the beginning of a round
      isTimerRunningRef.current = true;

      timerRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            isTimerRunningRef.current = false;
            handleTimeExpired(); // On timeout
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (!newCard && isTimerRunningRef.current) {
      clearInterval(timerRef.current); // Stop timer
      isTimerRunningRef.current = false;
    }

    // Clear timer on unmount
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        isTimerRunningRef.current = false;
      }
    };
  }, [newCard, game.status]);

  return (
    <div className="game-board-container gap-xl">
      <div className="flex-row flex-between">
        <span className="game-title text-m text-inactive">
          {isDemo ? "Demo game" : ""}
        </span>
        <span className="game-title text-m">
          Collected cards: {currentCards.length}/6
        </span>
      </div>

      <div className="game-board-layout">
        {currentCards.length === 0 ? (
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
                {/* <Card card={newCard} showBadLuckIndex={false} /> */}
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
        {!newCard && !loadingRound && game.info.status === "in_progress" && (
          <button onClick={startRound} className="btn btn-primary">
            {currentCards.length === 0 ? "Start Game" : "New Round"}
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
