import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { getUserHistory } from "../api/api";
import MessageModal from "../components/modals/MessageModal";
import Loader from "../components/Loader";
import Card from "../components/Card";
import "../styles/pages/ProfilePage.css";

const ProfilePage = () => {
  const { user, loading: authLoading } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const defaultMessage = {
    navigate: undefined,
    title: undefined,
    body: undefined,
  };
  const [message, setMessage] = useState(defaultMessage);
  const [showModal, setShowModal] = useState(false);

  const formatDate = (stringDate) => {
    const date = new Date(stringDate);

    const datePart = date
      .toLocaleDateString("en-CA", {
        // YYYY-MM-DD
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      })
      .replace(/\//g, "-");

    const timePart = date.toLocaleTimeString("en-US", {
      // HH:MM
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23", // For 24-hours format
    });

    return datePart + " " + timePart;
  };

  // Close modal window
  const handleModalClose = async () => {
    setShowModal(false);
  };

  useEffect(() => {
    const fetchHistory = async () => {
      if (user && !authLoading) {
        try {
          const data = await getUserHistory(user.id);
          console.log("history: ", data.history);
          setHistory(data.history);
        } catch (err) {
          console.error("Error fetching history:", err);
          setMessage({ title: "Error", body: "Failed to load game history" });
          setShowModal(true);
        } finally {
          setLoading(false);
        }
      } else if (!user && !authLoading) {
        setLoading(false); // Not authenticated, no history to load
        setMessage({
          title: "Error",
          body: "Please log in to view your profile",
        });
        setShowModal(true);
      }
    };
    fetchHistory();
  }, [user, authLoading]);

  return (
    <div className="container ">
      {/* Loading placeholder */}
      {(authLoading || loading) && <Loader />}

      <MessageModal
        show={showModal}
        onClose={() => handleModalClose()}
        message={message}
      />

      <div className="profile-page text-center">
        {history?.length === 0 ? null : (
          <div className="flex-column w-100">
            <h1 className="profile-title">Game History</h1>
            <ul className="game-history-list flex-column gap-xl">
              {history?.map((game) => (
                <li key={game.id} className="history-item liquidGlass-wrapper">
                  <div className="liquidGlass-effect"></div>
                  <div className="liquidGlass-tint"></div>
                  <div className="liquidGlass-shine"></div>

                  <div className="history-item_main-info flex-column w-100 gap-s">
                    <div className="history-header">
                      <div className="flex-row gap-s">
                        <h3>{formatDate(game.endDate)}</h3>
                        <span
                          className={`history-status-badge ${
                            game.status === "won" ? "won" : "lost"
                          }`}
                        >
                          {game.status.toUpperCase()}
                        </span>
                      </div>
                      <span className="history-secondary-info">
                        Collected cards: {game.cardsCollectedInTotal}/6
                      </span>
                    </div>
                    <div className="cards-involved-title">
                      <span className="history-secondary-info">
                        Cards involved:
                      </span>
                    </div>
                    <ul className="history-card-list text-left">
                      <div className="history-cards-container">
                        {game?.allCards?.map((card, cardIndex) => (
                          <li key={cardIndex} className="history-card-item">
                            <div className="history-card-item_header flex-row flex-between">
                              <span
                                className={`history-status-badge ${
                                  card.status === "won"
                                    ? "won"
                                    : card.status === "lost"
                                    ? "lost"
                                    : "initial"
                                }`}
                              >
                                {card.status === "won"
                                  ? "Won"
                                  : card.status === "lost"
                                  ? "Lost"
                                  : "Initial"}
                              </span>
                              <span className="history-card-status">
                                {card.roundNumber &&
                                  `Round: ${card.roundNumber}`}
                              </span>
                            </div>
                            <Card
                              key={cardIndex}
                              card={card}
                              showBadLuckIndex={true}
                            />
                          </li>
                        ))}
                      </div>
                    </ul>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
