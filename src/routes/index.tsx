import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BadgeCheck, ScanLine, WalletCards, Aperture, Globe, ChevronRight, Zap } from "lucide-react";
import { AppScreen } from "@/components/gram/AppScreen";
import { Button } from "@/components/ui/button";
import { GramIcon } from "@/components/gram/GramIcon";
import { useMining } from "@/hooks/use-mining";
import { useCeyoAccount } from "@/hooks/use-ceyo-account";
import { nextSessionReward, sessionProgress, SESSION_MS } from "@/lib/mining";
import { COMMUNITY_URL, CEYO_SITE, APP_LINK } from "@/lib/bot";
import { CONTEST_POOL, campaignRemaining, CAMPAIGN_STARTED_AT, experienceHead } from "@/lib/experience";
import { getTelegramUser, getWebApp, openTelegramLink, type TgUser } from "@/lib/telegram";
import coinArt from "@/assets/ceyo/coin.png.asset.json";
import storyArt from "@/assets/ceyo/start.jpg.asset.json";
import communityArt from "@/assets/ceyo/community.jpg.asset.json";
import roadmapArt from "@/assets/ceyo/roadmap.jpg.asset.json";
import listingArt from "@/assets/ceyo/listing.jpg.asset.json";
import friendsArt from "@/assets/ceyo/friends.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => experienceHead("Mining", "Your CEYO balance, spins, wallet and whitelist prizes."),
  component: HomePage,
});

function shareStory() {
  const app = getWebApp() as { shareToStory?: (url: string, o?: object) => void } | null;
  const media = new URL(storyArt.url, window.location.origin).href;
  if (app?.shareToStory) app.shareToStory(media, { text: "Mining CEYO 👻", widget_link: { url: APP_LINK, name: "Open CEYO" } });
  else openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(APP_LINK)}`);
}

function HomePage() {
  const { state, now, start, claim } = useMining();
  const account = useCeyoAccount();
  const [user, setUser] = useState<TgUser | null>(null);
  const [clock, setClock] = useState(CAMPAIGN_STARTED_AT);
  useEffect(() => { setUser(getTelegramUser()); setClock(Date.now()); const t = setInterval(() => setClock(Date.now()), 1000); return () => clearInterval(t); }, []);
  const progress = sessionProgress(state, now);
  const mining = state.sessionStartedAt != null;
  const done = mining && progress >= 1;
  const reward = nextSessionReward(state, now);
  const seconds = Math.ceil(Math.max(0, SESSION_MS - (now - (state.sessionStartedAt ?? now))) / 1000);
  const time = `${Math.floor(seconds / 3600)}:${String(Math.floor((seconds % 3600) / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const name = user ? [user.first_name, user.last_name].filter(Boolean).join(" ") : "CEYO";
  const verified = Boolean(account.data?.pass);
  const left = Math.floor(campaignRemaining(clock) / 1000);
  const balance = state.coins + (mining ? reward * progress : 0);
  const actions = [
    { label: "Story", Icon: ScanLine, onClick: shareStory },
    { label: "Wallet", Icon: WalletCards, to: "/wallet" as const },
    { label: "Spins", Icon: Aperture, to: "/spin" as const },
    { label: "CEYO", Icon: Globe, onClick: () => openTelegramLink(CEYO_SITE) },
  ];
  return (
    <AppScreen home>
      <div className="home-v3">
        <header className="home-profile" data-enter>
          {user?.photo_url ? <img src={user.photo_url} alt="" className="home-avatar" /> : <span className="home-avatar">{name.charAt(0)}</span>}
          <div className="min-w-0">
            <strong className="truncate">{name}</strong>
            
          </div>
          <span className={`profile-status ${verified ? "is-verified" : ""}`}><BadgeCheck />{verified ? "Verified" : "Not verified"}</span>
        </header>

        <section className="home-balance" data-enter>
          <p>Balance</p>
          <h1><img src={coinArt.url} alt="CEYO coin" width="56" height="56" />{balance.toLocaleString("en-US", { maximumFractionDigits: 2 })}</h1>
          <Button className="home-mine-pill" disabled={(mining && !done) || (!mining && reward <= 0)} onClick={() => (done ? claim() : start())}>
            <Zap />{done ? `Collect ${reward} CEYO` : mining ? time : reward > 0 ? "Start mining" : "Daily limit reached"}
          </Button>
        </section>

        <nav className="home-actions" aria-label="Quick actions" data-enter>
          {actions.map(({ label, Icon, to, onClick }) => to ? (
            <Link key={label} to={to} className="home-action"><span><Icon /></span>{label}</Link>
          ) : (
            <Button key={label} variant="ghost" className="home-action" onClick={onClick}><span><Icon /></span>{label}</Button>
          ))}
        </nav>

        <Link to="/ranks" className="whitelist-card" data-enter>
          <div><small>Whitelist prizes</small><strong><GramIcon className="size-6" />{CONTEST_POOL.toLocaleString("en-US")} <em>TON</em></strong></div>
          <ChevronRight className="size-5 text-muted-foreground" />
        </Link>

        <section className="promo-grid" data-enter>
          <Button variant="ghost" className="promo-card" onClick={() => openTelegramLink(COMMUNITY_URL)}>
            <img src={communityArt.url} alt="" loading="lazy" /><h3>Community</h3>
          </Button>
          <Link to="/roadmap" className="promo-card">
            <img src={roadmapArt.url} alt="" loading="lazy" /><h3>Roadmap</h3>
          </Link>
          <div className="promo-card">
            <img src={listingArt.url} alt="" loading="lazy" />
            <h3>{Math.floor(left / 86400)}d {String(Math.floor((left % 86400) / 3600)).padStart(2, "0")}:{String(Math.floor((left % 3600) / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}</h3>
            <span className="promo-sub">CEYO lists on TON</span>
          </div>
          <Link to="/invite" className="promo-card">
            <img src={friendsArt.url} alt="" loading="lazy" /><h3>Invite</h3>
          </Link>
        </section>
      </div>
    </AppScreen>
  );
}
