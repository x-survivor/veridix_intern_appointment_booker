import { appointment } from "@/shared/constants/types/appointmentType";
import axios from "axios";
import { useState, useEffect, useCallback, useRef } from "react";
import getSearchData from "../services/getSearchData";

export const useSearch = (value: string) => {
  const [searchResult, setSearchResult] = useState<appointment[]>();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<unknown | null>(null);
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
        setError({ message });
        return;
      }
      setSearchResult(rows);
    } catch (error) {
      if (requestId !== requestSequence.current) return;

      if (axios.isAxiosError(error)) {
        setSearchResult([]);
        setError(error.response?.data?.message);
      } else {
        setError(error);
      }
    } finally {
      if (requestId === requestSequence.current) {
        setLoading(false);
        setError(null);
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
