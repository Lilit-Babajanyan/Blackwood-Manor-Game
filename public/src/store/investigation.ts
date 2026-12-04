import { baseApi } from "./api/base-api";
import type { Verdict } from "@/types/auth";
import {
  configureStore,
  createSelector,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { rooms, type RoomId } from "@/data/case";
interface InvestigationState {
  room: RoomId;
  selectedClue: string | null;
  selectedSuspect: string | null;
  collectionOpen: boolean;
  verdict: (Verdict & { playerId: number }) | null;
}
const initialState: InvestigationState = {
  room: "dining",
  selectedClue: null,
  selectedSuspect: null,
  collectionOpen: false,
  verdict: null,
};
export const investigationSlice = createSlice({
  name: "investigation",
  initialState,
  reducers: {
    selectRoom(state, action: PayloadAction<RoomId>) {
      state.room = action.payload;
      state.selectedClue = null;
    },
    selectClue(state, action: PayloadAction<string | null>) {
      state.selectedClue = action.payload;
    },
    selectSuspect(state, action: PayloadAction<string | null>) {
      state.selectedSuspect = action.payload;
    },
    setCollectionOpen(state, action: PayloadAction<boolean>) {
      state.collectionOpen = action.payload;
    },
    setVerdict(
      state,
      action: PayloadAction<(Verdict & { playerId: number }) | null>,
    ) {
      state.verdict = action.payload;
    },
    resetInvestigation() {
      return initialState;
    },
  },
});
export const {
  selectRoom,
  selectClue,
  selectSuspect,
  setCollectionOpen,
  resetInvestigation,
  setVerdict,
} = investigationSlice.actions;
export function makeStore() {
  return configureStore({
    reducer: {
      investigation: investigationSlice.reducer,
      [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(baseApi.middleware),
  });
}
export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

export const selectActiveRoom = createSelector(
  [(state: RootState) => state.investigation.room],
  (id) => rooms.find((room) => room.id === id) ?? rooms[0],
);
