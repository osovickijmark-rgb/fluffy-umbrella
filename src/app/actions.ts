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
type Entry = {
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
async function store(change?: (rows: Entry[]) => Entry[]): Promise<Entry[]> {
  return new Promise((ok, fail) => {
    const r = indexedDB.open("twinfy-media", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("posts");
    r.onerror = () => fail(r.error);
    r.onsuccess = () => {
      const db = r.result,
        tx = db.transaction("posts", "readwrite"),
        obj = tx.objectStore("posts"),
        get = obj.get("mine");
      let rows: Entry[] = [];
      get.onsuccess = () => {
        const prev: Entry[] = get.result || [];
        rows = prev.filter((p) => !p.expires || p.expires > Date.now());
        if (change) rows = change(rows);
        if (change || prev.length !== rows.length) obj.put(rows, "mine");
      };
      tx.oncomplete = () => {
        db.close();
        ok(rows);
      };
      tx.onabort = () => {
        db.close();
        fail(tx.error);
      };
    };
  });
}
export async function timeline() {
  return store();
}
export async function publish(
  body: string,
  media: string,
  hours: number,
  vip: boolean,
) {
  if (!media && (hours || !body.trim())) return false;
  await store((rows) => [
    {
      id: crypto.randomUUID(),
      name: "Вы",
      owner: "mine",
      created: new Date().toISOString(),
      body,
      media,
      cover: "",
      chat: "",
      bio: "Демо · только на этом устройстве",
      audience: vip ? "vip" : "all",
      liked: false,
      mine: true,
      video: media.startsWith("data:video"),
      expires: hours ? Date.now() + hours * 3600000 : 0,
      likes: 0,
      comments: [],
    },
    ...rows,
  ]);
  return true;
}
export async function removeEntry(id: string) {
  await store((rows) => rows.filter((p) => p.id !== id));
  return true;
}
export async function interact(id: string, action: string, text: string) {
  await store((rows) =>
    rows.map((p) =>
      p.id !== id
        ? p
        : action === "comment"
          ? { ...p, comments: [...p.comments, { name: "Вы", text }] }
          : {
              ...p,
              likes: Number(action === "like"),
              liked: action === "like",
            },
    ),
  );
  return true;
}
