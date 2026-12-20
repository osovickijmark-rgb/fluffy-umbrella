"use server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { eq, inArray, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { social, profiles, media } from "@/db/schema";
const cookieName = "twinfy_session";
const token = process.env.TELEGRAM_BOT_TOKEN;
const options = { httpOnly: true, sameSite: "lax" as const, path: "/" };
function signature(payload: string) {
  return createHmac("sha256", token!)
    .update("twinfy-session:" + payload)
    .digest("hex");
}
async function key() {
  const jar = await cookies();
  const raw = jar.get(cookieName)?.value || "";
  if (token) {
    const [id, expiry, mac] = raw.split(".");
    if (
      !id ||
      !/^([a-f0-9-]{36})$/.test(id) ||
      !(+expiry > Date.now()) ||
      signature(`${id}.${expiry}`) !== mac
    )
      throw Error("Откройте приложение через Telegram");
    return id;
  }
  if (/^[a-f0-9-]{36}$/.test(raw)) return raw;
  const id = crypto.randomUUID();
  jar.set(cookieName, id, { ...options, maxAge: 2592000 });
  return id;
}
export async function auth(
  provider: string,
  raw: string,
): Promise<{ error: string } | Awaited<ReturnType<typeof load>>> {
  if (!token)
    return { error: "Для входа настройте TELEGRAM_BOT_TOKEN на сервере." };
  const params = new URLSearchParams(raw);
  const hash = params.get("hash") || "";
  params.delete("hash");
  const data = [...params]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");
  const secret = createHmac("sha256", "WebAppData").update(token).digest();
  const expected = createHmac("sha256", secret).update(data).digest();
  const age = Date.now() / 1000 - Number(params.get("auth_date"));
  if (
    provider !== "Telegram" ||
    !(age >= -30 && age <= 3600) ||
    !/^[a-f0-9]{64}$/.test(hash) ||
    !timingSafeEqual(Buffer.from(hash, "hex"), expected)
  )
    return {
      error:
        "Данные входа недействительны. Откройте приложение заново из Telegram.",
    };
  const user = JSON.parse(params.get("user") || "null");
  if (!Number.isSafeInteger(user?.id))
    return { error: "Не удалось определить пользователя Telegram." };
  const hex = createHmac("sha256", token.split(":")[0])
    .update(`twinfy:${user.id}`)
    .digest("hex");
  const id = [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20, 32),
  ].join("-");
  const payload = `${id}.${Date.now() + 86400000}`;
  (await cookies()).set(cookieName, `${payload}.${signature(payload)}`, {
    ...options,
    secure: true,
    maxAge: 86400,
  });
  const result = await load();
  const name = String(user.first_name || "").slice(0, 40);
  return {
    ...result,
    data: {
      ...(name ? { fanName: name, nickname: name } : {}),
      ...(user.username ? { handle: user.username } : {}),
      ...result.data,
    },
  };
}
export async function load() {
  const id = await key();
  const [row] = await db.select().from(profiles).where(eq(profiles.id, id));
  return { name: "", data: row?.data ?? {} };
}
export async function save(data: object) {
  const id = await key();
  if (JSON.stringify(data).length > 840000) throw Error("Лимит профиля");
  await db
    .insert(profiles)
    .values({ id, data })
    .onConflictDoUpdate({
      target: profiles.id,
      set: { data, updated: new Date() },
    });
}
export async function logout() {
  if (token) {
    (await cookies()).delete(cookieName);
    return { name: "", data: {} };
  }
  await db.delete(social).where(eq(social.actor, await key()));
  const owner = await key();
  await db.delete(social).where(
    inArray(
      social.post,
      db
        .select({ id: sql<string>`${media.id}::text` })
        .from(media)
        .where(eq(media.owner, owner)),
    ),
  );
  await db.delete(media).where(eq(media.owner, owner));
  await db.delete(profiles).where(eq(profiles.id, await key()));
  (await cookies()).delete("twinfy_session");
  return { name: "", data: {} };
}
import { and, desc } from "drizzle-orm";
import type { Entry } from "./actions";
async function current() {
  const owner = await key();
  const { data } = await load();
  const account = data as {
    role?: string;
    fanName?: string;
    nickname?: string;
    clubs?: Record<number, number>;
    unlocked?: string[];
  };
  return { owner, account, creator: account.role === "Creator" };
}
export async function timeline(personal = false): Promise<Entry[]> {
  const { owner, creator, account } = await current();
  const rows = await db
    .select()
    .from(media)
    .where(
      personal
        ? eq(media.owner, owner)
        : or(
            eq(media.owner, owner),
            sql`${media.data}->>'audience' = 'all' AND ${media.data}->>'expires' = '0'`,
          ),
    )
    .orderBy(desc(media.created))
    .limit(60);
  return rows.flatMap(({ data, owner: author }) => {
    const p = data as Entry;
    if (p.expires && p.expires <= Date.now()) return [];
    const locked =
      !creator &&
      (p.audience === "vip"
        ? !(Number(account.clubs?.[0]) > Date.now())
        : !!p.price && !account.unlocked?.includes(p.id));
    return [
      {
        ...p,
        locked,
        mine: creator && owner === author,
        owner: owner === author ? "mine" : "community",
        name: owner === author ? account.nickname || "Mia Chen" : p.name,
        media: locked ? "" : p.media,
        body: locked ? "" : p.body,
      },
    ];
  });
}
export async function publish(
  body: string,
  src: string,
  hours: number,
  vip: boolean,
  price: number,
) {
  const { owner, creator, account } = await current();
  if (
    !creator ||
    (!src && (hours || !body.trim())) ||
    body.length > 900 ||
    !Number.isFinite(price) ||
    price < 0 ||
    price > 10000 ||
    (src &&
      !/^data:(image\/(jpeg|webp|png)|video\/(mp4|webm));base64,/.test(src))
  )
    return false;
  const id = crypto.randomUUID();
  const data: Entry = {
    id,
    created: new Date().toISOString(),
    name: account.nickname || "Mia Chen",
    owner: "mine",
    cover: "",
    chat: "",
    bio: "",
    body,
    media: src,
    price,
    audience: vip ? "vip" : price ? "paid" : "all",
    mine: true,
    video: src.startsWith("data:video"),
    expires: hours ? Date.now() + 86400000 : 0,
    likes: 0,
    liked: false,
    comments: [],
  };
  await db.insert(media).values({ owner, id, data });
  return true;
}
export async function removeEntry(id: string) {
  const { owner, creator } = await current();
  if (!creator) return false;
  await db.transaction(async (tx) => {
    const deleted = await tx
      .delete(media)
      .where(and(eq(media.owner, owner), eq(media.id, id)))
      .returning({ id: media.id });
    if (deleted.length) await tx.delete(social).where(eq(social.post, id));
  });
  return true;
}
const sampleId = /^sample-(?:[0-9]|1[01])-[0-5]$/;
async function access(post: string) {
  const user = await current();
  if (!user.account.role) throw Error("Войдите в профиль");
  if (!sampleId.test(post)) {
    if (!/^[0-9a-f-]{36}$/.test(post)) throw Error("Нет поста");
    const [r] = await db
      .select({
        author: media.owner,
        audience: sql<string>`${media.data}->>'audience'`,
      })
      .from(media)
      .where(eq(media.id, post));
    if (!r || (r.author !== user.owner && r.audience !== "all"))
      throw Error("Нет доступа");
  }
  return user;
}
export async function activity() {
  const actor = await key();
  return db
    .select({
      post: social.post,
      kind: social.kind,
      total: sql<number>`count(*)::int`,
      mine: sql<boolean>`bool_or(${social.actor}=${actor})`,
    })
    .from(social)
    .groupBy(social.post, social.kind);
}
export async function reactTo(
  post: string,
  kind: "like" | "repost",
  active: boolean,
) {
  const { owner: actor } = await access(post);
  if (!["like", "repost"].includes(kind)) throw Error();
  const id = [actor, post, kind].join(":");
  if (active)
    await db
      .insert(social)
      .values({ id, actor, kind, post, name: "", body: "" })
      .onConflictDoNothing();
  else await db.delete(social).where(eq(social.id, id));
  return activity();
}
export async function discussion(
  post: string,
  body = "",
  parent: string | null = null,
) {
  const { owner: actor, account, creator } = await access(post);
  const where = and(eq(social.post, post), eq(social.kind, "comment"));
  if (body.trim()) {
    if (
      parent &&
      !(
        await db
          .select({ id: social.id })
          .from(social)
          .where(and(where, eq(social.id, parent)))
      ).length
    )
      throw Error();
    const name = String(
      creator
        ? account.nickname || "Mia Chen"
        : account.fanName || "Александра",
    ).slice(0, 50);
    await db.insert(social).values({
      id: crypto.randomUUID(),
      actor,
      post,
      kind: "comment",
      name,
      parent: parent || null,
      body: body.trim().slice(0, 900),
    });
  }
  return db
    .select({
      id: social.id,
      name: social.name,
      body: social.body,
      parent: social.parent,
      created: social.created,
      mine: sql<boolean>`${social.actor}=${actor}`,
    })
    .from(social)
    .where(where)
    .orderBy(social.created);
}
