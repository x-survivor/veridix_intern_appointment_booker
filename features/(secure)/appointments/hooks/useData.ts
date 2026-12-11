"use client";

import { appointment } from "@/shared/constants/types/appointmentType";
import axios from "axios";
import { useState, useEffect, useCallback } from "react";
import getAllData from "../services/getAllData";
import type { filter } from "@/shared/constants/types/filterType";

export default function useData(filter?: filter, pageLimit: number = 10) {
  const [fetchedData, setFetchedData] = useState<appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ message: string }>({ message: "" });
  const [pages, setPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const { filterByDoctor, filterByStatus, filterByDate } = filter ?? {};

  const [statistics, setStatistics] = useState({
    total: 0,
    booked: 0,
    cancelled: 0,
    completed: 0,
  });

  const refetch = useCallback(
    async (pageNumber: number = 1, limit: number = pageLimit) => {
      setLoading(true);
      setError({ message: "" });

      try {
        const requestFilter = {
          filterByDoctor: filterByDoctor ?? "",
          filterByStatus: filterByStatus ?? "",
          filterByDate: filterByDate ?? "",
          limit,
        };
        const data = await getAllData(pageNumber, requestFilter, limit);

        const { rows = [], pagination, total = 0, booked = 0, cancelled = 0, completed = 0 } = data ?? {};
        setCurrentPage(pagination?.page ?? pageNumber);
        setPages(pagination?.totalPages ?? 0);
        setFetchedData(rows);
        setStatistics({
          total: Number(total),
          booked: Number(booked),
          cancelled: Number(cancelled),
          completed: Number(completed),
        });

        if (rows.length === 0) {
          setError({ message: "No Data Found" });
        }
      } catch (err) {
        console.error("Failed to fetch appointments", err);
        const errorMessage = axios.isAxiosError(err)
          ? err.response?.data?.message || err.message
          : err instanceof Error
            ? err.message
            : "Failed to fetch appointments";
        setFetchedData([]);
        setPages(0);
        setCurrentPage(1);
        setError({ message: errorMessage });
      } finally {
        setLoading(false);
      }
    },
    [filterByDoctor, filterByStatus, filterByDate, pageLimit],
  );

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void refetch(1, pageLimit);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [refetch, pageLimit]);

  return {
    filteredData: fetchedData,
    loading,
    error,
    refetch,
    pages,
    statistics,
    currentPage,
  };
}
