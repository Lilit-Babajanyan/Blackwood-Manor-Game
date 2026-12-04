import { baseApi } from "./base-api";
import type { CluesResponse, Discovery, Verdict } from "@/types/auth";
export const cluesApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getClues: build.query<CluesResponse, number>({
      query: () => "/clues",
      providesTags: ["Clues"],
      keepUnusedDataFor: 0,
    }),
    discoverClue: build.mutation<{ clue: Discovery }, string>({
      query: (clueId) => ({ url: "/clues", method: "POST", body: { clueId } }),
      invalidatesTags: ["Clues"],
    }),
    submitTheory: build.mutation<
      Verdict,
      { characterIds: string[]; motiveId: string }
    >({ query: (body) => ({ url: "/theory", method: "POST", body }) }),
  }),
});
export const {
  useGetCluesQuery,
  useDiscoverClueMutation,
  useSubmitTheoryMutation,
} = cluesApi;
