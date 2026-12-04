import { baseApi } from "./base-api";
import type { AuthResponse } from "@/types/auth";
export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    me: build.query<AuthResponse, void>({
      async queryFn(_arg, _api, _extra, query) {
        const result = await query("/auth/me");
        if (result.error?.status === 401) return { data: { user: null } };
        if (result.error) return { error: result.error };
        return { data: result.data as AuthResponse };
      },
      providesTags: ["Session"],
    }),
    register: build.mutation<
      AuthResponse,
      { username: string; email: string; password: string }
    >({
      query: (body) => ({ url: "/auth/register", method: "POST", body }),
      invalidatesTags: ["Session", "Clues"],
    }),
    login: build.mutation<AuthResponse, { email: string; password: string }>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
      invalidatesTags: ["Session", "Clues"],
    }),
    logout: build.mutation<void, void>({
      query: () => ({ url: "/auth/logout", method: "POST", body: {} }),
    }),
  }),
});
export const {
  useMeQuery,
  useRegisterMutation,
  useLoginMutation,
  useLogoutMutation,
} = authApi;
