export const getCards = async (db) => {
  return await db.all("SELECT * FROM cards");
};

export const getRandomCards = async (db, count) => {
  return await db.all("SELECT * FROM cards ORDER BY RANDOM() LIMIT ?", [count]);
};

export const getCardById = async (db, cardId) => {
  return await db.get("SELECT * FROM cards WHERE id = ?", [cardId]);
};

export const getCardsByIds = async (db, cardIds) => {
  if (!cardIds || cardIds.length === 0) {
    return [];
  }
  const placeholders = cardIds.map(() => "?").join(",");
  return await db.all(
    `SELECT * FROM cards WHERE id IN (${placeholders})`,
    cardIds
  );
};
