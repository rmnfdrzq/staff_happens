import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { getUserHistory } from "../api/userAPI";
import MessageModal from "../components/modals/MessageModal";
import Loader from "../components/UI/Loader";
import Card from "../components/UI/Card";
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

  /**
   * Formats an ISO 8601 date string into a "YYYY-MM-DD HH:MM" string.
   * This function uses the client's local timezone for date and time conversion.
   *
   * @param {string} stringDate The date string to format, expected to be in ISO 8601 format ("2025-06-19T23:44:32.821Z").
   * @returns {string} The formatted date and time string ("2025-06-19 23:44").
   * Returns an "Invalid Date" string if the input `stringDate` cannot be parsed into a valid Date object.
   */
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

  useEffect(() => {
    const fetchHistory = async () => {
      if (user && !authLoading) {
        try {
          const data = await getUserHistory(user.id);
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
        onClose={() => setShowModal(false)}
        message={message}
      />

      <div className="profile-page text-center">
        {history?.length === 0 ? (
          <h2 className="profile-title">No games yet</h2>
        ) : (
          <div className="flex-column w-100">
            <h2 className="profile-title">Game History</h2>
            <ul className="game-history-list flex-column gap-xl">
              {history?.map((game) => (
                <li key={game.id} className="history-item liquidGlass-wrapper">
                  <div className="liquidGlass-effect"></div>
                  <div className="liquidGlass-tint"></div>
                  <div className="liquidGlass-shine"></div>

                  <div className="history-item_main-info flex-column w-100 gap-s">
                    <div className="history-header">
                      <div className="flex-row flex-center gap-s">
                        <h4>
                          {game.status !== "in_progress"
                            ? formatDate(game.endDate)
                            : formatDate(game.startDate)}
                        </h4>
                        <span
                          className={`history-status-badge game-bage ${
                            game.status === "won"
                              ? "won"
                              : game.status === "lost"
                              ? "lost"
                              : "in_progress"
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
