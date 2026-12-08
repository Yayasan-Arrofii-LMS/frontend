"use client";

import { useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CredentialResponse } from "@react-oauth/google";
import { loginWithGoogle, setAuthToken } from "@/lib/api/auth";
import { toast } from "sonner";

export interface UseGoogleAuthReturn {
  isGoogleLoading: boolean;
  handleGoogleSuccess: (credentialResponse: CredentialResponse) => Promise<void>;
  handleGoogleError: () => void;
}

const VALID_ROLES = new Set(["admin", "superadmin", "teacher", "student"]);

export function useGoogleAuth(): UseGoogleAuthReturn {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleGoogleSuccess = useCallback(
    async (credentialResponse: CredentialResponse) => {
      const idToken = credentialResponse.credential;

      if (!idToken) {
        toast.error(
          "Credential Google tidak tersedia. Silakan coba masuk kembali."
        );
        return;
      }

      setIsGoogleLoading(true);

      try {
        const response = await loginWithGoogle(idToken);

        if (!response.success || !response.data?.token) {
          toast.error(response.message || "Gagal masuk dengan Google");
          return;
        }

        const { token, role, username, email, name, isNewUser } = response.data;
        const normalizedRole = role?.toLowerCase();

        if (!normalizedRole || !VALID_ROLES.has(normalizedRole)) {
          toast.error(
            "Role akun tidak dikenali oleh sistem. Silakan hubungi Administrator."
          );
          return;
        }

        setAuthToken(token, {
          username,
          email,
          name,
          role,
        });

        toast.success(
          response.message ||
            (isNewUser
              ? "Akun berhasil dibuat dan masuk dengan Google!"
              : "Berhasil masuk dengan Google!")
        );

        const from = searchParams.get("from");
        const isSafeFrom =
          Boolean(from) &&
          from !== "/login" &&
          from !== "/register" &&
          from!.startsWith("/");

        if (normalizedRole === "admin" || normalizedRole === "superadmin") {
          router.push("/dashboard");
        } else if (normalizedRole === "teacher") {
          router.push("/teacher/my-courses");
        } else if (normalizedRole === "student") {
          router.push(isSafeFrom ? from! : "/home");
        }
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan saat masuk dengan Google";
        toast.error(message);
      } finally {
        setIsGoogleLoading(false);
      }
    },
    [router, searchParams]
  );

  const handleGoogleError = useCallback(() => {
    toast.error(
      "Autentikasi Google dibatalkan atau gagal. Silakan coba lagi."
    );
  }, []);

  return {
    isGoogleLoading,
    handleGoogleSuccess,
    handleGoogleError,
  };
}
