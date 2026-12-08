"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Send,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import {
  submitTeacherApplication,
  ValidationApiError,
} from "@/lib/api/teacher-applications";
import { ApiError } from "@/lib/errors";

interface TeacherApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FormState {
  name: string;
  email: string;
  phone: string;
  expertise: string;
  motivation: string;
}

const initialFormState: FormState = {
  name: "",
  email: "",
  phone: "",
  expertise: "",
  motivation: "",
};

const MAX_NAME = 100;
const MAX_EXPERTISE = 255;
const MIN_MOTIVATION = 10;
const MAX_MOTIVATION = 3000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{8,20}$/;

function validateField(field: keyof FormState, value: string): string | undefined {
  const trimmed = value.trim();

  switch (field) {
    case "name": {
      if (!trimmed) return "Nama lengkap wajib diisi.";
      if (trimmed.length < 2) return "Nama lengkap minimal 2 karakter.";
      if (trimmed.length > MAX_NAME) return `Nama lengkap maksimal ${MAX_NAME} karakter.`;
      return undefined;
    }
    case "email": {
      if (!trimmed) return "Email aktif wajib diisi.";
      if (!EMAIL_REGEX.test(trimmed)) {
        return "Format email tidak valid. Contoh: budi@gmail.com";
      }
      return undefined;
    }
    case "phone": {
      if (!trimmed) return "Nomor telepon/WhatsApp wajib diisi.";
      const digitsOnly = trimmed.replace(/\D/g, "");
      if (!PHONE_REGEX.test(trimmed) || digitsOnly.length < 8 || digitsOnly.length > 16) {
        return "Masukkan 8–16 digit nomor telepon valid (mendukung +, -, spasi, dan tanda kurung).";
      }
      return undefined;
    }
    case "expertise": {
      if (!trimmed) return "Bidang keahlian wajib diisi.";
      if (trimmed.length < 2) return "Bidang keahlian minimal 2 karakter.";
      if (trimmed.length > MAX_EXPERTISE) {
        return `Bidang keahlian maksimal ${MAX_EXPERTISE} karakter.`;
      }
      return undefined;
    }
    case "motivation": {
      if (!trimmed) return "Motivasi bergabung wajib diisi.";
      if (trimmed.length < MIN_MOTIVATION) {
        return `Motivasi minimal ${MIN_MOTIVATION} karakter agar Admin dapat memahami latar belakang Anda.`;
      }
      if (trimmed.length > MAX_MOTIVATION) {
        return `Motivasi maksimal ${MAX_MOTIVATION} karakter.`;
      }
      return undefined;
    }
    default:
      return undefined;
  }
}

export function TeacherApplicationModal({
  isOpen,
  onClose,
}: TeacherApplicationModalProps) {
  const [formData, setFormData] = useState<FormState>(initialFormState);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState("");

  const handleInputChange = (field: keyof FormState, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (serverError) {
      setServerError(null);
    }

    if (touched[field] || errors[field]) {
      const fieldError = validateField(field, value);
      setErrors((prev) => ({
        ...prev,
        [field]: fieldError,
      }));
    }
  };

  const handleBlur = (field: keyof FormState) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const fieldError = validateField(field, formData[field]);
    setErrors((prev) => ({
      ...prev,
      [field]: fieldError,
    }));
  };

  const validateAll = (): boolean => {
    const fields: (keyof FormState)[] = [
      "name",
      "email",
      "phone",
      "expertise",
      "motivation",
    ];
    const newErrors: Partial<Record<keyof FormState, string>> = {};
    const newTouched: Partial<Record<keyof FormState, boolean>> = {};

    for (const field of fields) {
      newTouched[field] = true;
      const err = validateField(field, formData[field]);
      if (err) {
        newErrors[field] = err;
      }
    }

    setTouched(newTouched);
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetModalState = () => {
    setFormData(initialFormState);
    setErrors({});
    setTouched({});
    setServerError(null);
    setIsSubmitted(false);
    setSubmittedEmail("");
  };

  const handleClose = () => {
    if (isSubmitting) return;
    resetModalState();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setServerError(null);

    if (!validateAll()) {
      toast.error("Mohon periksa kembali data formulir yang masih belum valid.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        expertise: formData.expertise.trim(),
        motivation: formData.motivation.trim(),
      };

      const result = await submitTeacherApplication(payload);

      toast.success(
        result.message ||
          "Pengajuan menjadi guru berhasil dikirim dan sedang menunggu peninjauan Admin."
      );

      setSubmittedEmail(payload.email);
      setFormData(initialFormState);
      setErrors({});
      setTouched({});
      setIsSubmitted(true);
    } catch (err) {
      if (err instanceof ApiError) {
        const validationErr = err as ValidationApiError;

        if (err.status === 409) {
          const conflictMsg =
            err.message ||
            "Email ini sudah terdaftar pada sistem atau masih memiliki pengajuan guru yang sedang menunggu peninjauan.";
          setServerError(conflictMsg);
          setErrors((prev) => ({ ...prev, email: conflictMsg }));
          toast.error(conflictMsg);
        } else if (validationErr.validationErrors) {
          const mappedErrors: Partial<Record<keyof FormState, string>> = {};
          const keys: (keyof FormState)[] = [
            "name",
            "email",
            "phone",
            "expertise",
            "motivation",
          ];
          for (const key of keys) {
            const messages = validationErr.validationErrors[key];
            if (Array.isArray(messages) && messages.length > 0) {
              mappedErrors[key] = messages[0];
            }
          }
          if (Object.keys(mappedErrors).length > 0) {
            setErrors((prev) => ({ ...prev, ...mappedErrors }));
          }
          setServerError(err.message);
          toast.error(err.message);
        } else {
          setServerError(err.message);
          toast.error(err.message);
        }
      } else {
        const fallbackMsg =
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat mengirim pengajuan. Silakan coba lagi.";
        setServerError(fallbackMsg);
        toast.error(fallbackMsg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const motivationLength = formData.motivation.trim().length;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
        {isSubmitted ? (
          <div className="py-6 text-center space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <div className="space-y-2">
              <DialogTitle className="text-xl font-bold text-center">
                Pengajuan Berhasil Dikirim!
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
                Terima kasih telah mengajukan diri untuk bergabung menjadi Guru di LMS Sekolah Alam.
                Data pengajuan Anda telah tercatat dan saat ini sedang{" "}
                <span className="font-semibold text-foreground">
                  menunggu peninjauan Admin
                </span>
                .
              </DialogDescription>
            </div>

            <div className="rounded-xl border border-border bg-muted/40 p-4 text-left text-xs text-muted-foreground space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-foreground">
                <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                <span>Tahap Selanjutnya</span>
              </div>
              <p className="leading-relaxed">
                Tim Admin akan meninjau profil dan bidang keahlian Anda. Apabila pengajuan
                disetujui, tautan aktivasi akun guru dan pengaturan kata sandi akan dikirimkan
                langsung ke email{" "}
                <span className="font-semibold text-foreground">{submittedEmail}</span>.
              </p>
            </div>

            <DialogFooter className="sm:justify-center pt-2">
              <Button onClick={handleClose} className="w-full sm:w-auto px-8">
                Tutup
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <DialogTitle className="text-xl font-bold leading-tight">
                    Bergabung Menjadi Guru Sekolah Alam
                  </DialogTitle>
                </div>
              </div>
              <DialogDescription className="text-sm text-muted-foreground pt-1.5 leading-relaxed">
                Bagikan ilmu, pengalaman, dan keahlian Anda dalam kegiatan pembelajaran di
                Sekolah Alam. Lengkapi formulir di bawah ini untuk ditinjau oleh tim Admin.
              </DialogDescription>
            </DialogHeader>

            {serverError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 py-1" noValidate>
              {/* 1. Nama Lengkap */}
              <div className="space-y-1.5">
                <Label htmlFor="applicant-name" className="text-sm font-medium">
                  Nama Lengkap <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="applicant-name"
                  placeholder="Contoh: Budi Santoso"
                  value={formData.name}
                  maxLength={MAX_NAME}
                  disabled={isSubmitting}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  onBlur={() => handleBlur("name")}
                  aria-invalid={!!errors.name}
                  className={
                    errors.name
                      ? "border-destructive focus-visible:ring-destructive"
                      : ""
                  }
                />
                {errors.name && (
                  <p className="flex items-center gap-1 text-xs text-destructive">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.name}</span>
                  </p>
                )}
              </div>

              {/* 2. Email Aktif & 3. Nomor Telepon */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="applicant-email" className="text-sm font-medium">
                    Email Aktif <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="applicant-email"
                    type="email"
                    placeholder="budi@gmail.com"
                    value={formData.email}
                    disabled={isSubmitting}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    onBlur={() => handleBlur("email")}
                    aria-invalid={!!errors.email}
                    className={
                      errors.email
                        ? "border-destructive focus-visible:ring-destructive"
                        : ""
                    }
                  />
                  {errors.email && (
                    <p className="flex items-center gap-1 text-xs text-destructive">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="applicant-phone" className="text-sm font-medium">
                    Nomor Telepon / WhatsApp <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="applicant-phone"
                    type="tel"
                    placeholder="081234567890 atau +62 812-3456-7890"
                    value={formData.phone}
                    disabled={isSubmitting}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    onBlur={() => handleBlur("phone")}
                    aria-invalid={!!errors.phone}
                    className={
                      errors.phone
                        ? "border-destructive focus-visible:ring-destructive"
                        : ""
                    }
                  />
                  {errors.phone && (
                    <p className="flex items-center gap-1 text-xs text-destructive">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{errors.phone}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* 4. Bidang Keahlian */}
              <div className="space-y-1.5">
                <Label htmlFor="applicant-expertise" className="text-sm font-medium">
                  Bidang Keahlian <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="applicant-expertise"
                  placeholder="Contoh: Pertanian Organik & Sains Alam"
                  value={formData.expertise}
                  maxLength={MAX_EXPERTISE}
                  disabled={isSubmitting}
                  onChange={(e) => handleInputChange("expertise", e.target.value)}
                  onBlur={() => handleBlur("expertise")}
                  aria-invalid={!!errors.expertise}
                  className={
                    errors.expertise
                      ? "border-destructive focus-visible:ring-destructive"
                      : ""
                  }
                />
                {errors.expertise && (
                  <p className="flex items-center gap-1 text-xs text-destructive">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.expertise}</span>
                  </p>
                )}
              </div>

              {/* 5. Motivasi Bergabung */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="applicant-motivation" className="text-sm font-medium">
                    Motivasi Bergabung <span className="text-destructive">*</span>
                  </Label>
                  <span
                    className={`text-xs tabular-nums ${
                      motivationLength > MAX_MOTIVATION
                        ? "text-destructive font-medium"
                        : motivationLength > 0 && motivationLength < MIN_MOTIVATION
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-muted-foreground"
                    }`}
                  >
                    {motivationLength} / {MAX_MOTIVATION} karakter
                  </span>
                </div>
                <Textarea
                  id="applicant-motivation"
                  rows={4}
                  maxLength={MAX_MOTIVATION}
                  disabled={isSubmitting}
                  placeholder="Ceritakan pengalaman mengajar, minat Anda di bidang pendidikan alam, dan kontribusi yang ingin Anda berikan..."
                  value={formData.motivation}
                  onChange={(e) => handleInputChange("motivation", e.target.value)}
                  onBlur={() => handleBlur("motivation")}
                  aria-invalid={!!errors.motivation}
                  className={
                    errors.motivation
                      ? "border-destructive focus-visible:ring-destructive resize-y min-h-[100px]"
                      : "resize-y min-h-[100px]"
                  }
                />
                {errors.motivation ? (
                  <p className="flex items-center gap-1 text-xs text-destructive">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.motivation}</span>
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Minimal {MIN_MOTIVATION} karakter.
                  </p>
                )}
              </div>

              <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClose}
                  disabled={isSubmitting}
                  className="w-full sm:w-auto"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Mengirim Pengajuan...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Kirim Pengajuan
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
