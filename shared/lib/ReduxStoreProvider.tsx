"use client";

import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { makeStore, AppStore } from "./ReduxStore";

export default function ReduxStoreProvider({
  children,
  fallback,
}: {
  children: React.ReactNode;
  fallback: React.ReactNode;
}) {
  const [storeInstance, setStoreInstance] = useState<AppStore | null>(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setStoreInstance(makeStore());
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  if (!storeInstance) {
    return fallback;
  }

  return <Provider store={storeInstance}>{children}</Provider>;
}
