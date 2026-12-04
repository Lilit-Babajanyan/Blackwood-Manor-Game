import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
const fetchQuery = fetchBaseQuery({
  baseUrl: "/api",
  credentials: "include",
  prepareHeaders(headers) {
    headers.set("X-CSRF-Protection", "1");
    return headers;
  },
});
const baseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, options) => {
  const result = await fetchQuery(args, api, options);
  const url = typeof args === "string" ? args : args.url;
  if (result.error?.status === 401 && url !== "/auth/me")
    api.dispatch(baseApi.util.invalidateTags(["Session"]));
  return result;
};
export const baseApi = createApi({
  reducerPath: "api",
  baseQuery,
  tagTypes: ["Session", "Clues"],
  endpoints: () => ({}),
});
