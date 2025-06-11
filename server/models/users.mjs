export const getUserByUsername = async (db, username) => {
  return await db.get("SELECT * FROM users WHERE username = ?", [username]);
};

export const getUserById = async (db, id) => {
  return await db.get("SELECT * FROM users WHERE id = ?", [id]);
};
