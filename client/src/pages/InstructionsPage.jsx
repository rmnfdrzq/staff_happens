import { Link } from "react-router-dom";
import "../styles/pages/InstructionsPage.css";

const InstructionsPage = () => {
  return (
    <div className="container instructions-page text-center flex-column flex-center gap-l">
      <h1 className="instructions-title">How to Play "Stuff Happens"</h1>
      <p className="instructions-lead">
        "Stuff Happens" is a single-player web adaptation of the popular board
        game. Your goal is to collect 6 "horrible situation" cards by correctly
        guessing their "bad luck index".
      </p>

      <div className="instructions-block liquidGlass-wrapper">
        <div className="liquidGlass-effect"></div>
        <div className="liquidGlass-tint"></div>
        <div className="liquidGlass-shine"></div>

        <div className="instructions-block_info gap-m flex-column flex-center">
          <h2 className="instructions-section-title">Game Setup</h2>
          <ul className="instructions-list text-left">
            <li className="instructions-list-item">
              The game starts with you receiving 3 random "horrible situation"
              cards. You will see their name, image, and their unique bad luck
              index (from 1 to 100).
            </li>
            <li className="instructions-list-item">
              Your initial cards are automatically sorted by their bad luck
              index in ascending order.
            </li>
          </ul>
        </div>
      </div>

      <div className="instructions-block liquidGlass-wrapper">
        <div className="liquidGlass-effect"></div>
        <div className="liquidGlass-tint"></div>
        <div className="liquidGlass-shine"></div>

        <div className="instructions-block_info gap-m flex-column flex-center">
          <h2 className="instructions-section-title">Rounds</h2>
          <ul className="instructions-list text-left">
            <li className="instructions-list-item">
              Each round, a new "horrible situation" card will be presented. You
              will see its name and image, but NOT its bad luck index.
            </li>
            <li className="instructions-list-item">
              Your task is to guess where this new card's bad luck index falls
              among your currently held cards. You must click on the correct
              insertion point.
            </li>
            <li className="instructions-list-item">
              You have 30 seconds to make your decision.
            </li>
            <li className="instructions-list-item">
              If you guess correctly, you win the card! It's added to your
              collection, and its full details are revealed.
            </li>
            <li className="instructions-list-item">
              If you fail to guess correctly or time expires, you do not get the
              card. It's discarded and won't appear again.
            </li>
            <li className="instructions-list-item">
              After each round, a message will display, and you will confirm
              readiness for the next round.
            </li>
          </ul>
        </div>
      </div>

      <div className="instructions-block liquidGlass-wrapper">
        <div className="liquidGlass-effect"></div>
        <div className="liquidGlass-tint"></div>
        <div className="liquidGlass-shine"></div>

        <div className="instructions-block_info gap-m flex-column flex-center">
          <h2 className="instructions-section-title">Game End Conditions</h2>
          <ul className="instructions-list text-left">
            <li className="instructions-list-item">
              <strong>Win Condition:</strong> Collect a total of 6 cards.
            </li>
            <li className="instructions-list-item">
              <strong>Lose Condition:</strong> Fail to guess the correct
              location for three different horrible situations.
            </li>
          </ul>
        </div>
      </div>

      <div className="instructions-block liquidGlass-wrapper">
        <div className="liquidGlass-effect"></div>
        <div className="liquidGlass-tint"></div>
        <div className="liquidGlass-shine"></div>

        <div className="instructions-block_info gap-m flex-column flex-center">
          <h2 className="instructions-section-title">User Types</h2>
          <ul className="instructions-list text-left">
            <li className="instructions-list-item">
              <strong>Registered Users:</strong> Play full games, progress is
              saved, and game history is visible on your profile.
            </li>
            <li className="instructions-list-item">
              <strong>Anonymous Users (Visitors):</strong> Can view instructions
              and play only demo games (single round). History is not saved.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default InstructionsPage;
