import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { isUploadKind, uploadBlob } from "@/lib/blob";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Sesimu sudah berakhir. Silakan masuk lagi." },
      { status: 401 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Permintaan unggahan tidak dapat dibaca." },
      { status: 400 },
    );
  }

  const file = formData.get("file");
  const kind = String(formData.get("kind") ?? "");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { ok: false, error: "Pilih berkas untuk diunggah." },
      { status: 400 },
    );
  }

  if (!isUploadKind(kind)) {
    return NextResponse.json(
      { ok: false, error: "Tujuan unggahan tidak dikenal." },
      { status: 400 },
    );
  }

  try {
    const result = await uploadBlob(file, kind, user.id);
    return NextResponse.json({ ok: true, url: result.url });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Berkas tidak dapat diunggah. Silakan coba lagi.";
    console.error("Blob upload failed", error);
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
