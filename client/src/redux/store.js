import { configureStore } from "@reduxjs/toolkit";
import summaryReducer from "./summarySlice";
import gameReducer from "./gameSlice";

const store = configureStore({
  reducer: {
    summary: summaryReducer,
    game: gameReducer,
  },
});

export default store;
