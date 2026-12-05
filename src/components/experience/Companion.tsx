import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import type { CharacterId } from "@/lib/experience";

const Avatar = lazy(() => import("./CharacterAvatar"));

export function Companion({
  type,
  size = 96,
  paused = false,
}: {
  type: CharacterId;
  size?: number;
  paused?: boolean;
}) {
  return (
    <ClientOnly fallback={<span className="companion-loading" />}>
      <Suspense fallback={<span className="companion-loading" />}>
        <Avatar type={type} size={size} paused={paused} />
      </Suspense>
    </ClientOnly>
  );
}
