"use client";
import { useCallback } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import {
  useGetCluesQuery,
  useDiscoverClueMutation,
} from "@/store/api/clues-api";
import { useAuth } from "./auth-context";
import { friendlyError } from "@/lib/errors";
export function useProgress() {
  const { user } = useAuth();
  const query = useGetCluesQuery(user?.id ?? skipToken, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });
  const [discover] = useDiscoverClueMutation();
  const save = useCallback(
    async (id: string) => {
      if (!user) throw new Error("Log in before saving evidence.");
      await discover(id).unwrap();
    },
    [user, discover],
  );
  return {
    clues: query.currentData?.discoveries ?? [],
    loading: !!user && query.isLoading,
    error: query.error ? friendlyError(query.error) : null,
    save,
    retry: () => {
      void query.refetch();
    },
  };
}
