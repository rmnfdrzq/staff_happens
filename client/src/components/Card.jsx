import { useEffect, useRef } from "react";
import "../styles/components/Card.css";
import "../styles/glassEffect.css";

const Card = ({
  card,
  showBadLuckIndex = false,
  onClick,
  selected = false,
}) => {
  const imageSrc = `http://localhost:5000/images/${card.image}`;

  return (
    <div
      className={`card-wrapper ${onClick ? "clickable" : ""} ${
        selected ? "selected" : ""
      } liquidGlass-wrapper`}
      onClick={onClick}
    >
      <div className="liquidGlass-effect"></div>
      <div className="liquidGlass-tint"></div>
      <div className="liquidGlass-shine"></div>

      <div className="card-image-container">
        <img src={imageSrc} alt={card.name} className="card-image" />
      </div>

      <div className="card-body">
        <h3 className="card-title text-sm">{card.name}</h3>
        {showBadLuckIndex && (
          <p className="card-text text-s">
            Index:{" "}
            {card.bad_luck_index ? card.bad_luck_index : card.badLuckIndex}
          </p>
        )}
      </div>
    </div>
  );
};

export default Card;
