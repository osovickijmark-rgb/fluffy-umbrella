"use server";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { profiles } from "@/db/schema";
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
  return { name: "", data: row?.data ?? { role: "Фанат" } };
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
  await db.delete(profiles).where(eq(profiles.id, await key()));
  (await cookies()).delete("twinfy_session");
  return { name: "", data: {} };
}
