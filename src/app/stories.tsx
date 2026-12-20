"use client";
import { useState, useEffect, useRef } from "react";
import {
  Heart,
  Forward,
  MessageCircleMore,
  Check,
  ShieldCheck,
  Plus,
  X,
  Trash2,
  ImagePlus,
  Pause,
  Play,
  Crown,
  MessageCircle,
} from "lucide-react";
import {
  interact,
  verification,
  timeline,
  publish,
  removeEntry,
} from "./actions";
type Entry = Awaited<ReturnType<typeof timeline>>[number];
type Slide = {
  id: string;
  owner: string;
  name: string;
  media: string;
  video?: boolean;
  body: string;
  mine?: boolean;
  expires?: number;
  audience?: string;
  chat?: string;
};
export function FeedHead({
  models,
  unlock,
  face,
  create,
  profile,
  following,
  authors,
  follow,
}: {
  unlock: (r: Entry) => void;
  face: string;
  authors: string[];
  follow: (a: string, el: HTMLElement) => void;
  models: {
    id: number;
    name: string;
    pic: string;
    photos: string[];
    body: string;
  }[];
  create?: () => void;
  profile: (n: number) => void;
  following: boolean;
}) {
  const [rows, set] = useState<Entry[]>([]),
    [view, V] = useState<Slide[]>([]),
    [seen, S] = useState<string[]>([]);
  useEffect(() => {
    let active = true;
    const refresh = () =>
      timeline()
        .then((data) => {
          if (active) set(data);
        })
        .catch(() => {});
    refresh();
    const timer = setInterval(refresh, 60000);
    try {
      S(JSON.parse(localStorage.getItem("watched") || "[]"));
    } catch {}
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = strip.current;
    if (!row) return;
    function scrollRow(e: WheelEvent) {
      if (!row || e.ctrlKey || e.shiftKey || e.deltaX || !e.deltaY) return;
      const max = row.scrollWidth - row.clientWidth;
      if (
        max <= 0 ||
        (e.deltaY < 0 ? row.scrollLeft <= 0 : row.scrollLeft >= max - 1)
      )
        return;
      e.preventDefault();
      row.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 16 : 1);
    }
    row.addEventListener("wheel", scrollRow, { passive: false });
    return () => row.removeEventListener("wheel", scrollRow);
  }, []);
  const stories = rows.filter(
    (r) =>
      r.expires > Date.now() &&
      (!following ||
        r.mine ||
        models.some((m) => m.id === 0) ||
        authors.includes(r.owner)),
  );
  const groups = [...new Set(stories.map((r) => r.owner))].map(
    (key) => stories.filter((r) => r.owner === key).reverse() as Slide[],
  );
  const items = [
    ...groups.map((g) => ({
      name: g[0].mine ? "Мои сторис" : g[0].name,
      pic: face,
      video: false,
      slides: g,
      id: -1,
    })),
    ...models
      .filter((m) => m.id !== 0 || (!create && !groups.length))
      .map((m) => ({
        ...m,
        video: false,
        slides: [0, 1, 2, 3, 4, 7, 6].includes(m.id)
          ? m.photos.map(
              (media, k) =>
                ({
                  id: `demo${m.id}-${k}`,
                  owner: String(m.id),
                  name: m.name,
                  media,
                  body: m.body,
                }) as Slide,
            )
          : [],
      })),
  ];
  async function del(id: string) {
    await removeEntry(id);
    V([]);
    set((r) => r.filter((x) => x.id !== id));
  }
  return (
    <>
      <div className="stories" role="group" aria-label="Истории" ref={strip}>
        {create && (
          <button onClick={create}>
            <div className="storyRing plain addStory">
              <img className="avatar" src={face} alt="" />
              <Plus />
            </div>
            <span>Добавить</span>
          </button>
        )}
        {items.map((m, k) => (
          <button
            key={m.slides[0]?.owner ?? `profile-${m.id}`}
            onClick={() => {
              if (!m.slides.length) return profile(m.id);
              const start = Math.max(
                0,
                m.slides.findIndex((s) => !seen.includes(s.id)),
              );
              V(
                items
                  .slice(k)
                  .flatMap((x) => x.slides)
                  .slice(start),
              );
            }}
          >
            <div
              className={
                "storyRing " +
                (!m.slides.length
                  ? "plain"
                  : m.slides.every((s) => seen.includes(s.id))
                    ? "watched"
                    : "")
              }
            >
              {m.video ? (
                <video muted className="avatar" src={m.pic + "#t=0.1"} />
              ) : (
                <img className="avatar" src={m.pic} alt="" />
              )}
              {[0, 4, 2].includes(m.id) && <i aria-hidden="true" />}
              {m.slides.some((s) => s.audience === "vip") && <Crown />}
            </div>
            <span>{m.id === -1 && create ? "Мои сторис" : m.name.split(" ")[0]}</span>
          </button>
        ))}
      </div>
      {view.length > 0 && (
        <Viewer
          slides={view}
          close={() => V([])}
          del={del}
          watched={(id) =>
            S((old) => {
              const next = [...new Set([...old, id])].slice(-200);
              try {
                localStorage.setItem("watched", JSON.stringify(next));
              } catch {}
              return next;
            })
          }
        />
      )}
      {rows
        .filter(
          (r) =>
            !r.expires &&
            (!following ||
              r.mine ||
              models.some((m) => m.id === 0) ||
              authors.includes(r.owner)),
        )
        .map((r) =>
          r.locked ? (
            <button key={r.id} className="gatePost" onClick={() => unlock(r)}>
              <Crown />
              {r.name} ·{" "}
              {r.price ? `Открыть за ${r.price} USDC` : "Только по подписке"}
            </button>
          ) : (
            <LivePost
              key={r.id}
              r={r}
              followed={authors.includes(r.owner)}
              follow={(el) => follow(r.owner, el)}
              del={() => del(r.id)}
              refresh={() => timeline().then(set)}
            />
          ),
        )}
    </>
  );
}
export function Viewer({
  slides,
  close,
  watched,
  del,
}: {
  slides: Slide[];
  close: () => void;
  watched: (id: string) => void;
  del: (id: string) => void;
}) {
  const [index, I] = useState(0),
    [paused, P] = useState(false),
    [progress, F] = useState(0);
  const s = slides[index],
    video = useRef<HTMLVideoElement>(null),
    press = useRef([0, 0]);
  function step(n: number) {
    if (index + n >= slides.length || index + n < 0) return close();
    P(false);
    F(0);
    I(index + n);
  }
  useEffect(() => {
    watched(s.id);
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      document.body.style.overflow = "";
    };
  }, [index]);
  useEffect(() => {
    if (paused) {
      video.current?.pause();
      return;
    }
    video.current?.play().catch(() => P(true));
    const t = setInterval(() => {
      const v = video.current;
      F((f) => (v ? v.currentTime / v.duration || 0 : f + 0.01));
    }, 60);
    return () => clearInterval(t);
  }, [index, paused]);
  useEffect(() => {
    if (progress >= 1 && !s.video) step(1);
  }, [progress]);
  return (
    <div className="cinema" onClick={close}>
      <div onClick={(e) => e.stopPropagation()}>
        <div
          className="film"
          onPointerDown={(e) => {
            press.current = [Date.now(), e.clientX];
            P(true);
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerUp={(e) => {
            P(false);
            const dx = e.clientX - press.current[1];
            if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
            else if (Date.now() - press.current[0] < 320)
              step(
                e.nativeEvent.offsetX < e.currentTarget.clientWidth * 0.35
                  ? -1
                  : 1,
              );
          }}
        >
          {s.video ? (
            <video
              playsInline
              key={s.id}
              ref={video}
              src={s.media}
              onEnded={() => step(1)}
            />
          ) : (
            <img src={s.media} alt={s.name} />
          )}
        </div>
        <div className="tracks">
          {slides.map(
            (a, k) =>
              a.owner === s.owner && (
                <span key={k}>
                  <b
                    style={{
                      width:
                        (k < index ? 100 : k === index ? progress * 100 : 0) +
                        "%",
                    }}
                  />
                </span>
              ),
          )}
        </div>
        <div className="row filmTop">
          <b>{s.name}</b>
          {s.audience === "vip" && <Crown />}
          <button className="right" onClick={() => P(!paused)}>
            {paused ? <Play /> : <Pause />}
          </button>
          {s.mine && (
            <button onClick={() => del(s.id)}>
              <Trash2 />
            </button>
          )}
          <button onClick={close}>
            <X />
          </button>
        </div>
        <div className="filmBottom">
          {s.body}
          {s.chat && <a href={s.chat}>Чат с двойником →</a>}
        </div>
      </div>
    </div>
  );
}
export function readFile(file: File) {
  return new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}
export function Composer({
  done,
  story,
}: {
  done: () => void;
  story: boolean;
}) {
  const [state, set] = useState({ status: "wait", link: "" }),
    hours = story ? 24 : 0,
    [access, A] = useState(0),
    [price, priceSet] = useState("5"),
    [media, M] = useState(""),
    [body, B] = useState(""),
    [busy, L] = useState(false),
    [err, E] = useState("");
  const refresh = () =>
    verification()
      .then(set)
      .catch(() => set({ status: "demo", link: "" }));
  useEffect(() => {
    refresh();
  }, []);
  const info: Record<string, string> = {
    wait: "Проверяем статус…",
    demo: "В демо публикации недоступны. Выйдите из профиля, откройте приложение через бота и войдите через Telegram как креатор.",
    offline: "Администратор ещё не настроил бота проверки.",
    pending: "Кружок получен. Решение модератора придёт в Telegram.",
    rejected: "Проверка не пройдена. Запросите новую фразу в боте.",
  };
  if (state.status !== "approved")
    return (
      <section className="gate">
        <ShieldCheck size={48} />
        <h2>Подтвердите личность</h2>
        <p>
          {info[state.status] ||
            "Перед первой публикацией запишите видеокружок с одноразовой фразой в Telegram. Его проверит модератор."}
        </p>
        {state.link && (
          <a className="primary" href={state.link}>
            Перейти в бот
          </a>
        )}
        <button className="secondary" onClick={refresh}>
          Обновить статус
        </button>
      </section>
    );
  return (
    <section className="studio">
      <small>
        {story
          ? "Фото или видео исчезнет через 24 часа"
          : "Демо · пост появится в профиле и ленте этой сессии"}
      </small>
      {media &&
        (media.startsWith("data:video") ? (
          <video src={media} controls playsInline />
        ) : (
          <img className="upload" src={media} alt="Превью" />
        ))}
      <label className="secondary">
        <ImagePlus />
        {media ? "Заменить" : "Фото или видео · до 12 МБ"}
        <input
          type="file"
          hidden
          accept="image/jpeg,image/webp,image/png,video/mp4,video/webm"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            if (f.size > 12 * 1024 * 1024) return E("Файл больше 12 МБ");
            E("");
            M(await readFile(f));
          }}
        />
      </label>
      <textarea
        placeholder="Добавьте подпись"
        maxLength={900}
        value={body}
        onChange={(e) => B(e.target.value)}
      />
      {!story && (
        <>
          <h3>Доступ к публикации</h3>
          <div className="accessPick">
            {["Бесплатно", "По подписке", "Pay for see"].map((t, k) => (
              <button key={t} aria-pressed={access === k} onClick={() => A(k)}>
                {t}
              </button>
            ))}
          </div>
          {access === 2 ? (
            <label>
              Цена открытия, USDC
              <input
                type="number"
                min="0.01"
                max="10000"
                step="0.01"
                value={price}
                onChange={(e) => priceSet(e.target.value)}
              />
            </label>
          ) : (
            <small>
              {access ? "Только для участников клуба" : "Видно всем фанатам"}
            </small>
          )}
        </>
      )}
      <button
        className="primary"
        disabled={busy}
        onClick={async () => {
          L(true);
          try {
            if (
              access === 2 &&
              (!(+price >= 0.01 && +price <= 10000) ||
                +price !== Number((+price).toFixed(2)))
            )
              return E("Введите цену от 0,01 до 10 000 USDC");
            if (
              await publish(
                body,
                media,
                hours,
                access === 1,
                access === 2 ? +price : 0,
              )
            )
              done();
            else
              E(
                "Проверьте формат файла и добавьте контент. Для сторис нужно фото или видео.",
              );
          } catch {
            E("Ошибка публикации. Повторите позже.");
          } finally {
            L(false);
          }
        }}
      >
        <Check />
        Опубликовать
      </button>
      {err}
    </section>
  );
}
export function LivePost({
  r,
  follow,
  followed,
  del,
  refresh,
}: {
  r: Entry;
  follow: (el: HTMLElement) => void;
  followed: boolean;
  del: () => void;
  refresh: () => Promise<void>;
}) {
  const [open, O] = useState(false),
    [text, T] = useState(""),
    [info, E] = useState(""),
    [loading, L] = useState(false);
  useEffect(() => {
    if (location.hash === "#post-" + r.id)
      document.getElementById("post-" + r.id)?.scrollIntoView();
  }, [r.id]);
  async function act(comment = false) {
    L(true);
    try {
      await interact(
        r.id,
        comment ? "comment" : r.liked ? "unlike" : "like",
        text,
      );
      if (comment) T("");
      await refresh();
    } catch {
      E("Не удалось сохранить. Попробуйте ещё раз.");
    } finally {
      L(false);
    }
  }
  return (
    <article id={"post-" + r.id}>
      <div className="row">
        {r.cover && (
          <img className="avatar" src={"/api/media/" + r.cover} alt="" />
        )}
        <div>
          <strong>
            {r.name}{" "}
            {r.price
              ? `· ${r.price} USDC`
              : r.audience === "vip"
                ? "· Эксклюзив"
                : ""}
          </strong>
          <small>{r.bio || new Date(r.created).toLocaleDateString("ru")}</small>
        </div>
        {r.mine ? (
          <button className="right" aria-label="Удалить" onClick={del}>
            <Trash2 />
          </button>
        ) : (
          <button
            className="right follow"
            onClick={(e) => follow(e.currentTarget)}
          >
            {followed ? (
              <>
                <Check size={15} />
                Вы подписаны
              </>
            ) : (
              <>
                <Plus size={15} />
                Подписаться
              </>
            )}
          </button>
        )}
      </div>
      <p>{r.body}</p>
      {r.video ? (
        <AutoVideo src={r.media} />
      ) : (
        r.media && <img className="upload" src={r.media} alt="Пост" />
      )}
      <div className="row actions">
        <button
          aria-label="Лайк"
          disabled={loading}
          className={r.liked ? "liked" : ""}
          onClick={() => act()}
        >
          <Heart />
          {r.likes}
        </button>
        <button aria-label="Комментарии" onClick={() => O(!open)}>
          <MessageCircleMore />
          {r.comments.length}
        </button>
        <button
          aria-label="Поделиться"
          onClick={async () => {
            const url = location.origin + "/#post-" + r.id;
            try {
              if (navigator.share) await navigator.share({ url });
              else {
                await navigator.clipboard.writeText(url);
                E("Ссылка скопирована");
              }
            } catch {
              E(url);
            }
          }}
        >
          <Forward />
        </button>
        {r.chat && (
          <a className="right gift" href={r.chat}>
            <MessageCircle />
            Чат с ИИ
          </a>
        )}
      </div>
      {info && <small>{info}</small>}
      {open && (
        <div className="trial">
          {r.comments.map((c, k) => (
            <p key={k}>
              <b>{c.name}</b> {c.text}
            </p>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              act(true);
            }}
          >
            <input
              value={text}
              maxLength={400}
              onChange={(e) => T(e.target.value)}
              placeholder="Комментарий"
            />
            <button disabled={!text.trim() || loading}>Отправить</button>
          </form>
        </div>
      )}
    </article>
  );
}
function AutoVideo({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current!;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.55) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: [0.55] },
    );
    observer.observe(v);
    return () => observer.disconnect();
  }, []);
  return <video ref={ref} src={src} controls muted playsInline loop />;
}
