import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Trophy,
  Users,
  Megaphone,
  Plus,
  ChevronRight,
  ShieldCheck,
  Send,
  Link as LinkIcon,
  X,
  Check,
} from "lucide-react";
import { AppScreen } from "@/components/gram/AppScreen";
import { PageHeader } from "@/components/experience/PageHeader";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import {
  channelUsername,
  CONTEST_POOL,
  TOP_PRIZES,
  experienceHead,
} from "@/lib/experience";
import { BOT_USERNAME } from "@/lib/bot";
import { GramIcon } from "@/components/gram/GramIcon";
import { Companion } from "@/components/experience/Companion";
export const Route = createFileRoute("/ranks")({
  head: () =>
    experienceHead(
      "Rankings",
      "The CEYO community competition. 30,000 GRAM for top users and channels.",
    ),
  component: RanksPage,
});
function RanksPage() {
  const [tab, setTab] = useState<"users" | "channels">("users");
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  useEffect(() => setDraft(localStorage.getItem("lumi-channel-draft") ?? ""), []);
  const save = () => {
    const clean = channelUsername(username);
    if (!clean) {
      setError("Enter a public channel username, such as @mychannel.");
      return;
    }
    localStorage.setItem("lumi-channel-draft", clean);
    setDraft(clean);
    setOpen(false);
    setError("");
  };
  return (
    <AppScreen>

      <section className="contest-band" data-enter>
        <div className="mt-4 flex items-baseline gap-2">
          <h2>{CONTEST_POOL.toLocaleString("en-US")}</h2>
          <span className="prize-currency"><GramIcon className="size-6" />GRAM</span>
        </div>

      </section>
      <div className="segmented-control mt-6 ranking-tabs" role="tablist" aria-label="Rankings" data-tab={tab}>
        <span className="ranking-tab-indicator" aria-hidden="true" />
        <Button
          role="tab"
          aria-selected={tab === "users"}
          variant="ghost"
          className={tab === "users" ? "selected" : ""}
          onClick={() => setTab("users")}
        >
          <Users /> Top users
        </Button>
        <Button
          role="tab"
          aria-selected={tab === "channels"}
          variant="ghost"
          className={tab === "channels" ? "selected" : ""}
          onClick={() => setTab("channels")}
        >
          <Megaphone /> Top channels
        </Button>
      </div>
      <section key={tab} role="tabpanel" className="mt-6 earn-panel" data-enter>
        {tab === "users" ? (
          <>
            <div className="ranking-podium">
              <span className="podium second">
                <Companion type="drop" size={70} paused />
                <small>02</small>
                <b className="podium-prize"><GramIcon className="size-3.5" />{TOP_PRIZES[1]?.toLocaleString("en-US")}</b>
              </span>
              <span className="podium first">
                <Companion type="star" size={100} paused />
                <small>01</small>
                <b className="podium-prize"><GramIcon className="size-3.5" />{TOP_PRIZES[0]?.toLocaleString("en-US")}</b>
              </span>
              <span className="podium third">
                <Companion type="flower" size={70} paused />
                <small>03</small>
                <b className="podium-prize"><GramIcon className="size-3.5" />{TOP_PRIZES[2]?.toLocaleString("en-US")}</b>
              </span>
            </div>
            <div className="empty-ranking">
              <h3>No ranked users yet</h3>
              
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h2 className="section-label">COMMUNITY CHANNELS</h2>
              <Button
                variant="secondary"
                size="sm"
                className="rounded-full text-primary"
                onClick={() => setOpen(true)}
              >
                <Plus /> Add channel
              </Button>
            </div>
            {draft ? (
              <div className="channel-draft">
                <span className="row-icon">
                  <Megaphone />
                </span>
                <span>
                  <strong>@{draft}</strong>
                  <small>Draft · not registered yet</small>
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  title="Remove draft"
                  onClick={() => {
                    localStorage.removeItem("lumi-channel-draft");
                    setDraft("");
                  }}
                >
                  <X />
                </Button>
              </div>
            ) : (
              <div className="empty-ranking">
                <Megaphone className="mx-auto mb-4 size-9 text-muted-foreground" />
                <h3>Your channel belongs here</h3>
                
              </div>
            )}

          </>
        )}
      </section>
      <Drawer shouldScaleBackground={false} open={open} onOpenChange={setOpen}>
        <DrawerContent className="ceyo-sheet">
          <DrawerTitle>Add your channel</DrawerTitle>
          <DrawerDescription>
            Prepare your channel now. Registration and posting are not active yet.
          </DrawerDescription>
          <div className="feature-rows">
            <div>
              <ShieldCheck className="size-5 text-primary" />
              <span>
                <strong>Add @{BOT_USERNAME}</strong>
                <small>Make the bot an admin with posting permission</small>
              </span>
            </div>
          </div>
          <label htmlFor="channel-name" className="text-sm font-medium">
            Public channel
          </label>
          <input
            id="channel-name"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="@yourchannel"
            className="channel-input"
          />
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button onClick={save} className="primary-action">
            <Check /> Save draft
          </Button>
        </DrawerContent>
      </Drawer>
    </AppScreen>
  );
}
