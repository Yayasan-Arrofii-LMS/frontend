import {
  CreateTeacherApplicationPayload,
  ResendActivationResponse,
  TeacherApplication,
  TeacherApplicationActionResponse,
  TeacherApplicationDetailResponse,
  TeacherApplicationListResponse,
  TeacherApplicationMeta,
  TeacherApplicationStats,
  TeacherApplicationStatus,
  TeacherApplicationSubmitResponse,
} from "@/types/teacher-application";
import { ApiError, handleApiError } from "@/lib/errors";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001/api/v1";

async function getToken(): Promise<string | null> {
  if (typeof window !== "undefined") {
    return localStorage.getItem("auth_token");
  }
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  return cookieStore.get("auth_token")?.value || null;
}

export interface ValidationApiError extends ApiError {
  validationErrors?: Record<string, string[]>;
}

/**
 * Submit a public teacher application (no auth required)
 * POST /api/v1/public/teacher-applications
 */
export async function submitTeacherApplication(
  payload: CreateTeacherApplicationPayload
): Promise<TeacherApplicationSubmitResponse> {
  try {
    const response = await fetch(`${BASE_URL}/public/teacher-applications`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result: TeacherApplicationSubmitResponse = await response
      .json()
      .catch(() => ({
        success: false,
        message: "Gagal memproses respons server",
        data: null,
      }));

    if (!response.ok || !result.success) {
      const error: ValidationApiError = new ApiError(
        result.message || `Gagal mengirim pengajuan (${response.status})`,
        response.status
      );
      if (result.errors && typeof result.errors === "object") {
        error.validationErrors = result.errors;
      }
      throw error;
    }

    return result;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw handleApiError(error);
  }
}

/**
 * Fetch paginated teacher applications (Admin only)
 * GET /api/v1/teachers/applications
 */
export async function fetchTeacherApplications(params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: TeacherApplicationStatus | "";
}): Promise<{
  applications: TeacherApplication[];
  meta: TeacherApplicationMeta;
}> {
  try {
    const token = await getToken();
    if (!token) {
      throw new ApiError("Sesi autentikasi tidak ditemukan. Silakan login kembali.", 401);
    }

    const searchParams = new URLSearchParams();
    searchParams.set("page", String(params.page ?? 1));
    searchParams.set("limit", String(params.limit ?? 10));

    if (params.search && params.search.trim()) {
      searchParams.set("search", params.search.trim());
    }
    if (params.status) {
      searchParams.set("status", params.status);
    }

    const response = await fetch(
      `${BASE_URL}/teachers/applications?${searchParams.toString()}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );

    const result: TeacherApplicationListResponse = await response
      .json()
      .catch(() => ({
        success: false,
        message: "Gagal memproses respons server",
        data: [],
        meta: {
          totalItems: 0,
          itemsPerPage: params.limit ?? 10,
          totalPages: 1,
          currentPage: params.page ?? 1,
        },
      }));

    if (!response.ok || !result.success) {
      throw new ApiError(
        result.message || `Gagal memuat daftar pengajuan guru (${response.status})`,
        response.status
      );
    }

    return {
      applications: Array.isArray(result.data) ? result.data : [],
      meta: result.meta || {
        totalItems: 0,
        itemsPerPage: params.limit ?? 10,
        totalPages: 1,
        currentPage: params.page ?? 1,
      },
    };
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw handleApiError(error);
  }
}

/**
 * Fetch accurate global statistics across all statuses using meta.totalItems
 */
export async function fetchTeacherApplicationStats(): Promise<TeacherApplicationStats> {
  const [allRes, pendingRes, approvedRes, rejectedRes] = await Promise.all([
    fetchTeacherApplications({ page: 1, limit: 1 }),
    fetchTeacherApplications({ page: 1, limit: 1, status: "PENDING" }),
    fetchTeacherApplications({ page: 1, limit: 1, status: "APPROVED" }),
    fetchTeacherApplications({ page: 1, limit: 1, status: "REJECTED" }),
  ]);

  return {
    total: allRes.meta.totalItems,
    pending: pendingRes.meta.totalItems,
    approved: approvedRes.meta.totalItems,
    rejected: rejectedRes.meta.totalItems,
  };
}

/**
 * Fetch single teacher application detail (Admin only)
 * GET /api/v1/teachers/applications/:id
 */
export async function fetchTeacherApplicationById(
  id: number
): Promise<TeacherApplication> {
  try {
    const token = await getToken();
    if (!token) {
      throw new ApiError("Sesi autentikasi tidak ditemukan. Silakan login kembali.", 401);
    }

    const response = await fetch(`${BASE_URL}/teachers/applications/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    const result: TeacherApplicationDetailResponse = await response
      .json()
      .catch(() => ({
        success: false,
        message: "Gagal memproses respons server",
        data: null,
      }));

    if (!response.ok || !result.success || !result.data) {
      throw new ApiError(
        result.message || `Gagal memuat detail pengajuan (${response.status})`,
        response.status
      );
    }

    return result.data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw handleApiError(error);
  }
}

/**
 * Approve teacher application (Admin only)
 * PATCH /api/v1/teachers/applications/:id/approve
 */
export async function approveTeacherApplication(
  id: number
): Promise<TeacherApplicationActionResponse> {
  try {
    const token = await getToken();
    if (!token) {
      throw new ApiError("Sesi autentikasi tidak ditemukan. Silakan login kembali.", 401);
    }

    const response = await fetch(
      `${BASE_URL}/teachers/applications/${id}/approve`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const result: TeacherApplicationActionResponse = await response
      .json()
      .catch(() => ({
        success: false,
        message: "Gagal memproses respons server",
        data: null,
      }));

    if (!response.ok || !result.success) {
      throw new ApiError(
        result.message || `Gagal menyetujui pengajuan guru (${response.status})`,
        response.status
      );
    }

    return result;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw handleApiError(error);
  }
}

/**
 * Reject teacher application (Admin only)
 * PATCH /api/v1/teachers/applications/:id/reject
 */
export async function rejectTeacherApplication(
  id: number,
  rejectionReason: string
): Promise<TeacherApplicationActionResponse> {
  try {
    const token = await getToken();
    if (!token) {
      throw new ApiError("Sesi autentikasi tidak ditemukan. Silakan login kembali.", 401);
    }

    const response = await fetch(
      `${BASE_URL}/teachers/applications/${id}/reject`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rejectionReason }),
      }
    );

    const result: TeacherApplicationActionResponse = await response
      .json()
      .catch(() => ({
        success: false,
        message: "Gagal memproses respons server",
        data: null,
      }));

    if (!response.ok || !result.success) {
      throw new ApiError(
        result.message || `Gagal menolak pengajuan guru (${response.status})`,
        response.status
      );
    }

    return result;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw handleApiError(error);
  }
}

/**
 * Resend activation email for an APPROVED teacher application (Admin only)
 * POST /api/v1/teachers/applications/:id/resend-activation
 */
export async function resendTeacherActivation(
  id: number
): Promise<ResendActivationResponse> {
  try {
    const token = await getToken();
    if (!token) {
      throw new ApiError("Sesi autentikasi tidak ditemukan. Silakan login kembali.", 401);
    }

    const response = await fetch(
      `${BASE_URL}/teachers/applications/${id}/resend-activation`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const result: ResendActivationResponse = await response
      .json()
      .catch(() => ({
        success: false,
        message:
          response.status === 502
            ? "Gagal mengirim email aktivasi melalui server email (502). Silakan coba lagi nanti."
            : "Gagal memproses respons server",
        data: null,
      }));

    if (!response.ok || !result.success) {
      const defaultMsg =
        response.status === 502
          ? "Gagal mengirim email aktivasi (502 Bad Gateway). Periksa konfigurasi SMTP server lalu coba lagi."
          : `Gagal mengirim ulang email aktivasi (${response.status})`;
      throw new ApiError(result.message || defaultMsg, response.status);
    }

    return result;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw handleApiError(error);
  }
}
