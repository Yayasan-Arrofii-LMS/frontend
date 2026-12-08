export type TeacherApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface TeacherApplicationReviewer {
  id: string;
  name: string;
  email: string;
  username: string;
}

export interface TeacherApplicationCreatedUser {
  id: string;
  name: string;
  email: string;
  username: string;
  profileImage: string;
}

export interface TeacherApplication {
  id: number;
  name: string;
  email: string;
  phone: string;
  expertise: string;
  motivation: string;
  status: TeacherApplicationStatus;
  rejectionReason: string | null;
  reviewedById: string | null;
  reviewedAt: string | null;
  createdUserId: string | null;
  createdAt: string;
  updatedAt: string;
  reviewedBy?: TeacherApplicationReviewer | null;
  createdUser?: TeacherApplicationCreatedUser | null;
}

export interface CreateTeacherApplicationPayload {
  name: string;
  email: string;
  phone: string;
  expertise: string;
  motivation: string;
}

export interface TeacherApplicationMeta {
  totalItems: number;
  itemsPerPage: number;
  totalPages: number;
  currentPage: number;
}

export interface TeacherApplicationListResponse {
  success: boolean;
  message: string;
  data: TeacherApplication[];
  meta: TeacherApplicationMeta;
}

export interface TeacherApplicationDetailResponse {
  success: boolean;
  message: string;
  data: TeacherApplication | null;
}

export interface TeacherApplicationSubmitResponse {
  success: boolean;
  message: string;
  data: TeacherApplication | null;
  errors?: Record<string, string[]>;
}

export interface TeacherApplicationActionResult {
  application: TeacherApplication;
  emailSent: boolean;
}

export interface TeacherApplicationActionResponse {
  success: boolean;
  message: string;
  data: TeacherApplicationActionResult | null;
}

export interface ResendActivationResult {
  application: TeacherApplication;
  emailSent: boolean;
  expiresAt: string;
}

export interface ResendActivationResponse {
  success: boolean;
  message: string;
  data: ResendActivationResult | null;
}

export interface TeacherApplicationStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}
