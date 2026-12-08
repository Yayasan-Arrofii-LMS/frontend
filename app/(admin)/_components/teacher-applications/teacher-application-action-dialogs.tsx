"use client";

import { useState, useEffect } from "react";
import { TeacherApplication } from "@/types/teacher-application";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  Send,
  XCircle,
} from "lucide-react";

interface ApproveDialogProps {
  application: TeacherApplication | null;
  onClose: () => void;
  onConfirm: (application: TeacherApplication) => Promise<void>;
  isSubmitting: boolean;
}

export function ApproveApplicationDialog({
  application,
  onClose,
  onConfirm,
  isSubmitting,
}: ApproveDialogProps) {
  return (
    <Dialog open={!!application} onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-5 w-5" />
            Setujui Pengajuan Guru
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Apakah Anda yakin ingin menyetujui pengajuan ini? Sistem akan{" "}
            <strong className="text-foreground">membuat akun guru secara otomatis</strong>,
            mengaktifkan verifikasi akun, dan mengirimkan email aktivasi untuk pengaturan kata
            sandi (berlaku 7 hari).
          </DialogDescription>
        </DialogHeader>

        {application && (
          <div className="rounded-xl border bg-muted/40 p-3.5 text-sm space-y-1">
            <div className="font-semibold text-foreground">{application.name}</div>
            <div className="text-xs text-muted-foreground">{application.email}</div>
            <div className="text-xs text-muted-foreground">
              Keahlian: <span className="text-foreground font-medium">{application.expertise}</span>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0 pt-2">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button
            className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
            disabled={isSubmitting || !application}
            onClick={() => application && onConfirm(application)}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Memproses...
              </>
            ) : (
              "Ya, Setujui & Buat Akun"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface RejectDialogProps {
  application: TeacherApplication | null;
  onClose: () => void;
  onConfirm: (application: TeacherApplication, reason: string) => Promise<void>;
  isSubmitting: boolean;
}

const MAX_REJECTION_REASON = 500;

export function RejectApplicationDialog({
  application,
  onClose,
  onConfirm,
  isSubmitting,
}: RejectDialogProps) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (application) {
      setReason("");
      setError(null);
    }
  }, [application]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!application || isSubmitting) return;

    const trimmed = reason.trim();
    if (!trimmed) {
      setError("Alasan penolakan wajib diisi.");
      return;
    }
    if (trimmed.length < 5) {
      setError("Alasan penolakan minimal 5 karakter agar jelas bagi calon guru.");
      return;
    }
    if (trimmed.length > MAX_REJECTION_REASON) {
      setError(`Alasan penolakan maksimal ${MAX_REJECTION_REASON} karakter.`);
      return;
    }

    setError(null);
    await onConfirm(application, trimmed);
  };

  return (
    <Dialog open={!!application} onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
            <XCircle className="h-5 w-5" />
            Tolak Pengajuan Guru
          </DialogTitle>
          <DialogDescription>
            Berikan alasan penolakan yang jelas. Alasan ini akan dicatat pada sistem dan dikirimkan
            sebagai pemberitahuan ke calon guru.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {application && (
            <div className="rounded-xl border bg-muted/40 p-3.5 text-sm space-y-1">
              <div className="font-semibold text-foreground">{application.name}</div>
              <div className="text-xs text-muted-foreground">{application.email}</div>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="rejection-reason" className="text-xs font-medium">
                Alasan Penolakan <span className="text-destructive">*</span>
              </Label>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                {reason.trim().length} / {MAX_REJECTION_REASON}
              </span>
            </div>
            <Textarea
              id="rejection-reason"
              rows={4}
              maxLength={MAX_REJECTION_REASON}
              disabled={isSubmitting}
              placeholder="Contoh: Mohon lengkapi deskripsi pengalaman mengajar dan bidang keahlian Anda."
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError(null);
              }}
              className={error ? "border-destructive focus-visible:ring-destructive" : ""}
            />
            {error && (
              <p className="flex items-center gap-1 text-xs text-destructive">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{error}</span>
              </p>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Batalkan
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={isSubmitting}
              className="gap-1.5"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                "Tolak Pengajuan"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface ResendActivationDialogProps {
  application: TeacherApplication | null;
  onClose: () => void;
  onConfirm: (application: TeacherApplication) => Promise<void>;
  isSubmitting: boolean;
}

export function ResendActivationDialog({
  application,
  onClose,
  onConfirm,
  isSubmitting,
}: ResendActivationDialogProps) {
  return (
    <Dialog open={!!application} onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            Kirim Ulang Email Aktivasi
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Tautan aktivasi dan pengaturan kata sandi baru (berlaku 7 hari) akan dikirim ulang ke
            email guru. Tautan aktivasi sebelumnya akan otomatis dinonaktifkan.
          </DialogDescription>
        </DialogHeader>

        {application && (
          <div className="rounded-xl border bg-muted/40 p-3.5 text-sm space-y-1">
            <div className="font-semibold text-foreground">{application.name}</div>
            <div className="text-xs text-muted-foreground">{application.email}</div>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0 pt-2">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button
            className="gap-1.5"
            disabled={isSubmitting || !application}
            onClick={() => application && onConfirm(application)}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Mengirim...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Kirim Ulang Email
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
