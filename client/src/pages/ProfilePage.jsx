import { useEffect, useState } from "react";
import { useAuth } from "../components/AuthContext";
import { getUserHistory } from "../api/api";
import "../styles/pages/ProfilePage.css";
// import "../styles/_base.css";

const ProfilePage = () => {
  const { user, loading: authLoading } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      if (user && !authLoading) {
        try {
          const data = await getUserHistory(user.id);
          setHistory(data);
        } catch (err) {
          console.error("Error fetching history:", err);
          setError("Failed to load game history.");
        } finally {
          setLoading(false);
        }
      } else if (!user && !authLoading) {
        setLoading(false); // Not authenticated, no history to load
      }
    };
    fetchHistory();
  }, [user, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="container flex-center margin-top-xl">
        <div className="spinner"></div>
        <p className="margin-left-sm">Loading your profile...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container margin-top-xl text-center">
        <div className="alert alert-warning">
          Please log in to view your profile.
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container margin-top-xl text-center">
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  return (
    <div className="container profile-page text-center">
      <h1 className="profile-title">
        User Profile: <span className="text-primary">{user.username}</span>
      </h1>
      <hr />
      <h2 className="margin-bottom-lg">Game History</h2>
      {history.length === 0 ? (
        <div className="alert alert-info text-center">
          No completed games yet. Start playing!
        </div>
      ) : (
        <ul className="game-history-list">
          {history.map((game) => (
            <li key={game.id} className="history-item shadow-sm border-rounded">
              <div className="history-header">
                <h3>
                  Game on {new Date(game.start_date).toLocaleDateString()} at{" "}
                  {new Date(game.start_date).toLocaleTimeString()}
                </h3>
                <div className="flex-row gap-sm">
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
  );
};

export default ProfilePage;
