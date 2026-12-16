import { useState, useEffect, useCallback } from "react";
import { getPractitionerData } from "../services/getPractitioner";
import { practitionerType } from "@/shared/constants/types/practitionerType";
import axios from "axios";
import { debounce } from "@/shared/utils/debounce";

export const usePractitionrData = (
  pageNumber: number = 1,
  pageLimit: number = 10,
  queryData: string = "",
  filterData?: number
) => {
  const [practitionerData, setPractitionerData] = useState<practitionerType[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isError, setError] = useState<string | undefined | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalData, setTotalData] = useState<number>(0);

  const refetch = useCallback(
    async (page: number = pageNumber, limit: number = pageLimit, query: string = queryData, filter?: number) => {
      const filterValue = filter ?? filterData;
      const q = await debounce(query);
      setIsLoading(true);
      setError(null);

      try {
        const data = await getPractitionerData({ page, limit, q, status: filterValue });
        const {
          success,
          rows = [],
          message,
          total = 0,
          pagination,
        } = data ?? {};
        if (!success) {
          setPractitionerData([]);
          setTotalData(0);
          setCurrentPage(1);
          setError(message || "Failed to fetch Practitioner");
          return;
        }
        if (rows.length === 0) {
          setPractitionerData([]);
          setTotalData(Number(total));
          setCurrentPage(pagination?.page ?? page);
          setError("No Practitioner Found");
          return;
        }
        setPractitionerData(rows);
        setCurrentPage(pagination?.page ?? page);
        setTotalData(Number(total));
      } catch (error) {
        console.error(error);
        const errorMessage = axios.isAxiosError(error)
          ? error.response?.data?.message || error.message
          : error instanceof Error
            ? error.message
            : "Failed to fetch Practitioner";
        setPractitionerData([]);
        setTotalData(0);
        setCurrentPage(1);
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [pageNumber, pageLimit, queryData, filterData],
  );

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void refetch(1, pageLimit);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [refetch, pageLimit]);

  return {
    practitionerData,
    isLoading,
    isError,
    currentPage,
    totalData,
    refetch,
  };
};
