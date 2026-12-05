import { useEffect, useState } from "react";
import { getTelegramUser, type TgUser } from "@/lib/telegram";

export function UserHeader(_props: { balance: number }) {
  const [user, setUser] = useState<TgUser | null>(null);
  useEffect(() => setUser(getTelegramUser()), []);

  const name = user ? [user.first_name, user.last_name].filter(Boolean).join(" ") : "CEYO";
  const handle = user?.username ? `@${user.username}` : "Welcome back";

  return (
    <header className="mb-5 flex items-center justify-between gap-3 pb-1" data-enter>
      <div className="flex min-w-0 items-center gap-2.5">
        {user?.photo_url ? (
          <img
            src={user.photo_url}
            alt={name}
            className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-primary/30"
          />
        ) : (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 font-display text-sm font-bold text-primary ring-1 ring-primary/35">
            {name.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-bold leading-tight">{name}</p>
          <p className="truncate text-[11px] text-muted-foreground">{handle}</p>
        </div>
      </div>

    </header>
  );
}
