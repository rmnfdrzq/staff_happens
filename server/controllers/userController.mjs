import Game from "../models/game.mjs";

const userController = {
  /**
   * Retrieves the game history for a specific user.
   * This method fetches all games played by the user and includes
   * details of all cards involved in each game (initial, won, lost status, name, round number).
   * @param {Object} req The Express request object.
   * @param {Object} res The Express response object.
   * @returns {Promise<void>} A promise that resolves when the response is sent.
   */
  history: async (req, res) => {
    const requestedUserId = parseInt(req.params.id, 10);
    const authenticatedUserId = req.user.id;

    if (isNaN(requestedUserId) || requestedUserId !== authenticatedUserId) {
      console.warn(
        `User ${authenticatedUserId} attempted to access history for user ID ${requestedUserId}. Access denied.`
      );
      return res.status(403).json({
        message: "Access denied. You can only view your own game history.",
      });
    }

    try {
      // Get all games for the user
      const userGames = await Game.getAllGamesByUserId(authenticatedUserId);

      if (!userGames || userGames.length === 0) {
        console.log(
          `No game history found for user ID ${authenticatedUserId}.`
        );
        return res.status(200).json({
          history: [],
          message: "No game history found for this user.",
        });
      }

      const gamesWithDetails = await Promise.all(
        userGames.map(async (game) => {
          const gameCards = await Game.getGameCards(game.id); // Get all cards for the game

          // Format cards for response
          const formattedCards = gameCards.map((card) => ({
            cardId: card.card_id,
            name: card.name,
            status: card.status,
            roundNumber: card.round_number > 0 ? card.round_number : null,
            badLuckIndex: card.bad_luck_index,
            image: card.image,
          }));

          const initialCards = formattedCards.filter(
            (card) => card.status === "initial"
          );

          return {
            gameId: game.id,
            status: game.status,
            cardsCollectedInTotal: game.cards_collected + initialCards.length,
            startDate: game.start_date,
            endDate: game.end_date,
            allCards: formattedCards.sort((a, b) => {
              // Initial cards first, then sorted by round, then sorted by bad luck index
              if (a.status === "initial" && b.status !== "initial") return -1;
              if (b.status === "initial" && a.status !== "initial") return 1;

              if (a.roundNumber && b.roundNumber) {
                return a.roundNumber - b.roundNumber;
              }
              return a.badLuckIndex - b.badLuckIndex;
            }),
          };
        })
      );

      // Send formated history
      res.status(200).json({ history: gamesWithDetails });
    } catch (error) {
      console.error(
        "userController.history: Error fetching game history:",
        error
      );
      res.status(500).json({
        message: "Internal server error while fetching game history.",
      });
    }
  },
};

export default userController;
