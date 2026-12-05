import { useEffect, useState } from "react";
import { CalendarDays, ChevronRight } from "lucide-react";
import { campaignRemaining, CAMPAIGN_STARTED_AT } from "@/lib/experience";
export function Countdown() {
  const [now, setNow] = useState(CAMPAIGN_STARTED_AT);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const left = Math.floor(campaignRemaining(now) / 1000);
  return (
    <section className="listing-band" aria-label="Listing and distribution countdown">
      <span className="listing-icon">
        <CalendarDays className="size-5" />
      </span>
      <div>
        <strong>Listing & airdrop</strong>
        <small>December 30 · TON network</small>
      </div>
      <span className="listing-clock">
        {Math.floor(left / 86400)}d {String(Math.floor((left % 86400) / 3600)).padStart(2, "0")}h{" "}
        {String(Math.floor((left % 3600) / 60)).padStart(2, "0")}m
        <small>{String(left % 60).padStart(2, "0")}s</small>
      </span>
      <ChevronRight className="size-4 text-muted-foreground" />
    </section>
  );
}
