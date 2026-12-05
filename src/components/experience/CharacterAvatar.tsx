import { BotAvatar } from "bot-avatars";
import { useEffect, useState } from "react";
import type { CharacterId } from "@/lib/experience";
export default function CharacterAvatar({
  type,
  size = 200,
  paused = false,
}: {
  type: CharacterId;
  size?: number;
  paused?: boolean;
}) {
  const [reduced, setReduced] = useState(false);
  const [color, setColor] = useState<string>();
  useEffect(() => {
    setColor(getComputedStyle(document.documentElement).getPropertyValue(`--bot-${type}`).trim());
  }, [type]);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  return (
    <BotAvatar
      type={type}
      size={size}
      paused={paused || reduced}
      shading="fabric"
      {...(color ? { color } : {})}
      interactive={false}
      speed={0.55}
      brightness={1.1}
      saturation={1.25}
      shadow={0.12}
      highlight={1.3}
      rim={1.2}
    />
  );
}
