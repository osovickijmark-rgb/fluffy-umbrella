"use server";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { profiles, media } from "@/db/schema";
async function key() {
  const jar = await cookies();
  let id = jar.get("twinfy_session")?.value;
  if (!id || !/^[a-f0-9-]{36}$/.test(id)) {
    id = crypto.randomUUID();
    jar.set("twinfy_session", id, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 2592000,
      path: "/",
    });
  }
  return id;
}
export async function load() {
  const id = await key();
  const [row] = await db.select().from(profiles).where(eq(profiles.id, id));
  return { name: "", data: row?.data ?? { role: "Creator" } };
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
  await db.delete(media).where(eq(media.owner, await key()));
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
    nickname?: string;
    clubs?: Record<number, number>;
    unlocked?: string[];
  };
  return { owner, account, creator: account.role === "Creator" };
}
export async function timeline(): Promise<Entry[]> {
  const { owner, creator, account } = await current();
  const rows = await db
    .select()
    .from(media)
    .where(eq(media.owner, owner))
    .orderBy(desc(media.created));
  return rows.flatMap(({ data }) => {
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
        mine: creator,
        name: account.nickname || "Mia Chen",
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
  const { owner, creator } = await current();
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
    name: "Mia Chen",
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
  await db.delete(media).where(and(eq(media.owner, owner), eq(media.id, id)));
  return true;
}
export async function interact(id: string, action: string, text: string) {
  const { owner, account } = await current();
  const where = and(eq(media.id, id), eq(media.owner, owner));
  const [row] = await db.select().from(media).where(where);
  if (!row) return false;
  const p = row.data as Entry;
  if (action === "comment")
    p.comments.push({
      name:
        account.role === "Creator" ? account.nickname || "Mia Chen" : "Фанат",
      text: text.slice(0, 900),
    });
  else {
    p.liked = action === "like";
    p.likes = Number(p.liked);
  }
  await db.update(media).set({ data: p }).where(where);
  return true;
}
