import "../styles/components/Card.css";

const Card = ({
  card,
  showBadLuckIndex = false,
  onClick,
  selected = false,
}) => {
  const cardClasses = ["card-wrapper"];
  if (onClick) {
    cardClasses.push("clickable");
  }
  if (selected) {
    cardClasses.push("selected");
  }

  const imageSrc = card.image
    ? `/images/${card.image}`
    : "https://placehold.co/150x120/cccccc/333333?text=No+Image";

  return (
    <div className={cardClasses.join(" ")} onClick={onClick}>
      <img src={imageSrc} alt={card.name} className="card-image" />
      <div className="card-body">
        <h3 className="card-title">{card.name}</h3>
        {showBadLuckIndex && (
          <p className="card-text">Index: {card.bad_luck_index}</p>
        )}
      </div>
    </div>
  );
};

export default Card;
