import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const input = z.object({ kind: z.enum(["user", "channel"]), id: z.coerce.number().int().safe().refine((id) => id !== 0) });

export const Route = createFileRoute("/api/public/telegram/avatar")({
  server: { handlers: { GET: async ({ request }) => {
    const parsed = input.safeParse(Object.fromEntries(new URL(request.url).searchParams));
    if (!parsed.success) return new Response("Invalid image", { status: 400 });
    const { kind, id } = parsed.data;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = kind === "channel"
      ? await supabaseAdmin.from("ceyo_v2_channels").select("id").eq("id", id).eq("active", true).maybeSingle()
      : await supabaseAdmin.from("ceyo_v2_players").select("id").eq("id", id).maybeSingle();
    if (error) return new Response("Image unavailable", { status: 503 });
    if (!data) return new Response("Not found", { status: 404 });
    const { telegramCall } = await import("@/lib/lumi-bot.server");
    try {
      let fileId: string | undefined;
      if (kind === "channel") {
        const chat = await telegramCall("getChat", { chat_id: id }) as { photo?: { small_file_id: string } };
        fileId = chat.photo?.small_file_id;
      } else {
        const photos = await telegramCall("getUserProfilePhotos", { user_id: id, limit: 1 }) as { photos?: { file_id: string }[][] };
        fileId = photos.photos?.[0]?.[0]?.file_id;
      }
      if (!fileId) return new Response("No photo", { status: 404 });
      const file = await telegramCall("getFile", { file_id: fileId }) as { file_path?: string };
      const token = process.env["TELEGRAM_BOT_TOKEN"];
      if (!token || !file.file_path) return new Response("Image unavailable", { status: 503 });
      const photo = await fetch(`https://api.telegram.org/file/bot${token}/${file.file_path}`);
      if (!photo.ok) return new Response("Image unavailable", { status: 503 });
      return new Response(photo.body, { headers: { "Content-Type": photo.headers.get("Content-Type") ?? "image/jpeg", "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff" } });
    } catch {
      return new Response("Image unavailable", { status: 503 });
    }
  } } },
});
