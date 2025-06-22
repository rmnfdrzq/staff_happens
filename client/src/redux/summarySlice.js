import { createSlice } from "@reduxjs/toolkit";

const defaultSummaryDetails = {
  gameId: null,
  outcome: "",
  totalCardsCollected: 0,
  totalCardsLost: 0,
  allGameCards: [],
};

const summarySlice = createSlice({
  name: "summary",
  initialState: defaultSummaryDetails,
  reducers: {
    setSummary: (state, action) => {
      state.gameId = action.payload.gameId;
      state.outcome = action.payload.outcome;
      state.totalCardsCollected = action.payload.totalCardsCollected;
      state.totalCardsLost = action.payload.totalCardsLost;
      state.allGameCards = action.payload.allGameCards;
    },
    resetSummary: (state) => {
      state.gameId = defaultSummaryDetails.gameId;
      state.outcome = defaultSummaryDetails.outcome;
      state.totalCardsCollected = defaultSummaryDetails.totalCardsCollected;
      state.totalCardsLost = defaultSummaryDetails.totalCardsLost;
      state.allGameCards = defaultSummaryDetails.allGameCards;
    },
  },
});

export const { setSummary, resetSummary } = summarySlice.actions;

export default summarySlice.reducer;
