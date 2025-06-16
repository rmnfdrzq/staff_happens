import { useState, useEffect, useRef } from "react";
import Card from "./Card";
import MessageModal from "./MessageModal";
import { getActiveGame, playRound, getRandomCards } from "../api/api";
import "../styles/pages/GamePage.css";

const GameBoard = ({ initialGame, isDemo = false, onGameEnd }) => {
  const [game, setGame] = useState(initialGame);
  const [currentCards, setCurrentCards] = useState(
    initialGame.cards
      .filter((c) => c.status === "initial" || c.status === "won")
      .sort((a, b) => a.bad_luck_index - b.bad_luck_index)
  );
  const [newCard, setNewCard] = useState(null);
  const [proposedPosition, setProposedPosition] = useState(null);
  const [message, setMessage] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [loadingRound, setLoadingRound] = useState(false);
  const [roundNumber, setRoundNumber] = useState(
    initialGame.cards.filter((c) => c.round_number).length + 1
  );
  // const timerRef = useRef(null);

  console.log("game: ", game);

  // useEffect(() => {
  //   if (newCard && game.status === "in_progress") {
  //     clearInterval(timerRef.current);
  //     setCountdown(30);
  //     timerRef.current = setInterval(() => {
  //       setCountdown((prev) => {
  //         if (prev <= 1) {
  //           clearInterval(timerRef.current);
  //           handleTimeExpired();
  //           return 0;
  //         }
  //         return prev - 1;
  //       });
  //     }, 1000);
  //   }
  //   return () => clearInterval(timerRef.current); // Cleanup on unmount
  // }, [newCard, game.status]);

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

  const startRound = async () => {
    setMessage("");
    setProposedPosition(null);
    setNewCard(null);
    setShowModal(false);
    // clearInterval(timerRef.current);
    setLoadingRound(true);

    try {
      if (isDemo) {
        // For demo, pick a random card from a pre-defined set or a temporary API call
        const demoCards = await getRandomCards(1); // Fetch 1 random card for demo
        const demoNewCard = demoCards[0];
        setNewCard({
          id: demoNewCard.id,
          name: demoNewCard.name,
          image: demoNewCard.image,
          bad_luck_index: demoNewCard.bad_luck_index,
        });
      } else {
        const response = await playRound(game.id, null, null);
        if (response.game && response.game.status !== "in_progress") {
          // If game ended on the server side
          setGame(response.game);
          onGameEnd(response.game.status);
          return;
        }
        setNewCard(response.drawnCard); // Get basic info: {id, name, image}
      }
      setLoadingRound(false);
      //setCountdown(30);
    } catch (error) {
      console.error("Error starting new round:", error);
      setMessage("Error starting new round. Please try again.");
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
      setMessage("Please select a position for the new card.");
      setShowModal(true);
      return;
    }
    if (!newCard) {
      setMessage("No new card to place.");
      setShowModal(true);
      return;
    }

    // clearInterval(timerRef.current);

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
        msg = "Correct! You got the card. (Demo)";
      } else {
        msg = "Incorrect position. You did not get the card. (Demo)";
      }
      // setMessage(msg);
      // setShowModal(true);
      setNewCard(null); // End demo round
      // onGameEnd("demo_finished");
      return;
    }

    try {
      // Send proposed position to server, server verifies and updates game state
      const response = await playRound(game.id, newCard.id, proposedPosition);

      setMessage(response.message);
      setShowModal(true);

      // Fetch updated game state from server
      await fetchGameState();

      if (response.game && response.game.status !== "in_progress") {
        onGameEnd(response.game.status);
      }
      setNewCard(null); // Card processed, clear it from display
    } catch (error) {
      console.error("Error playing round:", error);
      setMessage("Error playing round. Please try again.");
      setShowModal(true);
    }
  };

  // const handleTimeExpired = async () => {
  //   clearInterval(timerRef.current);
  //   setMessage("Time expired! You did not get the card.");
  //   setShowModal(true);

  //   if (isDemo) {
  //     setNewCard(null); // End demo round
  //     onGameEnd("demo_finished");
  //     return;
  //   }

  //   try {
  //     // Notify server about timeout (proposedPositionIndex can be -1 or a special value)
  //     const response = await playRound(game.id, newCard.id, -1); // -1 indicates timeout/no choice

  //     setMessage(response.message);

  //     await fetchGameState();

  //     if (response.game && response.game.status !== "in_progress") {
  //       onGameEnd(response.game.status);
  //     }
  //     setNewCard(null);
  //   } catch (error) {
  //     console.error("Error handling time expiration:", error);
  //     setMessage("Error handling time expiration. Please try again.");
  //   }
  // };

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

  return (
    <div className="game-board-container gap-xxl">
      <div className="flex-row flex-between">
        <h2 className="game-title">{isDemo ? "Demo game" : ""}</h2>
        <h2 className="game-title">Collected cards: {currentCards.length}/6</h2>
      </div>

      <div className="game-board-layout">
        {currentCards.length === 0 ? (
          <p>Start a round to get your first cards!</p>
        ) : newCard ? (
          <div className="game-board-layout flex-column">
            <div className="new-card-section flex-center gap-xl">
              <div className="new-card-container flex-row flex-between">
                <div className="new-card-wrapper">
                  <img
                    src={`/images/${newCard.image}`}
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
                      className="btn btn-success"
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

      <div className="flex-center margin-top-lg">
        {!newCard && !loadingRound && game.info.status === "in_progress" && (
          <button onClick={startRound} className="btn btn-primary">
            {currentCards.length === 0 ? "Start Game" : "New Round"}
          </button>
        )}

        {/* {loadingRound && (
          <div className="flex-center flex-column gap-sm">
            <div className="spinner"></div>
            <p>Drawing new card...</p>
          </div>
        )} */}
      </div>

      {/* {newCard && (
        
      )} */}

      <MessageModal
        show={showModal}
        onClose={() => setShowModal(false)}
        title="Game Update"
        footer={
          <button
            className="btn btn-primary"
            onClick={() => setShowModal(false)}
          >
            OK
          </button>
        }
      >
        <p>{message}</p>
      </MessageModal>
    </div>
  );
};

export default GameBoard;
