import { load, save, logout } from "./session";
export { load, save, logout };
export async function demo(role: string, provider: string) {
  await save({ role, provider });
  return load();
}
export async function auth(
  ..._args: string[]
): Promise<{ error: string } | Awaited<ReturnType<typeof load>>> {
  return { error: "В превью доступен демо-вход" };
}
export async function verification() {
  return { status: "approved", link: "" };
}
export type Entry = {
  price: number;
  locked?: boolean;
  id: string;
  name: string;
  owner: string;
  created: string;
  body: string;
  media: string;
  cover: string;
  chat: string;
  bio: string;
  audience: string;
  liked: boolean;
  mine: boolean;
  video: boolean;
  expires: number;
  likes: number;
  comments: { name: string; text: string }[];
};

export { timeline, publish, removeEntry } from "./session";
