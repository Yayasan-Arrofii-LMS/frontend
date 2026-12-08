"use client";

import { useState, useCallback } from "react";
import {
  TeacherApplication,
  TeacherApplicationStatus,
} from "@/types/teacher-application";
import { useTeacherApplications } from "@/hooks/use-teacher-applications";
import { fetchTeacherApplicationById } from "@/lib/api/teacher-applications";
import {
  StatusBadge,
  TeacherApplicationDetailModal,
} from "./teacher-application-detail-modal";
import {
  ApproveApplicationDialog,
  RejectApplicationDialog,
  ResendActivationDialog,
} from "./teacher-application-action-dialogs";
import { ErrorState } from "@/components/error-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  FileText,
  Mail,
  RotateCcw,
  Search,
  UserPlus,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

function formatShortDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function TeacherApplicationsContainer() {
  const {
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
  } = useTeacherApplications(10);

  // Modal states
  const [detailApplication, setDetailApplication] =
    useState<TeacherApplication | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  const [applicationToApprove, setApplicationToApprove] =
    useState<TeacherApplication | null>(null);
  const [applicationToReject, setApplicationToReject] =
    useState<TeacherApplication | null>(null);
  const [applicationToResend, setApplicationToResend] =
    useState<TeacherApplication | null>(null);

  const handleOpenDetail = useCallback(async (app: TeacherApplication) => {
    setDetailApplication(app);
    setIsDetailOpen(true);
    setIsLoadingDetail(true);
    try {
      const fresh = await fetchTeacherApplicationById(app.id);
      setDetailApplication(fresh);
    } catch {
      // Fallback to already-loaded row data if single fetch fails
    } finally {
      setIsLoadingDetail(false);
    }
  }, []);

  const handleConfirmApprove = useCallback(
    async (app: TeacherApplication) => {
      const result = await approveApplication(app.id);
      if (result.success) {
        if (result.emailSent === false) {
          toast.warning(result.message);
        } else {
          toast.success(result.message);
        }
        setApplicationToApprove(null);
        if (detailApplication?.id === app.id) {
          try {
            const refreshed = await fetchTeacherApplicationById(app.id);
            setDetailApplication(refreshed);
          } catch {
            setIsDetailOpen(false);
          }
        }
      } else {
        toast.error(result.message);
      }
    },
    [approveApplication, detailApplication?.id]
  );

  const handleConfirmReject = useCallback(
    async (app: TeacherApplication, reason: string) => {
      const result = await rejectApplication(app.id, reason);
      if (result.success) {
        toast.success(result.message);
        setApplicationToReject(null);
        if (detailApplication?.id === app.id) {
          try {
            const refreshed = await fetchTeacherApplicationById(app.id);
            setDetailApplication(refreshed);
          } catch {
            setIsDetailOpen(false);
          }
        }
      } else {
        toast.error(result.message);
      }
    },
    [rejectApplication, detailApplication?.id]
  );

  const handleConfirmResend = useCallback(
    async (app: TeacherApplication) => {
      const result = await resendActivation(app.id);
      if (result.success) {
        toast.success(result.message);
        setApplicationToResend(null);
      } else {
        toast.error(result.message);
      }
    },
    [resendActivation]
  );

  const hasActiveFilter = Boolean(searchValue.trim() || statusFilter);
  const startIndex = meta ? (meta.currentPage - 1) * meta.itemsPerPage : 0;

  return (
    <div className="px-4 lg:px-6 space-y-6">
      {/* A. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2.5">
            <UserPlus className="h-7 w-7 text-primary shrink-0" />
            Pengajuan Guru
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola dan tinjau pengajuan calon guru Sekolah Alam.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isLoading}
          className="gap-2 self-start sm:self-center"
        >
          <RotateCcw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          Muat Ulang
        </Button>
      </div>

      {/* B. Ringkasan Statistik (4 Kartu) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Total Pengajuan
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoadingStats && !stats ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold tabular-nums">
                {stats ? stats.total.toLocaleString("id-ID") : "-"}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Seluruh pengajuan yang masuk
            </p>
          </CardContent>
        </Card>

        <Card
          className={
            stats && stats.pending > 0
              ? "border-amber-500/40 bg-amber-500/5"
              : ""
          }
        >
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Menunggu Persetujuan
            </CardTitle>
            <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </CardHeader>
          <CardContent>
            {isLoadingStats && !stats ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div
                className={`text-2xl font-bold tabular-nums ${
                  stats && stats.pending > 0
                    ? "text-amber-600 dark:text-amber-400"
                    : ""
                }`}
              >
                {stats ? stats.pending.toLocaleString("id-ID") : "-"}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Memerlukan peninjauan Admin
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Disetujui
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </CardHeader>
          <CardContent>
            {isLoadingStats && !stats ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {stats ? stats.approved.toLocaleString("id-ID") : "-"}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Akun guru telah dibuat
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Ditolak
            </CardTitle>
            <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
          </CardHeader>
          <CardContent>
            {isLoadingStats && !stats ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                {stats ? stats.rejected.toLocaleString("id-ID") : "-"}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Pengajuan tidak memenuhi kriteria
            </p>
          </CardContent>
        </Card>
      </div>

      {/* C. Filter, Pencarian, & Tabel */}
      <Card>
        <CardHeader className="pb-4 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <Tabs
              value={statusFilter || "ALL"}
              onValueChange={(val) =>
                handleStatusChange(
                  val === "ALL" ? "" : (val as TeacherApplicationStatus)
                )
              }
              className="w-full lg:w-auto"
            >
              <TabsList className="grid grid-cols-2 sm:flex sm:w-auto h-auto p-1">
                <TabsTrigger value="ALL" className="text-xs sm:text-sm">
                  Semua{stats ? ` (${stats.total})` : ""}
                </TabsTrigger>
                <TabsTrigger value="PENDING" className="text-xs sm:text-sm">
                  Pending
                  {stats && stats.pending > 0 && (
                    <span className="ml-1.5 rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-white leading-none">
                      {stats.pending}
                    </span>
                  )}
                </TabsTrigger>
                <TabsTrigger value="APPROVED" className="text-xs sm:text-sm">
                  Approved{stats ? ` (${stats.approved})` : ""}
                </TabsTrigger>
                <TabsTrigger value="REJECTED" className="text-xs sm:text-sm">
                  Rejected{stats ? ` (${stats.rejected})` : ""}
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari nama, email, telepon, keahlian..."
                  value={searchValue}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="pl-9 h-9 text-sm"
                />
              </div>

              {hasActiveFilter && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleResetFilters}
                  className="h-9 text-xs text-muted-foreground hover:text-foreground shrink-0"
                >
                  Reset Filter
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {error ? (
            <ErrorState message={error} onRetry={refetch} />
          ) : isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          ) : applications.length === 0 ? (
            <div className="rounded-xl border border-dashed py-14 px-4 text-center space-y-2 bg-muted/20">
              <UserPlus className="h-10 w-10 mx-auto text-muted-foreground/60" />
              <h3 className="text-base font-semibold text-foreground">
                Belum Ada Pengajuan Guru
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mx-auto">
                {hasActiveFilter
                  ? "Tidak ditemukan data pengajuan yang sesuai dengan filter atau kata kunci pencarian Anda."
                  : "Saat ini belum ada calon guru yang mengirimkan formulir pengajuan."}
              </p>
              {hasActiveFilter && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={handleResetFilters}
                >
                  Reset Filter
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="border rounded-lg overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12 text-center">No</TableHead>
                      <TableHead>Nama Calon Guru</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Nomor Telepon</TableHead>
                      <TableHead>Bidang Keahlian</TableHead>
                      <TableHead>Tanggal Pengajuan</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {applications.map((app, idx) => (
                      <TableRow key={app.id}>
                        <TableCell className="text-center text-xs text-muted-foreground tabular-nums">
                          {startIndex + idx + 1}
                        </TableCell>
                        <TableCell className="font-semibold text-sm max-w-[180px]">
                          <div className="truncate" title={app.name}>
                            {app.name}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-[200px]">
                          <div className="truncate" title={app.email}>
                            {app.email}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs tabular-nums whitespace-nowrap">
                          {app.phone}
                        </TableCell>
                        <TableCell className="text-xs max-w-[200px]">
                          <div className="line-clamp-2" title={app.expertise}>
                            {app.expertise}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatShortDate(app.createdAt)}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={app.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              title="Lihat Detail"
                              onClick={() => handleOpenDetail(app)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>

                            {app.status === "PENDING" && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-500/10"
                                  title="Setujui Pengajuan"
                                  onClick={() => setApplicationToApprove(app)}
                                >
                                  <Check className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-rose-600 hover:text-rose-700 hover:bg-rose-500/10"
                                  title="Tolak Pengajuan"
                                  onClick={() => setApplicationToReject(app)}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </>
                            )}

                            {app.status === "APPROVED" && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-primary hover:bg-primary/10"
                                title="Kirim Ulang Email Aktivasi"
                                onClick={() => setApplicationToResend(app)}
                              >
                                <Mail className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {meta && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1 text-xs text-muted-foreground">
                  <div>
                    Menampilkan{" "}
                    <span className="font-medium text-foreground">
                      {meta.totalItems === 0 ? 0 : startIndex + 1}
                    </span>{" "}
                    –{" "}
                    <span className="font-medium text-foreground">
                      {Math.min(startIndex + applications.length, meta.totalItems)}
                    </span>{" "}
                    dari{" "}
                    <span className="font-medium text-foreground">
                      {meta.totalItems}
                    </span>{" "}
                    pengajuan
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 gap-1 text-xs"
                      disabled={currentPage <= 1 || isLoading}
                      onClick={() => handlePageChange(currentPage - 1)}
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Sebelumnya
                    </Button>
                    <span className="px-2 font-medium text-foreground tabular-nums">
                      Halaman {meta.currentPage} dari {Math.max(1, meta.totalPages)}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 gap-1 text-xs"
                      disabled={currentPage >= meta.totalPages || isLoading}
                      onClick={() => handlePageChange(currentPage + 1)}
                    >
                      Berikutnya
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Modals & Dialogs */}
      <TeacherApplicationDetailModal
        open={isDetailOpen}
        onOpenChange={setIsDetailOpen}
        application={detailApplication}
        isLoading={isLoadingDetail}
        onApprove={(app) => setApplicationToApprove(app)}
        onReject={(app) => setApplicationToReject(app)}
        onResendActivation={(app) => setApplicationToResend(app)}
        isSubmitting={isSubmittingAction}
      />

      <ApproveApplicationDialog
        application={applicationToApprove}
        onClose={() => setApplicationToApprove(null)}
        onConfirm={handleConfirmApprove}
        isSubmitting={isSubmittingAction}
      />

      <RejectApplicationDialog
        application={applicationToReject}
        onClose={() => setApplicationToReject(null)}
        onConfirm={handleConfirmReject}
        isSubmitting={isSubmittingAction}
      />

      <ResendActivationDialog
        application={applicationToResend}
        onClose={() => setApplicationToResend(null)}
        onConfirm={handleConfirmResend}
        isSubmitting={isSubmittingAction}
      />
    </div>
  );
}
