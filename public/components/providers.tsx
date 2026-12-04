"use client";
import { useRef, useEffect, type ReactNode } from "react";
import { Provider } from "react-redux";
import { makeStore, type AppStore } from "@/store/investigation";
import { AuthProvider } from "@/context/auth-context";
import { setupListeners } from "@reduxjs/toolkit/query";
export function Providers({ children }: { children: ReactNode }) {
  const store = useRef<AppStore | null>(null);
  if (!store.current) store.current = makeStore();
  useEffect(() => setupListeners(store.current!.dispatch), []);
  return (
    <Provider store={store.current}>
      <AuthProvider>{children}</AuthProvider>
    </Provider>
  );
}
