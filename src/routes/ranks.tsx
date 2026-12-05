import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Users, Megaphone, Plus, ShieldCheck, Copy, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { AppScreen } from "@/components/gram/AppScreen";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import { channelUsername, CONTEST_POOL, TOP_PRIZES, experienceHead } from "@/lib/experience";
import { BOT_USERNAME } from "@/lib/bot";
import { GramIcon } from "@/components/gram/GramIcon";
import { useCeyoAccount } from "@/hooks/use-ceyo-account";
import { readContestRankings, readMyChannel, addMyChannel } from "@/lib/community.functions";
import { channelInviteLink, addChannelBotLink } from "@/lib/community";
import { openTelegramLink } from "@/lib/telegram";

export const Route = createFileRoute("/ranks")({
  head: () => experienceHead("Rankings", "The CEYO community competition. 30,000 GRAM for top users and channels."),
  component: RanksPage,
});

const initials = (name: string) => (Array.from(name.trim())[0] ?? "?").toUpperCase();

function RankingAvatar({ photo, name }: { photo: string | null; name: string }) {
  const [failed, setFailed] = useState(false);
  return photo && !failed ? <img className="cx-avatar" src={photo} alt={name} onError={() => setFailed(true)} /> : <span className="cx-avatar">{initials(name)}</span>;
}

function RanksPage() {
  const [tab, setTab] = useState<"users" | "channels">("users");
  const read = useServerFn(readContestRankings);
  const rankings = useQuery({ queryKey: ["ceyo-v2-contest-rankings"], queryFn: () => read(), staleTime: 30000, refetchInterval: 15000 });
  const rows = tab === "users"
    ? (rankings.data?.users ?? []).map((u, index) => ({ key: `user-${index}`, name: u.name || u.username || "Player", photo: u.photo, url: null, sub: u.username ? `@${u.username} · ${u.coins.toLocaleString("en-US")} CEYO` : `${u.coins.toLocaleString("en-US")} CEYO`, points: u.points, unit: "friends" }))
    : (rankings.data?.channels ?? []).map((c, index) => ({ key: `channel-${index}`, name: c.name, photo: c.photo, url: c.url, sub: `${c.username ? `@${c.username} · ` : ""}${c.members.toLocaleString("en-US")} members`, points: c.points, unit: "joined" }));
  return (
    <AppScreen>
      <section className="cx-pool" data-enter>
        <small>Prize pool</small>
        <h2>{CONTEST_POOL.toLocaleString("en-US")} <span><GramIcon className="size-6" />GRAM</span></h2>
      </section>
      <div className="cx-tabs" role="tablist" aria-label="Rankings">
        <Button variant="ghost" role="tab" aria-selected={tab === "users"} onClick={() => setTab("users")}><Users />Top users</Button>
        <Button variant="ghost" role="tab" aria-selected={tab === "channels"} onClick={() => setTab("channels")}><Megaphone />Top channels</Button>
      </div>
      {tab === "channels" && <MyChannel />}
      <section key={tab} role="tabpanel" className="cx-board" data-enter>
        {rankings.isLoading ? <p className="cx-empty"><Loader2 className="animate-spin" /></p>
          : rankings.error ? <p className="cx-empty" role="alert">Rankings are unavailable. Try again shortly.</p>
          : rows.length === 0 ? <p className="cx-empty">{tab === "users" ? "No ranked players yet" : "No channels yet — add yours first"}</p>
          : <ol>{rows.map((row, i) => (
              <li key={row.key} className={i < 3 ? `cx-top cx-top-${i + 1}` : ""}>
                <span className="cx-place">{i + 1}</span>
                <RankingAvatar key={row.photo} photo={row.photo} name={row.name} />
                {row.url ? <a className="cx-name" href={row.url} target="_blank" rel="noopener noreferrer" onClick={(e) => { e.preventDefault(); if (row.url) openTelegramLink(row.url); }}><strong>{row.name}</strong><small>{row.sub}</small></a> : <span className="cx-name"><strong>{row.name}</strong><small>{row.sub}</small></span>}
                <span className="cx-score"><strong>{row.points.toLocaleString("en-US")}</strong><small>{TOP_PRIZES[i] ? <><GramIcon className="size-3" />{TOP_PRIZES[i]?.toLocaleString("en-US")}</> : row.unit}</small></span>
              </li>))}</ol>}
      </section>
    </AppScreen>
  );
}

function MyChannel() {
  const account = useCeyoAccount();
  const readMine = useServerFn(readMyChannel);
  const add = useServerFn(addMyChannel);
  const client = useQueryClient();
  const mine = useQuery({ queryKey: ["ceyo-v2-my-channel", Boolean(account.initData)], queryFn: () => readMine({ data: { initData: account.initData } }), enabled: Boolean(account.initData), refetchInterval: 15000 });
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const submit = async () => {
    const clean = channelUsername(username);
    if (!clean) { toast.error("Enter a public channel username, such as @mychannel."); return; }
    if (!account.initData) { toast.error("Open CEYO in Telegram to add your channel."); return; }
    setBusy(true);
    try {
      await add({ data: { initData: account.initData, username: clean } });
      await mine.refetch();
      await client.invalidateQueries({ queryKey: ["ceyo-v2-contest-rankings"] });
      setOpen(false); setUsername("");
      toast.success("Channel added to the ranking");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not add the channel"); }
    finally { setBusy(false); }
  };
  const channel = mine.data;
  const link = channel ? channelInviteLink(channel.code) : null;
  return (
    <>
      {channel && link ? (
        <div className="cx-mine">
          <div><strong>{channel.title}</strong><small>@{channel.username} · {channel.joined} joined through your link</small></div>
          <Button variant="secondary" className="rounded-full" onClick={() => { void navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
            {copied ? <Check /> : <Copy />}{copied ? "Copied" : "Copy link"}
          </Button>
        </div>
      ) : (
        <Button className="cx-add" variant="secondary" onClick={() => setOpen(true)}><Plus />Add your channel</Button>
      )}
      <Drawer shouldScaleBackground={false} open={open} onOpenChange={setOpen}>
        <DrawerContent className="ceyo-sheet">
          <DrawerTitle>Add your channel</DrawerTitle>
          <DrawerDescription>Every new player who joins through your channel link counts toward your rank.</DrawerDescription>
          <ol className="cx-steps">
            <li><ShieldCheck />Administrator · Post messages</li>
            <li><Megaphone />Channel welcome messages</li>
          </ol>
          <Button variant="secondary" onClick={() => openTelegramLink(addChannelBotLink(BOT_USERNAME))}><Plus />Add bot to channel</Button>
          <input id="channel-name" aria-label="Public channel" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="@yourchannel" className="channel-input" />
          <Button onClick={() => void submit()} disabled={busy} className="primary-action">{busy ? <Loader2 className="animate-spin" /> : <Check />}Verify and add</Button>
        </DrawerContent>
      </Drawer>
    </>
  );
}
