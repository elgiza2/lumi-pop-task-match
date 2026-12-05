import { Bell, Bot, Info, Send, Globe, ChevronRight } from "lucide-react";
import { Drawer, DrawerContent, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import { BOT_URL, COMMUNITY_URL, AI_COMMUNITY_URL, CEYO_SITE } from "@/lib/bot";
import { openTelegramLink } from "@/lib/telegram";

const rows = [
  { label: "Messages from the bot", sub: "Wins, payouts and your place in the top", href: BOT_URL, Icon: Bot, tone: "blue" },
  { label: "Mining community", sub: "News and listing updates", href: COMMUNITY_URL, Icon: Send, tone: "sky" },
  { label: "CEYO AI community", sub: "Our AI app", href: AI_COMMUNITY_URL, Icon: Bell, tone: "violet" },
  { label: "ceyo.si", sub: "Visit the CEYO website", href: CEYO_SITE, Icon: Globe, tone: "indigo" },
  { label: "How it works", sub: "Mine, complete tasks, invite friends, win", href: COMMUNITY_URL, Icon: Info, tone: "gray" },
] as const;

export function SettingsSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} shouldScaleBackground={false}>
      <DrawerContent className="ceyo-sheet settings-sheet">
        <DrawerTitle>Settings</DrawerTitle>
        <DrawerDescription className="sr-only">CEYO links and help</DrawerDescription>
        <div className="ios-group">
          {rows.map(({ label, sub, href, Icon, tone }) => (
            <button key={label} type="button" className="ios-row" onClick={() => openTelegramLink(href)}>
              <span className={`ios-icon tone-${tone}`}><Icon /></span>
              <span className="ios-text"><strong>{label}</strong><small>{sub}</small></span>
              <ChevronRight className="ios-chevron" />
            </button>
          ))}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
