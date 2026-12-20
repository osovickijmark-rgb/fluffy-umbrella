"use client";
import {
  useEffect,
  useState,
  useRef,
  createContext,
  useContext,
  type ReactNode,
} from "react";
import {
  Heart,
  MessageCircle,
  Repeat2,
  ArrowLeft,
  Send,
  X,
  ArrowUp,
  Check,
} from "lucide-react";
import { activity, reactTo, discussion } from "./session";
type Stats = Awaited<ReturnType<typeof activity>>;
type Msg = Awaited<ReturnType<typeof discussion>>[number];
const State = createContext<{
  data: Stats;
  set: (v: Stats) => void;
  refresh: () => void;
}>({ data: [], set: () => {}, refresh: () => {} });
export function Social({ children }: { children: ReactNode }) {
  const [data, set] = useState<Stats>([]);
  function refresh() {
    activity()
      .then(set)
      .catch(() => {});
  }
  useEffect(() => {
    let timer:ReturnType<typeof setInterval>|undefined;
    const start=()=>{
      clearInterval(timer);
      refresh();
      timer=setInterval(()=>{if(!document.hidden)refresh()},30000);
    };
    window.addEventListener('twinfy-ready',start);
    return ()=>{clearInterval(timer);window.removeEventListener('twinfy-ready',start)};
  }, []);
  return (
    <State.Provider value={{ data, set, refresh }}>{children}</State.Provider>
  );
}
export function RemoveRepost({id}:{id:string}){
 const {set}=useContext(State);const [error,fail]=useState(false);
 return <button className="line" onClick={async()=>{try{set(await reactTo(id,'repost',false))}catch{fail(true)}}}><Repeat2/>{error?'Повторить удаление':'Убрать репост'}</button>
}
export function useReposts() {
  return useContext(State)
    .data.filter((r) => r.kind === "repost" && r.mine)
    .map((r) => r.post);
}
export function Reactions({
  id,
  name,
  body,
  src,
  video,
  base = 0,
  onLike,
  onComment,
  children,
}: {
  id: string;
  name: string;
  body: string;
  src?: string;
  video?: boolean;
  base?: number;
  onLike?: (liked: boolean) => void;
  onComment?: (v: string) => void;
  children?: ReactNode;
}) {
  const { data, set, refresh } = useContext(State);
  const stat = (kind: string) =>
    data.find((r) => r.post === id && r.kind === kind);
  const liked = !!stat("like")?.mine,
    reposted = !!stat("repost")?.mine;
  const [busy, B] = useState(false),
    [error, E] = useState(""),
    [rows, R] = useState<Msg[]>([]),
    [reply, P] = useState<Msg | null>(null),
    [text, T] = useState(""),
    [opened, O] = useState(false),
    [copied, C] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!opened) return;
    const el = dialog.current!;
    el.showModal();
    let live = true;
    const fetchRows = () =>
      discussion(id)
        .then((r) => {
          if (live) R(r);
        })
        .catch(() => E("Не удалось загрузить обсуждение"));
    fetchRows();
    const timer = setInterval(fetchRows, 12000);
    return () => {
      live = false;
      clearInterval(timer);
      el.close();
      refresh();
    };
  }, [opened, id]);
  async function change(kind: "like" | "repost", active: boolean) {
    B(true);
    E("");
    try {
      set(await reactTo(id, kind, active));
      if (kind === "like") onLike?.(active);
    } catch {
      E("Не удалось сохранить. Попробуйте ещё раз.");
    } finally {
      B(false);
    }
  }
  const buttons = (
    <>
      <button
        type="button"
        aria-label="Лайк"
        disabled={busy}
        aria-pressed={liked}
        onClick={() => change("like", !liked)}
      >
        <Heart fill={liked ? "currentColor" : "none"} />
        {(base + (stat("like")?.total || 0)).toLocaleString("ru")}
      </button>
      <button
        type="button"
        aria-label="Комментарии"
        onClick={() => (opened ? input.current?.focus() : O(true))}
      >
        <MessageCircle />
        {opened ? rows.length : stat("comment")?.total || 0}
      </button>
      <button
        type="button"
        aria-label="Репост"
        title="Мои репосты в ленте"
        disabled={busy}
        aria-pressed={reposted}
        onClick={() => change("repost", !reposted)}
      >
        <Repeat2 />
        {stat("repost")?.total || 0}
      </button>
      <button
        type="button"
        aria-label="Поделиться постом"
        onClick={async () => {
          const url = location.origin + "/#post-" + id;
          try {
            if (navigator.share) await navigator.share({ url });
            else {
              await navigator.clipboard.writeText(url);
              C(true);
              setTimeout(() => C(false), 1800);
            }
          } catch (e) {
            if ((e as Error).name !== "AbortError")
              prompt("Ссылка на публикацию", url);
          }
        }}
      >
        {copied ? <Check /> : <Send />}
      </button>
    </>
  );
  const byId = new Map(rows.map((r) => [r.id, r]));
  const roots = new Map<string, string>();
  const groups = new Map<string, Msg[]>();
  for (const r of rows) {
    const root = (r.parent && roots.get(r.parent)) || r.id;
    roots.set(r.id, root);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root)!.push(r);
  }
  return (
    <>
      <div className="postTools">
        {buttons}
        {children}
      </div>
      {error && !opened && <small>{error}</small>}
      {opened && (
        <dialog
          ref={dialog}
          className="discussion"
          onCancel={() => O(false)}
          aria-label="Комментарии"
        >
          <div className="thread">
            <div className="threadTitle">
              <button aria-label="Назад" onClick={() => O(false)}>
                <ArrowLeft />
              </button>
              Комментарии
            </div>
            <div className="threadBody">
              <b>{name}</b>
              <p>{body}</p>
              {src &&
                (video ? (
                  <video controls src={src} />
                ) : (
                  <img src={src} alt="Публикация" />
                ))}
              <div className="postTools">{buttons}</div>
              <h3>Комментарии · {rows.length}</h3>
              {!rows.length && <p>Пока нет комментариев. Напишите первым!</p>}
              {[...groups.values()].map((group) =>
                group.map((r) => (
                  <div
                    id={"msg" + r.id}
                    key={r.id}
                    className={"msg " + (r.parent ? "nested" : "")}
                  >
                    <i>{r.name.slice(0, 1)}</i>
                    <div>
                      <b>{r.name}</b>{" "}
                      <small>
                        {r.mine ? "Вы · " : ""}
                        {new Date(r.created).toLocaleString("ru", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </small>
                      <p>
                        {r.parent && (
                          <strong>@{byId.get(r.parent)?.name} </strong>
                        )}
                        {r.body}
                      </p>
                      <button
                        onClick={() => {
                          P(r);
                          input.current?.focus();
                        }}
                      >
                        Ответить
                      </button>
                    </div>
                  </div>
                )),
              )}
            </div>
            <div className="threadFoot">
              {error && <p role="alert">{error}</p>}
              {reply && (
                <button onClick={() => P(null)}>
                  Ответ для {reply.name}
                  <X size={16} />
                </button>
              )}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!text.trim() || busy) return;
                  B(true);
                  E("");
                  try {
                    const next = await discussion(id, text, reply?.id);
                    R(next);
                    onComment?.(text);
                    T("");
                    P(null);
                    refresh();
                    requestAnimationFrame(() =>
                      document
                        .getElementById("msg" + next.at(-1)?.id)
                        ?.scrollIntoView({ block: "center" }),
                    );
                  } catch {
                    E("Не удалось отправить комментарий");
                  } finally {
                    B(false);
                  }
                }}
              >
                <input
                  ref={input}
                  disabled={busy}
                  maxLength={900}
                  placeholder={reply ? "Напишите ответ…" : "Ваш комментарий…"}
                  value={text}
                  onChange={(e) => T(e.target.value)}
                />
                <button aria-label="Отправить" disabled={busy || !text.trim()}>
                  <ArrowUp />
                </button>
              </form>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
