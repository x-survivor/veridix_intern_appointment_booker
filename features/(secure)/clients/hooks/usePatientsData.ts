import { clientsType } from "@/shared/constants/types/clientsType";
import axios from "axios";
import { useState, useEffect, useCallback } from "react";
import { getClients } from "../services/getClients";
import { debounce } from "@/shared/utils/debounce";

export const usePatientsData = (pageNumber: number = 1, pageLimit: number = 10, queryData: string = "") => {
  const [patientsData, setPatientsData] = useState<clientsType[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isError, setError] = useState<string | undefined | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalData, setTotalData] = useState<number>(0);

  const refetch = useCallback(
    async (page: number = pageNumber, limit: number = pageLimit, query: string = queryData) => {
      const q = await debounce(query);
      setIsLoading(true);
      setError(null);

      try {
        const data = await getClients({ page, limit, q });
        const { success, rows = [], message, total = 0, pagination } = data ?? {};
        if (!success) {
          setPatientsData([]);
          setTotalData(0);
          setCurrentPage(1);
          setError(message || "Failed to fetch patients");
          return;
        }
        if (rows.length === 0) {
          setPatientsData([]);
          setTotalData(Number(total));
          setCurrentPage(pagination?.page ?? page);
          setError("No Patient Found");
          return;
        }
        setPatientsData(rows);
        setCurrentPage(pagination?.page ?? page);
        setTotalData(Number(total));
      } catch (error) {
        console.error(error);
        const errorMessage = axios.isAxiosError(error)
          ? error.response?.data?.message || error.message
          : error instanceof Error
            ? error.message
            : "Failed to fetch patients";
        setPatientsData([]);
        setTotalData(0);
        setCurrentPage(1);
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [pageNumber, pageLimit, queryData],
  );

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void refetch(1, pageLimit);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [refetch, pageLimit]);

  return {
    patientsData,
    isLoading,
    isError,
    currentPage,
    totalData,
    refetch,
  };
};
