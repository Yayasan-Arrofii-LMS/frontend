"use client";

import { TeacherApplication, TeacherApplicationStatus } from "@/types/teacher-application";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertCircle,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  Send,
  User,
  UserCheck,
  X,
  XCircle,
} from "lucide-react";

interface TeacherApplicationDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  application: TeacherApplication | null;
  isLoading?: boolean;
  onApprove: (app: TeacherApplication) => void;
  onReject: (app: TeacherApplication) => void;
  onResendActivation: (app: TeacherApplication) => void;
  isSubmitting?: boolean;
}

export function StatusBadge({ status }: { status: TeacherApplicationStatus }) {
  if (status === "APPROVED") {
    return (
      <Badge
        variant="outline"
        className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 font-medium text-xs gap-1"
      >
        <CheckCircle2 className="h-3 w-3" />
        Disetujui
      </Badge>
    );
  }
  if (status === "REJECTED") {
    return (
      <Badge
        variant="outline"
        className="bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/30 font-medium text-xs gap-1"
      >
        <XCircle className="h-3 w-3" />
        Ditolak
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30 font-medium text-xs gap-1"
    >
      <Clock className="h-3 w-3" />
      Menunggu
    </Badge>
  );
}

function formatDateTime(value?: string | null): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function TeacherApplicationDetailModal({
  open,
  onOpenChange,
  application,
  isLoading = false,
  onApprove,
  onReject,
  onResendActivation,
  isSubmitting = false,
}: TeacherApplicationDetailModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
            <DialogTitle className="text-xl font-bold">
              Detail Pengajuan Guru
            </DialogTitle>
            {application && <StatusBadge status={application.status} />}
          </div>
          <DialogDescription>
            Informasi lengkap calon guru dan riwayat peninjauan pengajuan.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-4 py-4">
            <Skeleton className="h-16 w-full rounded-xl" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Skeleton className="h-14 w-full rounded-xl" />
              <Skeleton className="h-14 w-full rounded-xl" />
            </div>
            <Skeleton className="h-28 w-full rounded-xl" />
          </div>
        ) : !application ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            Data pengajuan tidak ditemukan.
          </div>
        ) : (
          <div className="space-y-5 py-2">
            {/* Identitas Pelamar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border bg-muted/30 p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <User className="h-3.5 w-3.5 text-primary" />
                  <span>Nama Lengkap</span>
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {application.name}
                </p>
              </div>

              <div className="rounded-xl border bg-muted/30 p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Mail className="h-3.5 w-3.5 text-primary" />
                  <span>Email Aktif</span>
                </div>
                <p className="text-sm font-medium text-foreground break-all">
                  {application.email}
                </p>
              </div>

              <div className="rounded-xl border bg-muted/30 p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Phone className="h-3.5 w-3.5 text-primary" />
                  <span>Nomor Telepon / WhatsApp</span>
                </div>
                <p className="text-sm font-medium text-foreground">
                  {application.phone}
                </p>
              </div>

              <div className="rounded-xl border bg-muted/30 p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Briefcase className="h-3.5 w-3.5 text-primary" />
                  <span>Bidang Keahlian</span>
                </div>
                <p className="text-sm font-medium text-foreground">
                  {application.expertise}
                </p>
              </div>
            </div>

            {/* Motivasi */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Motivasi Bergabung
              </h4>
              <div className="rounded-xl border bg-card p-4 text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                {application.motivation}
              </div>
            </div>

            {/* Alasan Penolakan (khusus REJECTED) */}
            {application.status === "REJECTED" && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-400">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>Alasan Penolakan</span>
                </div>
                <p className="text-sm text-rose-800 dark:text-rose-300 leading-relaxed">
                  {application.rejectionReason || "Tidak ada catatan alasan penolakan."}
                </p>
              </div>
            )}

            {/* Akun Guru Terbuat (khusus APPROVED) */}
            {application.status === "APPROVED" && application.createdUser && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <UserCheck className="h-4 w-4 shrink-0" />
                  <span>Akun Guru Berhasil Dibuat</span>
                </div>
                <div className="text-xs text-emerald-800 dark:text-emerald-300 flex flex-wrap gap-x-4 gap-y-1">
                  <span>
                    Username: <strong className="font-mono">@{application.createdUser.username}</strong>
                  </span>
                  <span>
                    Email: <strong>{application.createdUser.email}</strong>
                  </span>
                </div>
              </div>
            )}

            <Separator />

            {/* Metadata Pengajuan & Peninjauan */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="space-y-1">
                <span className="text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> Tanggal Pengajuan
                </span>
                <p className="font-medium text-foreground">
                  {formatDateTime(application.createdAt)}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> Tanggal Peninjauan
                </span>
                <p className="font-medium text-foreground">
                  {application.reviewedAt ? formatDateTime(application.reviewedAt) : "Belum ditinjau"}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-muted-foreground flex items-center gap-1">
                  <UserCheck className="h-3.5 w-3.5" /> Ditinjau Oleh
                </span>
                <p className="font-medium text-foreground">
                  {application.reviewedBy?.name || "-"}
                </p>
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-between gap-2 pt-3 border-t">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Tutup
          </Button>

          {application && application.status === "PENDING" && (
            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                variant="destructive"
                className="gap-1.5"
                disabled={isSubmitting}
                onClick={() => onReject(application)}
              >
                <X className="h-4 w-4" />
                Tolak Pengajuan
              </Button>
              <Button
                className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                disabled={isSubmitting}
                onClick={() => onApprove(application)}
              >
                <Check className="h-4 w-4" />
                Setujui Pengajuan
              </Button>
            </div>
          )}

          {application && application.status === "APPROVED" && (
            <Button
              variant="outline"
              className="gap-1.5 border-primary/40 text-primary hover:bg-primary/10"
              disabled={isSubmitting}
              onClick={() => onResendActivation(application)}
            >
              <Send className="h-4 w-4" />
              Kirim Ulang Email Aktivasi
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
