import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ ok: false, error: "Arquivo de imagem obrigatório" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const ext = (file.name.split(".").pop() || "webp").toLowerCase().replace(/[^a-z0-9]/g, "");
    const fileName = `menu-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error } = await supabase.storage
        .from("menu-images")
        .upload(fileName, buffer, { contentType: file.type || "image/webp", upsert: true });

      if (!error) {
        const { data } = supabase.storage.from("menu-images").getPublicUrl(fileName);
        return NextResponse.json({ ok: true, url: data.publicUrl, storage: "supabase" });
      }
    }

    // Fallback local (salva em public/uploads para VPS Hostinger ou dev local)
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, fileName), buffer);

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "";
    const publicUrl = baseUrl ? `${baseUrl.replace(/\/$/, "")}/uploads/${fileName}` : `/uploads/${fileName}`;

    return NextResponse.json({ ok: true, url: publicUrl, storage: "local_disk" });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Erro no upload da imagem" },
      { status: 500 }
    );
  }
}
