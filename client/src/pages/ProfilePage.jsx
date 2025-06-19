import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { getUserHistory } from "../api/api";
import MessageModal from "../components/modals/MessageModal";
import Loader from "../components/Loader";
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

  // Close modal window
  const handleModalClose = async () => {
    setShowModal(false);
  };

  useEffect(() => {
    const fetchHistory = async () => {
      if (user && !authLoading) {
        try {
          const data = await getUserHistory(user.id);
          setHistory(data);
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
        <h1 className="profile-title">
          User Profile: <span className="text-primary">{user.username}</span>
        </h1>
        <h2 className="margin-bottom-lg">Game History</h2>
        {history.length === 0 ? null : (
          // <div className="alert alert-info text-center">
          //   No completed games yet. Start playing!
          // </div>
          <ul className="game-history-list">
            {history.map((game) => (
              <li key={game.id} className="history-item shadow-sm">
                <div className="history-header">
                  <h3>
                    Game on {new Date(game.start_date).toLocaleDateString()} at{" "}
                    {new Date(game.start_date).toLocaleTimeString()}
                  </h3>
                  <div className="flex-row gap-s">
                    <span
                      className={`history-status-badge ${
                        game.status === "won" ? "won" : "lost"
                      }`}
                    >
                      {game.status.toUpperCase()}
                    </span>
                    <span className="history-status-badge">
                      Collected: {game.cards_collected}
                    </span>
                  </div>
                </div>
                <p className="text-left">
                  <strong>Cards Involved:</strong>
                </p>
                <ul className="history-card-list text-left">
                  {game.cards.map((card, cardIndex) => (
                    <li key={cardIndex} className="history-card-item">
                      <span>{card.name}</span>
                      <span className="history-card-status">
                        (
                        {card.status === "won"
                          ? "Won"
                          : card.status === "lost"
                          ? "Lost"
                          : "Initial"}
                        ){card.round_number && ` (Round ${card.round_number})`}
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
