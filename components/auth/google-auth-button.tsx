"use client";

import React, { useEffect, useRef, useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useTheme } from "next-themes";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isGoogleOAuthConfigured } from "@/components/google-oauth-provider";
import { useGoogleAuth } from "@/hooks/use-google-auth";

interface GoogleAuthButtonProps {
  disabled?: boolean;
  mode?: "signin" | "signup";
  onLoadingChange?: (loading: boolean) => void;
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function GoogleAuthButton({
  disabled = false,
  mode = "signin",
  onLoadingChange,
}: GoogleAuthButtonProps) {
  const { resolvedTheme } = useTheme();
  const { isGoogleLoading, handleGoogleSuccess, handleGoogleError } =
    useGoogleAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const [buttonWidth, setButtonWidth] = useState<number>(320);
  const [mounted, setMounted] = useState(false);

  const configured = isGoogleOAuthConfigured();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    onLoadingChange?.(isGoogleLoading);
  }, [isGoogleLoading, onLoadingChange]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const measured = Math.floor(el.getBoundingClientRect().width);
      if (measured >= 200) {
        // GoogleLogin button max width is 400px per Google Identity Services spec
        setButtonWidth(Math.min(measured, 400));
      }
    };

    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  const isDisabled = disabled || isGoogleLoading;
  const googleTheme =
    mounted && resolvedTheme === "dark" ? "filled_black" : "outline";

  return (
    <div className="space-y-3 w-full">
      {/* Separator "atau" */}
      <div className="relative flex items-center justify-center py-0.5">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <span className="relative bg-card px-3 text-xs uppercase tracking-wider text-muted-foreground">
          atau
        </span>
      </div>

      {/* Google Sign-In Container */}
      <div ref={containerRef} className="w-full flex flex-col items-center">
        {!configured ? (
          <Button
            type="button"
            variant="outline"
            disabled
            className="w-full h-10 gap-2.5 text-sm font-medium opacity-60 cursor-not-allowed"
            title="NEXT_PUBLIC_GOOGLE_CLIENT_ID belum dikonfigurasi"
          >
            <GoogleIcon className="h-4 w-4" />
            <span>Lanjutkan dengan Google</span>
          </Button>
        ) : isGoogleLoading ? (
          <Button
            type="button"
            variant="outline"
            disabled
            className="w-full h-10 gap-2.5 text-sm font-medium bg-background border-border"
          >
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <span>Memproses akun Google...</span>
          </Button>
        ) : (
          <div
            className={`relative w-full flex justify-center transition-opacity ${
              isDisabled ? "pointer-events-none opacity-60" : ""
            }`}
            aria-disabled={isDisabled}
          >
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              context={mode}
              theme={googleTheme}
              size="large"
              shape="rectangular"
              text="continue_with"
              logo_alignment="center"
              width={String(buttonWidth)}
              useOneTap={false}
            />
          </div>
        )}
      </div>
    </div>
  );
}
