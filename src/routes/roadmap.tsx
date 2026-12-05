import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { AppScreen } from "@/components/gram/AppScreen";
import { PageHeader } from "@/components/experience/PageHeader";
import { experienceHead } from "@/lib/experience";

export const Route = createFileRoute("/roadmap")({
  head: () => experienceHead("Roadmap", "CEYO milestones from the December 2026 launch through 2027."),
  component: RoadmapPage,
});

type Status = "done" | "live" | "next";
const phases: { period: string; title: string; status: Status; items: string[] }[] = [
  { period: "Nov 2026", title: "Foundation", status: "done", items: ["CEYO Telegram bot and Mini App", "TON wallet connection", "Community channel @ceyomini"] },
  { period: "Dec 2026", title: "Launch", status: "live", items: ["CEYO mining and companion characters", "Whitelist Pass — 50,000 places", "Spins, tasks and the 30,000 GRAM contest"] },
  { period: "Q1 2027", title: "Token generation", status: "next", items: ["Balance snapshot at the end of the campaign", "TGE and CEYO listing on TON", "Airdrop to Pass holders and active miners"] },
  { period: "Q2 2027", title: "Companions on-chain", status: "next", items: ["Rare companion NFT collection", "CEYO staking", "Withdrawals to TON wallets"] },
  { period: "Q3 2027", title: "Expansion", status: "next", items: ["Partner campaigns and new games", "Community voting on features", "More languages"] },
];
const label: Record<Status, string> = { done: "Done", live: "In progress", next: "Upcoming" };

function RoadmapPage() {
  return (
    <AppScreen>
      <PageHeader title="Roadmap" back />
      <ol className="cx-roadmap">
        {phases.map((phase) => (
          <li key={phase.title} data-status={phase.status}>
            <span className="cx-dot">{phase.status === "done" ? <Check /> : null}</span>
            <div>
              <p className="cx-period">{phase.period}<em>{label[phase.status]}</em></p>
              <h2>{phase.title}</h2>
              <ul>{phase.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          </li>
        ))}
      </ol>
    </AppScreen>
  );
}
