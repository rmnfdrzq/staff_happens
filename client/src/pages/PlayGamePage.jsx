import { useState, useEffect, useRef, useMemo } from "react";
import Card from "../components/Card";
import MessageModal from "../components/modals/MessageModal";
import {
  getActiveGame,
  getRandomCards,
  getGameDetails,
  playRound,
} from "../api/api";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { resetSummary, setSummary } from "../redux/summarySlice";
import { resetGame, setGame, setGameCards } from "../redux/gameSlice";
import "../styles/pages/GamePage.css";

const PlayGamePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const currentGame = useSelector((state) => state.game);
  const currentSummary = useSelector((state) => state.summary);

  const [currentCards, setCurrentCards] = useState([]);
  // const [currentCards, setCurrentCards] = useState(
  //   currentGame.cards
  //     ?.filter((c) => c.status === "initial" || c.status === "won")
  //     .sort((a, b) => a.bad_luck_index - b.bad_luck_index)
  // );
  const [newCard, setNewCard] = useState(null);
  const [proposedPosition, setProposedPosition] = useState(null);
  const [showSummary, setShowSummary] = useState(false);
  const defaultMessage = {
    navigate: undefined,
    title: undefined,
    body: undefined,
  };
  const [message, setMessage] = useState(defaultMessage);
  const [loadingPage, setLoadingPage] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [loadingRound, setLoadingRound] = useState(false);
  const [isDemo, setIsDemo] = useState(true);
  const [roundNumber, setRoundNumber] = useState(
    currentGame.cards?.filter((c) => c.round_number).length + 1
  );
  const timerRef = useRef(null);
  const isTimerRunningRef = useRef(false);
  const isActionInProgressRef = useRef(false);
  const newCardIdRef = useRef(null);
  const initialLoadRef = useRef(true);

  const TIME = 30; // 30 seconds for timer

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
          dispatch(setGame(response.game));
        } else {
          // await fetchGameState(); // Refresh game state for next round if game is still in progress
          if (response.game) {
            dispatch(setGame(response.game));
          } else {
            await getActiveGameAndDispatch();
          }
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

  const getActiveGameAndDispatch = async () => {
    try {
      const fetchedGame = await getActiveGame();
      if (fetchedGame && fetchedGame.info !== null) {
        dispatch(setGame(fetchedGame));
      }
    } catch (error) {
      console.error("Error fetching active game state:", error);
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
        const response = await getRandomCards(1, currentGame.info.id);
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
    await executePlayRound(currentGame.info.id, null, -2);
  };

  const handlePositionClick = (index) => {
    if (newCard && !isActionInProgressRef.current) {
      // Ensure no action is in progress
      setProposedPosition(index);
    }
  };

  // Submit user insertion choice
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

        const sortedCards = updatedCards.sort(
          (a, b) => a.bad_luck_index - b.bad_luck_index
        );
        setCurrentCards(
          sortedCards?.filter(
            (c) => c.status === "initial" || c.status === "won"
          )
        );
        dispatch(setGameCards(sortedCards));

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

    await executePlayRound(currentGame.info.id, newCard.id, proposedPosition);
  };

  // Close modal window
  const handleModalClose = async () => {
    setShowModal(false);

    if (!isDemo && currentGame.info === undefined) {
      handleGameEnd("full_game_finished"); // Pass the updated game object to parent
      return;
    }

    if (isDemo && message.title === "Round result") {
      handleGameEnd("demo_finished"); // Finish demo game after 1st round
      return;
    }
  };

  // Handle countdown finish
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
      const sortedCards = updatedCards.sort(
        (a, b) => a.bad_luck_index - b.bad_luck_index
      );
      setCurrentCards(
        sortedCards?.filter((c) => c.status === "initial" || c.status === "won")
      );
      dispatch(setGameCards(sortedCards));

      setNewCard(null);
      setProposedPosition(null);
      return;
    }

    if (newCardIdRef.current) {
      await executePlayRound(currentGame.info.id, newCardIdRef.current, -1); // -1 indicates timeout
    } else {
      console.error(
        "handleTimeExpired: newCardIdRef.current was null, no card to send as lost."
      );
      setLoadingRound(false);
      isActionInProgressRef.current = false;
    }
  };

  // Finish game handler
  const handleGameEnd = async (finalGameData) => {
    setShowSummary(true);
    let outcomeText = "";
    let finalCollectedCards = 0;
    let finalLostCardsCount = 0;
    let allGameCardsForSummary = [];

    if (finalGameData === "start_new") {
      navigate("/game");
      dispatch(resetGame());
      dispatch(resetSummary());
      setShowSummary(false);
      return;
    }

    if (isDemo && finalGameData === "demo_finished") {
      outcomeText = finalGameData;

      finalCollectedCards = currentGame.cards.filter(
        (card) => card.status === "initial" || card.status === "won"
      );

      finalLostCardsCount = currentGame.cards.filter(
        (card) => card.status === "lost"
      ).length;

      allGameCardsForSummary = currentGame.cards;
    } else {
      if (
        currentGameId &&
        typeof currentGameId === "number" &&
        finalGameData === "full_game_finished"
      ) {
        try {
          outcomeText = finalGameData;

          const gameDetailsResponse = await getGameDetails(currentGameId);

          if (gameDetailsResponse && gameDetailsResponse.cards) {
            allGameCardsForSummary = gameDetailsResponse.cards;

            finalCollectedCards = gameDetailsResponse.cards.filter(
              (card) => card.status === "initial" || card.status === "won"
            );

            finalLostCardsCount = gameDetailsResponse.cards.filter(
              (card) => card.status === "lost"
            ).length;

            // outcomeText = gameDetailsResponse.info.status;
          } else {
            console.error(
              "GamePage: Could not fetch all cards for summary via getGameDetails."
            );
            // Fallback to displaying counts from finalGameData if full cards can't be fetched
            finalCollectedCards = 0;
            finalLostCardsCount = 0;
          }
        } catch (err) {
          console.error(
            "GamePage: Error fetching full game details for summary:",
            err
          );
          setMessage({
            title: "Error",
            body: "Failed to load game summary due to a server error",
          });
          setShowModal(true);
          finalCollectedCards = 0;
          finalLostCardsCount = 0;
        }
      } else {
        console.error(
          "GamePage: handleGameEnd received unexpected finalGameData:",
          finalGameData
        );
        outcomeText = "unknown";
      }
    }

    const summaryPayload = {
      gameId: currentGame.id,
      outcome: outcomeText,
      totalCardsCollected: finalCollectedCards.length,
      totalCardsLost: finalLostCardsCount,
      allGameCards: [...allGameCardsForSummary].sort(
        (a, b) => a.bad_luck_index - b.bad_luck_index
      ),
    };
    dispatch(setSummary(summaryPayload));
  };

  // Render array of current cards and insertion points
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

  const currentPath = useLocation().pathname;

  // Get current game ID from the URL
  const currentGameId = useMemo(() => {
    const segments = currentPath.split("/").filter(Boolean);
    const foundedSegment = segments.length >= 2 ? segments[1] : null;
    return isNaN(Number(foundedSegment))
      ? foundedSegment
      : Number(foundedSegment);
  }, [currentPath]);

  // Handle Game ID in the URL change
  useEffect(() => {
    if (!currentGameId) return;
    if (initialLoadRef.current) {
      initialLoadRef.current = false; // Only on the first load

      if (currentGameId === currentGame.info?.id) {
        // Define isDemo status
        if (currentGameId === "demo") setIsDemo(true);
        else setIsDemo(false);
      } else {
        if (
          currentGame.info === null &&
          currentSummary.gameId === null &&
          !initialLoadRef.current
        ) {
          setMessage({
            navigate: "/game",
            title: "Game reloaded",
            body: "Now you will be redirected to Start Game page. You will be able to enter the gama again",
          });
          setShowModal(true);
        }
      }
    }
  }, [currentGameId]);

  useEffect(() => {
    if (currentGame.info !== null && currentGame.info !== undefined) {
      setIsDemo(currentGame.info.id === "demo");

      setCurrentCards(
        currentGame.cards
          ?.filter((c) => c.status === "initial" || c.status === "won")
          .sort((a, b) => a.bad_luck_index - b.bad_luck_index) || []
      );
      setRoundNumber(
        (currentGame.cards?.filter((c) => c.round_number > 0).length || 0) + 1
      );

      setLoadingPage(false);

      if (initialLoadRef.current) {
        initialLoadRef.current = false;
        if (
          currentGame.info.id !== currentGameId &&
          currentGameId !== "demo" &&
          typeof currentGameId === "number"
        ) {
          setMessage({
            navigate: `/game/${currentGame.info.id}`,
            title: "Active Game Found",
            body: "You have an active game. Redirecting to it.",
          });
          setShowModal(true);
        }
      }
    } else {
      if (
        !initialLoadRef.current &&
        typeof currentGameId === "number" &&
        currentGameId !== null
      ) {
        getActiveGameAndDispatch();
      } else if (currentGameId === "demo" && initialLoadRef.current) {
        dispatch(
          setGame({
            info: {
              id: "demo",
              status: "in_progress",
              cards_collected: 0,
              cards_lost: 0,
            },
            cards: [],
          })
        );
        setLoadingPage(false);
        initialLoadRef.current = false;
      } else if (currentGameId === null && initialLoadRef.current) {
        setMessage({
          navigate: "/",
          title: "Invalid Game ID",
          body: "No game ID provided. Please start a new game.",
        });
        setShowModal(true);
        setLoadingPage(false);
        initialLoadRef.current = false;
      }
    }
  }, [currentGame.info, currentGame.cards, dispatch, currentGameId, navigate]);

  useEffect(() => {
    console.log("newCard: ", newCard);
  }, [newCard]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        isTimerRunningRef.current = false;
      }
    };
  }, []);

  // Remember current newCard ID
  useEffect(() => {
    if (newCard?.id) {
      newCardIdRef.current = newCard.id;
    }
  }, [newCard]);

  return (
    <div className="container">
      <div className="game-page">
        {/* Loading placeholder */}
        {!currentGame.info && !showSummary && (
          <div className="flex-center margin-top-xl">
            <div className="spinner"></div>
            <p className="margin-left-sm">Loading...</p>
          </div>
        )}

        {/* Game window */}
        {currentGame.info !== null &&
          currentGame.info !== undefined &&
          !showSummary && (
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
                {currentCards?.length === 0 &&
                !newCard &&
                !loadingRound &&
                !isDemo ? (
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
                  currentCards?.map((card) => (
                    <Card key={card.id} card={card} showBadLuckIndex={true} />
                  ))
                )}
              </div>

              <div className="flex-center">
                {!newCard &&
                  !loadingRound &&
                  currentGame.info?.status === "in_progress" && (
                    <button
                      onClick={() => startRound()}
                      className="btn btn-primary"
                    >
                      {currentCards?.length === 0 ? "Start Game" : "New Round"}
                    </button>
                  )}
                {currentGame.info?.status !== "in_progress" &&
                  !loadingRound && (
                    <button
                      onClick={() => handleGameEnd("start_new")}
                      className="btn btn-primary"
                    >
                      Start New Game
                    </button>
                  )}
              </div>
            </div>
          )}

        {/* Summary window */}
        {showSummary && (
          <div className="game-summary-section">
            <div className="game-summary-info flex-column w-100 flex-center gap-l">
              <div>
                <h2 className="game-title">
                  {currentSummary.outcome === "demo_finished"
                    ? "Demo game finished!"
                    : "Game finished!"}
                </h2>
              </div>
              <h3>
                You collected {currentSummary.totalCardsCollected}/6 cards:
              </h3>
              <div className="game-summary_cards-list flex-row flex-center gap-m">
                {currentSummary.allGameCards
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

        <MessageModal
          show={showModal}
          onClose={() => handleModalClose()}
          message={message}
        />
      </div>
    </div>
  );
};

export default PlayGamePage;
