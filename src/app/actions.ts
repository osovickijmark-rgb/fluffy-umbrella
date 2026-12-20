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

export async function library(): Promise<{ id: string; kind: string }[]> {
  return [];
}
async function offline(..._args: unknown[]): Promise<never> {
  throw Error("Доступно на сервере Twinfy");
}
export { offline as putAsset, offline as eraseAsset };
export async function previewVoice(_sample: FormData) {
  return { audio: "", error: "Синтез доступен на сервере Twinfy" };
}
export async function testTwin(_text: string, _history: string[]) {
  return {
    demo: true,
    answer: "Привет! Рада, что ты здесь. Как проходит день?",
    stop: false,
  };
}
export { timeline, publish, removeEntry, interact } from "./session";
