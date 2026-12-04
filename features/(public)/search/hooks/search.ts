import { appointment } from "@/shared/constants/types/appointmentType";
import axios from "axios";
import { useState, useEffect, useCallback, useRef } from "react";
import getSearchData from "../services/getSearchData";

export const useSearch = (value: string) => {
  const [searchResult, setSearchResult] = useState<appointment[]>();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const requestSequence = useRef(0);

  const searchForValue = useCallback(async (searchValue: string) => {
    const requestId = ++requestSequence.current;
    const cleanString = searchValue.replace(/[\s\.]+/g, "").length;
    if (cleanString < 3) {
      setSearchResult(undefined);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const { rows, message, success } = await getSearchData(searchValue);
      if (requestId !== requestSequence.current) return;

      if (!success) {
        setSearchResult([]);
        setError(message || "Search failed. Please try again.");
        return;
      }
      setSearchResult(rows);
    } catch (error) {
      if (requestId !== requestSequence.current) return;

      const responseData = axios.isAxiosError(error) ? error.response?.data : undefined;
      const responseMessage =
        responseData && typeof responseData === "object"
          ? (responseData as { message?: unknown; error?: unknown }).message ??
            (responseData as { error?: unknown }).error
          : undefined;
      const errorMessage =
        typeof responseMessage === "string"
          ? responseMessage
          : error instanceof Error && error.message
            ? error.message
            : "Search failed. Please try again.";

      setSearchResult([]);
      setError(errorMessage);
    } finally {
      if (requestId === requestSequence.current) {
        setLoading(false);
      }
    }
  }, []);

  const refetch = useCallback(() => searchForValue(value), [searchForValue, value]);

  useEffect(() => {
    requestSequence.current += 1;
    const timeoutId = window.setTimeout(() => {
      void searchForValue(value);
    }, 500);

    return () => window.clearTimeout(timeoutId);
  }, [value, searchForValue]);

  return { loading, error, searchResult, refetch };
};
