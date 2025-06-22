import { createSlice } from "@reduxjs/toolkit";

const defaulGame = {
  info: null,
  cards: [],
};

const gameSlice = createSlice({
  name: "current_game",
  initialState: defaulGame,
  reducers: {
    setGame: (state, action) => {
      state.info = action.payload.info;
      state.cards = action.payload.cards;
    },
    resetGame: (state) => {
      state.info = defaulGame.info;
      state.cards = defaulGame.cards;
    },
    setGameCards: (state, action) => {
      state.cards = action.payload;
    },
  },
});

export const { setGame, resetGame, setGameCards } = gameSlice.actions;

export default gameSlice.reducer;
