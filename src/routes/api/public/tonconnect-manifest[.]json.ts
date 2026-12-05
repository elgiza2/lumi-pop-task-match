import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/api/public/tonconnect-manifest.json")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        return Response.json(
          { url: origin, name: "CEYO Mining", iconUrl: `${origin}/favicon.png` },
          {
            headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=60" },
          },
        );
      },
    },
  },
});
