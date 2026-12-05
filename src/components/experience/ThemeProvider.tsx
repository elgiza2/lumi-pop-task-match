import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  lazy,
  Suspense,
  type ReactNode,
} from "react";
import { ClientOnly } from "@tanstack/react-router";
import { characters, type CharacterId } from "@/lib/experience";
const GradientASCII = lazy(() => import("@/components/effects/GradientASCII.jsx"));
const ThemeContext = createContext<{
  ready: boolean;
  character: CharacterId;
  select: (id: CharacterId) => void;
}>({
  ready: false,
  character: "ghost",
  select: () => {},
});
export const useCharacter = () => useContext(ThemeContext);
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const select = useCallback((id: CharacterId) => setCharacter(id), []);
  const [character, setCharacter] = useState<CharacterId>("ghost");
  const [colors, setColors] = useState<string[]>([]);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem("ceyo-v2-character");
    const found = characters.find((x) => x.id === saved);
    if (found) setCharacter(found.id);
    setReady(true);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const selected = characters.find((x) => x.id === character);
    document.documentElement.dataset["character"] = selected?.theme ?? "aqua";
    localStorage.setItem("ceyo-v2-character", character);
    const style = getComputedStyle(document.documentElement);
    setColors(
      ["--wave-one", "--wave-two", "--wave-three"].map((x) => style.getPropertyValue(x).trim()),
    );
  }, [character, ready]);
  return (
    <ThemeContext.Provider value={{ ready, character, select }}>
      <div className="heatwave-background" aria-hidden="true">
        <ClientOnly fallback={null}>
          <Suspense fallback={null}>
            {colors.length > 0 && (
              <GradientASCII
                colors={colors}
                shape="horizon"
                characters=" =+xX0S8#@"
                cellSize={18}
                density={0.8}
                glyphOpacity={0.85}
                glow={0.2}
                depthOfField={0}
                flicker={0.2}
                softness={0.5}
                scale={1}
                flow={0.5}
                speed={reduced ? 0 : 1}
                gradientOpacity={0.9}
                grain={0.08}
                variation={0}
                mouseInteraction
                scrambleRadius={0.1}
                clickEffect="wave"
                intro
                lightMode={false}
              />
            )}
          </Suspense>
        </ClientOnly>
      </div>
      {children}
    </ThemeContext.Provider>
  );
}
