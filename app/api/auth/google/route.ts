import { NextResponse } from "next/server";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001/api/v1";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const idToken = body?.idToken;

    if (!idToken || typeof idToken !== "string") {
      return NextResponse.json(
        {
          success: false,
          message: "Credential Google tidak tersedia. Silakan coba lagi.",
          data: null,
        },
        { status: 400 }
      );
    }

    const resp = await fetch(`${API_BASE}/google`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ idToken }),
    });

    const data = await resp.json().catch(() => ({
      success: false,
      message: "Gagal memproses respons server autentikasi Google",
      data: null,
    }));

    if (!resp.ok) {
      return NextResponse.json(
        {
          success: false,
          message:
            data?.message ||
            (resp.status === 401
              ? "Token Google tidak valid atau telah kedaluwarsa"
              : "Gagal masuk dengan Google"),
          data: null,
        },
        { status: resp.status }
      );
    }

    return NextResponse.json(data, { status: 200 });
  } catch (err: unknown) {
    const message =
      err instanceof Error
        ? err.message
        : "Terjadi kesalahan jaringan saat menghubungi server";
    return NextResponse.json(
      { success: false, message, data: null },
      { status: 500 }
    );
  }
}
