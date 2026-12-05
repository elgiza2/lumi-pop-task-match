import { Link, useLocation } from "@tanstack/react-router";
import { House, Trophy, Ticket, Users, ChevronDown } from "lucide-react";
import { CharacterMark } from "@/components/experience/CharacterMark";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
const items = [
  { to: "/", label: "Mine", icon: House },
  { to: "/ranks", label: "Top", icon: Trophy },
  { to: "/pass", label: "Pass", icon: Ticket },
  { to: "/refer", label: "Earn", icon: Users },
  { to: "/characters", label: "Characters", icon: CharacterMark },
] as const;
export function BottomNav() {
  const { pathname } = useLocation();
  const path = pathname === "/index" ? "/" : pathname;
  const characterPage = path === "/characters";
  const [expanded, setExpanded] = useState(false);
  useEffect(() => setExpanded(false), [path]);
  const collapsed = characterPage && !expanded;
  const activeIndex = items.findIndex(
    (item) => item.to === path || (item.to === "/refer" && path === "/tasks"),
  );
  return (
    <nav
      aria-label="Main navigation"
      className={`stone-dock-wrap character-dock ${collapsed ? "is-collapsed" : ""}`}
    >
      {characterPage && expanded && (
        <Button
          variant="secondary"
          size="icon"
          className="dock-toggle"
          aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
          aria-expanded={!collapsed}
          onClick={() => setExpanded(!expanded)}
        >
          {collapsed ? <CharacterMark /> : <ChevronDown />}
        </Button>
      )}
      <div className="stone-dock">
        {activeIndex >= 0 && (
          <span
            aria-hidden="true"
            className="dock-indicator"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          />
        )}
        <ul className="relative grid grid-cols-5">
          {items.map((item, i) => (
            <li key={item.to}>
              {characterPage && expanded && item.to === "/characters" ? (
                <Button
                  variant="ghost"
                  className="dock-link"
                  data-active="true"
                  aria-label="Collapse navigation"
                  aria-expanded="true"
                  onClick={() => setExpanded(false)}
                >
                  <ChevronDown className="size-5" />
                  <span>{item.label}</span>
                </Button>
              ) : (
                <Button
                  asChild
                  variant="ghost"
                  className="dock-link"
                  data-active={activeIndex === i}
                >
                  <Link
                    to={item.to}
                    activeOptions={{ exact: true }}
                    aria-label={item.label}
                    onClick={(event) => { if (collapsed) { event.preventDefault(); setExpanded(true); } }}
                  >
                    <item.icon className="size-5" />
                    <span>{item.label}</span>
                  </Link>
                </Button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
