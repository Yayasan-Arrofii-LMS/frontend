"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  TeacherApplication,
  TeacherApplicationMeta,
  TeacherApplicationStats,
  TeacherApplicationStatus,
} from "@/types/teacher-application";
import {
  approveTeacherApplication,
  fetchTeacherApplications,
  fetchTeacherApplicationStats,
  rejectTeacherApplication,
  resendTeacherActivation,
} from "@/lib/api/teacher-applications";

export interface UseTeacherApplicationsReturn {
  applications: TeacherApplication[];
  meta: TeacherApplicationMeta | null;
  stats: TeacherApplicationStats | null;
  isLoading: boolean;
  isLoadingStats: boolean;
  isSubmittingAction: boolean;
  error: string | null;
  currentPage: number;
  searchValue: string;
  statusFilter: TeacherApplicationStatus | "";
  handlePageChange: (page: number) => void;
  handleSearchChange: (value: string) => void;
  handleStatusChange: (status: TeacherApplicationStatus | "") => void;
  handleResetFilters: () => void;
  refetch: () => Promise<void>;
  approveApplication: (id: number) => Promise<{ success: boolean; message: string; emailSent?: boolean }>;
  rejectApplication: (id: number, rejectionReason: string) => Promise<{ success: boolean; message: string; emailSent?: boolean }>;
  resendActivation: (id: number) => Promise<{ success: boolean; message: string }>;
}

export function useTeacherApplications(
  itemsPerPage: number = 10
): UseTeacherApplicationsReturn {
  const [applications, setApplications] = useState<TeacherApplication[]>([]);
  const [meta, setMeta] = useState<TeacherApplicationMeta | null>(null);
  const [stats, setStats] = useState<TeacherApplicationStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [searchValue, setSearchValue] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<TeacherApplicationStatus | "">("");

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounce search input
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(searchValue);
      setCurrentPage(1);
    }, 400);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [searchValue]);

  const loadStats = useCallback(async () => {
    try {
      setIsLoadingStats(true);
      const result = await fetchTeacherApplicationStats();
      setStats(result);
    } catch {
      // Keep previous stats or null if stats query fails
    } finally {
      setIsLoadingStats(false);
    }
  }, []);

  const loadApplications = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await fetchTeacherApplications({
        page: currentPage,
        limit: itemsPerPage,
        search: debouncedSearch,
        status: statusFilter,
      });
      setApplications(result.applications);
      setMeta(result.meta);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal memuat daftar pengajuan guru";
      setError(msg);
      setApplications([]);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, itemsPerPage, debouncedSearch, statusFilter]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const refetch = useCallback(async () => {
    await Promise.all([loadApplications(), loadStats()]);
  }, [loadApplications, loadStats]);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearchValue(value);
  }, []);

  const handleStatusChange = useCallback((status: TeacherApplicationStatus | "") => {
    setStatusFilter(status);
    setCurrentPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchValue("");
    setDebouncedSearch("");
    setStatusFilter("");
    setCurrentPage(1);
  }, []);

  const approveApplication = useCallback(
    async (id: number) => {
      try {
        setIsSubmittingAction(true);
        const res = await approveTeacherApplication(id);
        await refetch();
        return {
          success: true,
          message: res.message || "Pengajuan guru berhasil disetujui",
          emailSent: res.data?.emailSent,
        };
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Gagal menyetujui pengajuan guru";
        return { success: false, message: msg };
      } finally {
        setIsSubmittingAction(false);
      }
    },
    [refetch]
  );

  const rejectApplication = useCallback(
    async (id: number, rejectionReason: string) => {
      try {
        setIsSubmittingAction(true);
        const res = await rejectTeacherApplication(id, rejectionReason);
        await refetch();
        return {
          success: true,
          message: res.message || "Pengajuan guru berhasil ditolak",
          emailSent: res.data?.emailSent,
        };
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Gagal menolak pengajuan guru";
        return { success: false, message: msg };
      } finally {
        setIsSubmittingAction(false);
      }
    },
    [refetch]
  );

  const resendActivation = useCallback(async (id: number) => {
    try {
      setIsSubmittingAction(true);
      const res = await resendTeacherActivation(id);
      return {
        success: true,
        message: res.message || "Email aktivasi berhasil dikirim ulang",
      };
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal mengirim ulang email aktivasi";
      return { success: false, message: msg };
    } finally {
      setIsSubmittingAction(false);
    }
  }, []);

  return {
    applications,
    meta,
    stats,
    isLoading,
    isLoadingStats,
    isSubmittingAction,
    error,
    currentPage,
    searchValue,
    statusFilter,
    handlePageChange,
    handleSearchChange,
    handleStatusChange,
    handleResetFilters,
    refetch,
    approveApplication,
    rejectApplication,
    resendActivation,
  };
}
