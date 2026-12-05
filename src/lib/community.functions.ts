import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const readContestRankings = createServerFn({ method: "GET" }).handler(async () => {
  const { readRankings } = await import("./community.server");
  return readRankings();
});

export const readMyChannel = createServerFn({ method: "POST" })
  .inputValidator(z.object({ initData: z.string().min(1).max(16384) }))
  .handler(async ({ data }) => {
    const { telegramIdentity } = await import("./lumi-identity.server");
    const user = await telegramIdentity(data.initData);
    const { readOwnChannel } = await import("./community.server");
    return readOwnChannel(user.id);
  });

export const addMyChannel = createServerFn({ method: "POST" })
  .inputValidator(z.object({ initData: z.string().min(1).max(16384), username: z.string().regex(/^[A-Za-z][A-Za-z0-9_]{4,31}$/) }))
  .handler(async ({ data }) => {
    const { telegramIdentity } = await import("./lumi-identity.server");
    const user = await telegramIdentity(data.initData);
    const { registerChannel } = await import("./community.server");
    return registerChannel(user.id, data.username);
  });
