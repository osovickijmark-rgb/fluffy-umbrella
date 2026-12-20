"use client";
import { useState, useEffect, useRef, ReactNode } from "react";
import {
  Search,
  Bookmark,
  LockKeyhole,
  ChevronDown,
  Eye,
  EyeOff,
  Volume2,
  Download,
  Plus,
  MessageCircle,
  UserRound,
  Wallet,
  Bell,
  SlidersHorizontal,
  Heart,
  Send,
  Activity,
  Gift,
  ArrowRight,
  MessageCirclePlus,
  Ellipsis,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  X,
  Mic,
  Camera,
  Crown,
  ArrowUpRight,
  ChartNoAxesCombined,
  Check,
  Copy,
  Trash2,
  Settings2,
  MessageSquare,
  ArrowDownLeft,
  Sparkles,
  LogOut,
} from "lucide-react";
import confetti from "canvas-confetti";
import { Profile, Editor } from "./profile";
import type { Entry } from "./actions";
import Studio from "./studio";
import { FeedHead, Composer } from "./stories";
import { MessageCircleMore, Forward } from "lucide-react";
import { load, save, logout, demo, auth } from "./actions";
import Welcome from "./welcome";
import Discovery, {
  Navigation,
  groups,
  trials,
  days,
  discount,
} from "./discovery";
import { Gem, Trophy } from "lucide-react";
const people = [
  "Mia Chen",
  "Sofia Ray",
  "Yuki Aoki",
  "Eva Rose",
  "Max Cole",
  "Lia More",
  "Kira Moon",
  "Alex West",
  "Lina Kim",
  "Noah Gray",
  "Alice Lee",
  "Maya Sun",
];
const handles = [
  "mia.chen",
  "sofiaray",
  "yukiaoki",
  "eva.rose",
  "maxcole",
  "liamore",
  "kira.moon",
  "alexwest",
  "lina.kim",
  "noahgray",
  "alice.lee",
  "mayasun",
];
const captions = [
  "Ночной Токио — это отдельный вайб",
  "Заберу этот закат с собой",
  "Утро в Сеуле. Какой ваш любимый город?",
  "Немного солнца в ленту",
  "Сегодня танцуем до утра",
  "Кофе и долгие прогулки по Парижу",
  "Новый сет уже скоро",
  "За городом дышится легче",
  "Прогулка по городу",
  "В студии до утра",
  "Свет сегодня идеальный",
  "Мой маленький отпуск",
];
const bios = [
  "Живу в Токио. Люблю ночные прогулки, стритстайл и плёночные камеры.",
  "Путешествую за солнцем и снимаю жизнь у океана.",
  "Мода, дизайн и уютные места Сеула.",
  "Портреты и истории из моей жизни.",
  "Танцую и делюсь любимыми треками.",
  "Показываю Париж глазами стилиста.",
  "DJ и продюсер. Живу музыкой.",
  "О дорогах и путешествиях.",
  "Ищу красоту в городе.",
  "Пишу музыку.",
  "Модель и фотограф.",
  "Путешествую по островам.",
];
const ids = people.map((_, i) => i);
const avatar = (i: number) => `/${i < 8 ? i : i + 1}.jpg`;
const photos = ids.map((j) =>
  j === 0
    ? ["/tokyo.jpg", "/neon.jpg", avatar(j)]
    : j === 1
      ? ["/sunset.jpg", avatar(j)]
      : [avatar(j)],
);
const formats = ["Чат", "Голосовые", "Кастомные фото"];

const trialLimit = 3;
const prompts = [
  [
    "Где снимать в Токио?",
    "Начни с переулков Синдзюку сразу после дождя. В лужах отражаются вывески — попробуй снять их с уровня земли.",
  ],
  [
    "Как снять закат?",
    "Приходи за полчаса до заката и останься после. Люблю момент, когда вода становится розовой, а на берегу уже зажигают огни.",
  ],
  [
    "Куда сходить в Сеуле?",
    "Я бы начала с Сонсу: там маленькие дизайн-студии, кофейни и винтажные магазины в старых цехах.",
  ],
  [
    "Как позировать?",
    "Попробуй не замирать: сделай шаг, повернись к свету и на выдохе посмотри в объектив.",
  ],
  [
    "С чего начать танцевать?",
    "Выбери трек, под который хочется двигаться. Начни с шагов в такт, потом добавь плечи. Что сейчас в твоём плейлисте?",
  ],
  [
    "Что надеть в Париже?",
    "Мой вариант для прогулки — свободный жакет, прямые джинсы и удобные кеды. А цвет добавим с помощью платка.",
  ],
  [
    "Как собрать диджей-сет?",
    "Сначала выбираю три опорных трека: открытие, пик и финал. Потом ищу переходы между ними по ритму.",
  ],
  [
    "Как выбрать маршрут?",
    "Найди одну точку, куда очень хочется попасть. Обратно поезжай другой дорогой и оставь время на случайные остановки.",
  ],
  [
    "Где искать вдохновение?",
    "Попробуй пройти знакомую улицу с одной задачей: найти пять отражений в окнах. Город сразу станет другим.",
  ],
  [
    "Как придумать мелодию?",
    "Я напеваю короткую фразу в диктофон, затем меняю в ней одну ноту. Иногда этого хватает для припева.",
  ],
  [
    "Как найти хороший свет?",
    "Встань боком к большому окну и выключи верхний свет. Белая стена напротив смягчит тени.",
  ],
  [
    "Что взять на остров?",
    "В первую очередь защиту от солнца, бутылку для воды и гермомешок для телефона. А ты любишь пляжи или походы?",
  ],
];
function demoReply(j: number, text: string, n: number) {
  if (text === prompts[j][0]) return prompts[j][1];
  if (/клуб|подписк/i.test(text))
    return "Клуб открывает этот демо-чат без лимита на 30 дней. Это не личная переписка с автором.";
  if (/о себе|кто ты|привет/i.test(text))
    return `Я демо-двойник ${people[j]}. ${bios[j]} А чем увлекаешься ты?`;
  return [
    bios[j] + " А что тебе ближе всего?",
    "Как ты обычно находишь время для своих увлечений?",
    "Что тебе хотелось бы попробовать впервые?",
  ][n % 3];
}
const initial = {
  saved: [] as number[],
  mask: false,
  tone: 0,
  memory: false,
  used: {} as Record<number, number>,
  clubs: {} as Record<number, number>,
  twin: {} as Record<string, string>,
  role: "",
  provider: "",
  likes: [] as number[],
  requests: {} as Record<number, string>,
  nickname: "Mia Chen",
  handle: "mia.chen",
  city: "Токио, Япония",
  bio: "Ночные прогулки по Токио, стритстайл и плёночные камеры.",
  portrait: "/0.jpg",
  banner: "/sky.jpg",
  photoLikes: [] as string[],
  unlocked: [] as string[],
  fanName: "Александра",
  authors: [] as string[],
  follows: [] as number[],
  trialUsed: [] as number[],
  hidden: [] as number[],
  comments: {} as Record<number, string[]>,
  messages: {} as Record<number, string[]>,
  bids: {} as Record<number, number>,
  refs: [] as string[],
  bounds: [true, true, true, false, false],
  balance: 128.5,
  earnings: 1240.8,
  log: [] as string[],
  posts: [] as { text: string; pic: string }[],
  read: false,
};
type Data = typeof initial;
function Name({ i, label }: { i: number; label: string }) {
  return (
    <strong>
      {label} {i !== 5 && <BadgeCheck className="verified" size={17} />}
    </strong>
  );
}
function Gallery({
  i,
  full,
  like,
  start = 0,
}: {
  i: number;
  full?: (index: number) => void;
  like?: () => void;
  start?: number;
}) {
  const [n, set] = useState(start);
  const arr = photos[i];
  const [burst, setBurst] = useState(0);
  const tap = useRef<number>(0);
  useEffect(() => () => clearTimeout(tap.current), []);
  const touch = useRef(0);
  return (
    <div
      className="gallery"
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const delta = touch.current - e.changedTouches[0].clientX;
        if (Math.abs(delta) > 40)
          set((n + arr.length + Math.sign(delta)) % arr.length);
      }}
    >
      <button
        aria-label="Открыть фото"
        onClick={() => {
          if (!full) return set((n + 1) % arr.length);
          if (tap.current) {
            clearTimeout(tap.current);
            tap.current = 0;
            like?.();
            setBurst(Date.now());
            navigator.vibrate?.(15);
          } else
            tap.current = window.setTimeout(() => {
              tap.current = 0;
              full(n);
            }, 280);
        }}
      >
        <img src={arr[n]} alt={people[i]} />
      </button>
      {burst > 0 && <Heart key={burst} className="burst" />}
      {arr.length > 1 && (
        <>
          <button className="count" onClick={() => set((n + 1) % arr.length)}>
            {n + 1}/{arr.length}
          </button>
          <button
            className="nextPic"
            aria-label="Следующее фото"
            onClick={() => set((n + 1) % arr.length)}
          >
            <ChevronRight size={19} />
          </button>
          <div className="dots">
            {arr.map((p, j) => (
              <button
                key={p}
                aria-label={"Фото " + (j + 1)}
                onClick={() => set(j)}
                className={j === n ? "active" : ""}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
function InputLine({
  send,
  placeholder,
}: {
  send: (s: string) => void;
  placeholder: string;
}) {
  return (
    <form
      className="row"
      onSubmit={(e) => {
        e.preventDefault();
        const f = e.currentTarget;
        const t = String(new FormData(f).get("msg")).trim();
        if (t) send(t);
        f.reset();
      }}
    >
      <input name="msg" maxLength={450} placeholder={placeholder} />
      <button aria-label="Отправить" className="square">
        <Send size={19} />
      </button>
    </form>
  );
}
function telegram() {
  return (
    window as unknown as {
      Telegram?: {
        WebApp: { initData: string; ready: () => void; expand: () => void };
      };
    }
  ).Telegram?.WebApp;
}
const basePeople = people,
  baseHandles = handles,
  baseAvatar = avatar,
  baseBios = bios;
export default function App() {
  const [switching, switchRole] = useState(false),
    [target, buy] = useState<Entry | null>(null),
    [version, refresh] = useState(0);
  const [offer, setOffer] = useState(false);

  const [bioTab, setBioTab] = useState(0);
  const [story, setStory] = useState(false),
    [activity, setActivity] = useState(0),
    [slide, setSlide] = useState(0);
  const local = useRef(false);
  const [inTelegram, setTelegram] = useState(false);
  function remember(data: Data | null) {
    try {
      if (data) sessionStorage.setItem("twinfy-demo", JSON.stringify(data));
      else sessionStorage.removeItem("twinfy-demo");
    } catch {
      /* The in-memory demo still works in private mode. */
    }
  }
  const [d, setD] = useState(initial),
    [busy, setBusy] = useState(false),
    [ready, setReady] = useState(false),
    [page, P] = useState("profile"),
    [modal, M] = useState(""),
    [i, I] = useState(0),
    [tab, T] = useState(0),
    [filter, F] = useState("Все форматы"),
    [q, Q] = useState(""),
    [amount, B] = useState(""),
    [note, N] = useState(""),
    [, Pic] = useState(""),
    [draft, D] = useState(""),
    [error, E] = useState("");
  const people = [d.nickname, ...basePeople.slice(1)],
    handles = [d.handle, ...baseHandles.slice(1)],
    bios = [d.bio, ...baseBios.slice(1)],
    avatar = (index: number) => (index === 0 ? d.portrait : baseAvatar(index));
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    history = useRef<{ p: string; i: number; y: number }[]>([]),
    queue = useRef(Promise.resolve());
  function toast(s: string) {
    N(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => N(""), 2600);
  }
  function apply(u: { name: string; data: unknown }) {
    setD({ ...initial, ...(u.data as Data) });
    if ((u.data as Data).role === "Фанат" && !location.search && !location.hash)
      P("home");

    setReady(true);
  }
  useEffect(() => {
    let cached: Data | null = null;
    try {
      cached = JSON.parse(sessionStorage.getItem("twinfy-demo") || "null");
    } catch {}
    if (cached?.role) {
      local.current = true;
      apply({ name: "", data: cached });
    } else {
      queue.current = load()
        .then(apply)
        .catch(() => {
          local.current = true;
          apply({ name: "", data: { role: "Creator" } });
        });
    }
    function init() {
      const tg = telegram();
      if (tg?.initData) {
        setTelegram(true);
        tg.ready();
        tg.expand();
      }
    }
    init();
    window.addEventListener("load", init);
    const link = Number(
      new URLSearchParams(location.search).get("model") ?? -1,
    );
    if (location.hash.startsWith("#post-")) P("feed");
    if (ids.includes(link)) {
      P("profile");
      I(link);
    }
    return () => window.removeEventListener("load", init);
  }, []);
  useEffect(() => {
    document.body.style.overflow = modal ? "hidden" : "";
  }, [modal]);
  function update(p: Partial<Data>) {
    if (!ready) return toast("Загрузка профиля…");
    const next = { ...d, ...p };
    if (JSON.stringify(next).length > 840000)
      return toast("Не хватает места. Удалите фото");
    setD(next);
    if (p.clubs) syncMedia();
    const stored = next.memory ? next : { ...next, messages: {} };
    if (local.current) return remember(stored);
    queue.current = queue.current
      .then(() => save(stored))
      .catch(() => {
        if (next.provider === "Telegram")
          return toast("Не удалось сохранить изменения");
        local.current = true;
        remember(stored);
        toast("Демо сохранено в этой вкладке");
      });
  }
  function celebrate(el?: HTMLElement) {
    if (el) {
      const r = el.getBoundingClientRect();
      confetti({
        origin: {
          x: (r.left + r.width / 2) / innerWidth,
          y: (r.top + r.height / 2) / innerHeight,
        },
        particleCount: 65,
        spread: 105,
        startVelocity: 26,
        ticks: 85,
        scalar: 0.75,
        colors: ["#35e970", "#90ffad", "#12af62", "#151515"],
        disableForReducedMotion: true,
        zIndex: 1000,
      });
    }
  }
  function toggle(
    k: "saved" | "likes" | "follows" | "hidden",
    j: number,
    el?: HTMLElement,
  ) {
    if (k === "follows" && !d.follows.includes(j)) {
      toast("Вы подписались на " + people[j]);
      celebrate(el);
    }
    update({
      [k]: d[k].includes(j) ? d[k].filter((a) => a !== j) : [...d[k], j],
    });
  }
  function go(p: string, j = i, root = false) {
    if (root) history.current = [];
    else history.current.push({ p: page, i, y: scrollY });
    setBioTab(0);
    I(j);
    P(p);
    M("");
    Q("");
    window.scrollTo(0, 0);
  }
  function back() {
    const a = history.current.pop();
    P(a?.p || "home");
    I(a?.i || 0);
    M("");
    requestAnimationFrame(() => window.scrollTo(0, a?.y || 0));
  }
  function open(m: string, j = i) {
    setOffer(false);
    I(j);
    B("");
    E("");

    M(m);
  }
  async function enter(role: string, provider = "") {
    setBusy(true);
    E("");
    try {
      await queue.current;
      if (switching && provider !== "Telegram") {
        update({ role, provider });
        switchRole(false);
        go(role === "Creator" ? "profile" : "home", 0, true);
        return;
      }
      if (provider === "Telegram") {
        const u = await auth("Telegram", telegram()?.initData || "");
        if ("error" in u) return E(u.error);
        const data = { ...initial, ...(u.data as Data), role, provider };
        await save(data);
        local.current = false;
        apply({ ...u, data });
      } else {
        try {
          if (local.current) throw Error();
          apply(await demo(role, provider));
        } catch {
          local.current = true;
          const data = { ...initial, role, provider };
          remember(data);
          apply({ name: "", data });
          toast("Локальное демо в этой вкладке");
        }
      }
      switchRole(false);
      go(role === "Creator" ? "profile" : "home", 0, true);
    } catch {
      E(
        "Не удалось войти через Telegram. Откройте приложение заново или выберите демо.",
      );
    } finally {
      setBusy(false);
    }
  }
  function profile(j: number) {
    go("profile", j);
  }
  const av = (j: number) => (
    <img className="avatar" src={avatar(j)} alt={people[j]} />
  );
  const person = (j: number, sub?: string) => (
    <button className="row person" onClick={() => profile(j)}>
      {av(j)}
      <div>
        <Name i={j} label={people[j]} />
        <small>{sub || "@" + handles[j]}</small>
      </div>
    </button>
  );
  const member = (j: number) => d.clubs[j] > Date.now();
  const remaining = (j: number) => Math.max(0, trialLimit - (d.used[j] || 0));
  const expiry = (j: number) =>
    new Date(d.clubs[j]).toLocaleDateString("ru-RU");
  const [speaking, voice] = useState(false);
  useEffect(() => {
    voice(false);
    return () => window.speechSynthesis?.cancel();
  }, [page, i]);
  function speak(text: string) {
    if (!window.speechSynthesis)
      return toast("Озвучивание не поддерживается браузером");
    window.speechSynthesis.cancel();
    if (speaking) {
      voice(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ru-RU";
    u.onstart = () => voice(true);
    u.onend = () => voice(false);
    u.onerror = () => {
      voice(false);
      toast("Не удалось озвучить. Проверьте доступность русского голоса");
    };
    window.speechSynthesis.speak(u);
  }
  function response(text: string) {
    const msg =
      d.tone === 1
        ? text.split(/(?<=[.!?]) /)[0]
        : d.tone === 2
          ? "✨ " + text
          : text;
    return (
      <div className="bubble">
        {msg}
        <button className="listen" onClick={() => speak(msg)}>
          <Volume2 size={15} />
          {speaking ? "Остановить" : "Озвучить"}
        </button>
      </div>
    );
  }
  function startTwin(j: number) {
    D("");
    go("chat", j);
  }
  function sendTwin(text: string) {
    if (!text.trim()) return;
    if (!member(i) && !remaining(i)) return open("club");
    update({
      used: { ...d.used, [i]: (d.used[i] || 0) + 1 },
      messages: { ...d.messages, [i]: [...(d.messages[i] || []), text.trim()] },
    });
    D("");
    requestAnimationFrame(() =>
      document
        .querySelector(".twinRoom form")
        ?.scrollIntoView({ block: "nearest" }),
    );
  }
  function twinCard(j: number) {
    return (
      <div className="twinSpot">
        <span>
          <Sparkles size={14} /> ИИ-двойник
        </span>
        <h3>{people[j]}</h3>
        <p>
          {member(j)
            ? "Клуб до " + expiry(j)
            : `Бесплатно: ${remaining(j)} из ${trialLimit}`}
        </p>

        <button onClick={() => startTwin(j)}>
          {d.messages[j]?.length ? "К диалогу" : "Познакомиться с двойником"}{" "}
          <ArrowRight size={16} />
        </button>
      </div>
    );
  }
  function post(j: number) {
    return (
      <article key={j}>
        <div className="row">
          {person(
            j,
            "@" +
              handles[j] +
              "  ·  " +
              (["12 мин", "34 мин"][j] || `${j - 1} ч`),
          )}
          {!(creator && j === 0) && (
            <>
              <button
                className="quickTwin"
                aria-label={"Чат с ИИ-двойником " + people[j]}
                onClick={() => startTwin(j)}
              >
                <Sparkles size={16} /> <span>ИИ-чат</span>
              </button>
              <button
                className="follow"
                onClick={(e) => toggle("follows", j, e.currentTarget)}
              >
                {d.follows.includes(j) ? (
                  <>
                    <Check size={14} /> Вы подписаны
                  </>
                ) : (
                  <>
                    <Plus size={15} /> Подписаться
                  </>
                )}
              </button>
            </>
          )}
          <button aria-label="Ещё" onClick={() => open("more", j)}>
            <Ellipsis size={21} />
          </button>
        </div>
        <p>
          {captions[j]}
          {j === 0 && (
            <Sparkles
              style={{
                display: "inline",
                marginLeft: 6,
                verticalAlign: "-2px",
              }}
              size={16}
              color="#ffa51e"
              fill="#ffa51e"
            />
          )}
        </p>
        {j === 2 && !member(j) ? (
          <button className="locked" onClick={() => open("club", j)}>
            <img src={avatar(j)} alt="" />
            <LockKeyhole />
            Эксклюзив клуба · Открыть
          </button>
        ) : (
          <Gallery
            like={() => {
              if (!d.likes.includes(j)) toggle("likes", j);
            }}
            i={j}
            full={(n) => {
              setSlide(n);
              open("photo", j);
            }}
          />
        )}
        <div className="row actions">
          <button
            className={d.likes.includes(j) ? "liked" : ""}
            onClick={() => toggle("likes", j)}
          >
            <Heart />
            {(
              [1248, 963, 850, 692, 480, 326, 215, 193, 172, 168, 123, 97][j] +
              Number(d.likes.includes(j))
            ).toLocaleString("ru-RU")}
          </button>
          <button onClick={() => open("comments", j)}>
            <MessageCircleMore />
            {(d.comments[j]?.length || 0) + 2}
          </button>
          <button aria-label="Поделиться" onClick={() => open("share", j)}>
            <Send />
          </button>
          <button className="right gift" onClick={() => open("gift", j)}>
            <Gift /> <span>Подарок</span>
          </button>
          <button aria-label="Сохранить" onClick={() => toggle("saved", j)}>
            <Bookmark fill={d.saved.includes(j) ? "currentColor" : "none"} />
          </button>
        </div>
      </article>
    );
  }
  const feed = ids.filter(
    (j) =>
      (!tab || d.follows.includes(j)) &&
      !d.hidden.includes(j) &&
      (filter === "Все форматы" ||
        (filter === "Галереи") === photos[j].length > 1),
  );
  const clubPrice =
    modal === "club" && offer
      ? Number((9 * (1 - discount(i) / 100)).toFixed(2))
      : 9;
  const group = groups.findIndex((_, j) => page === `group${j}`);
  const title: Record<string, string> = {
    saved: "Сохранённое",
    twins: "ИИ-двойники",
    search: "Поиск",
    profile: "@" + handles[i],
    creator: d.role === "Creator" ? "Настройки" : "Мой профиль",
    stats: "Статистика",
    inbox: "Чаты",
    chat: people[i],
    activity: "Активность",
    new: story ? "Новая история" : "Новая публикация",
  };
  const money = (n: number) => n.toFixed(2);
  const matches = ids.filter((j) =>
    (people[j] + " @" + handles[j])
      .toLowerCase()
      .includes(q.trim().toLowerCase()),
  );
  const requests = ids.filter((j) => d.requests[j]);
  const xp =
    (d.follows.length + d.authors.length) * 20 +
    d.likes.length * 5 +
    Object.values(d.comments).flat().length * 10;
  const level = Math.floor(xp / 100) + 1;
  const ranks = [
    [1, "Новичок", "Базовый значок"],
    [5, "Поклонник", "Рамка аватара"],
    [10, "Суперфан", "Реакции"],
    [20, "VIP", "Премиальное оформление"],
    [50, "Легенда", "Особый 3D-значок"],
  ] as const;
  const rank = ranks.filter((r) => level >= r[0]).at(-1)!;
  const levelCard = (
    <button className="level" onClick={() => open("level")}>
      <img src="/nav7.webp" alt="" />
      <span>
        Мой уровень <ChevronRight size={16} />
      </span>
      <b>
        {level} · {rank[1]}
      </b>
      <progress value={xp % 100} max="100" />
      <small>{xp % 100} / 100 XP</small>
    </button>
  );
  const chats = ids.filter((j) => d.messages[j]?.length);
  const bid = d.bids[i] || 25;
  const interests = [
    "city",
    "travel",
    "style",
    "photo",
    "music",
    "style",
    "music",
    "travel",
    "city",
    "music",
    "photo",
    "travel",
  ];
  const score = (j: number) =>
    [...d.follows, ...d.likes, ...d.saved].filter(
      (id) => interests[id] === interests[j],
    ).length;
  const suggestions = [8, 9, 10, 11, 5, 7, 6, 4, 2, 3, 1, 0]
    .filter(
      (j) =>
        !d.hidden.includes(j) &&
        !d.follows.includes(j) &&
        !(page === "profile" && i === j),
    )
    .sort((a, b) => score(b) - score(a))
    .slice(0, 5);
  const reactions = ["🔥", "🧡", "👏"];
  const creator = d.role === "Creator";
  const info = {
    nickname: d.nickname,
    handle: d.handle,
    city: d.city,
    bio: d.bio,
    banner: d.banner,
    portrait: d.portrait,
  };
  const unlock = (r: Entry) => {
    if (!r.price) return open("club", page === "profile" ? i : 0);
    buy(r);
    open("unlock");
  };
  const syncMedia = () =>
    setTimeout(() => queue.current.then(() => refresh((n) => n + 1)), 0);
  const sheet: Record<string, ReactNode> = {
    edit: (
      <Editor
        info={info}
        save={(data) => {
          if (JSON.stringify({ ...d, ...data }).length > 840000)
            return toast("Выберите фото меньшего размера");
          update(data);
          M("");
          toast("Профиль сохранён");
        }}
      />
    ),
    unlock: target && (
      <>
        <h2>Открыть публикацию</h2>
        <p>{target.name} · разовый доступ без подписки</p>
        <small>Демо-баланс: {money(d.balance)} USDC</small>
        <button
          className="primary"
          onClick={() => {
            if (target.price > d.balance) return open("topup");
            if (!d.unlocked.includes(target.id)) {
              update({
                balance: d.balance - target.price,
                unlocked: [...d.unlocked, target.id],
                log: [`Пост ${target.name} · −${target.price} USDC`, ...d.log],
              });
              syncMedia();
            }
            M("");
            toast("Публикация открыта");
          }}
        >
          {target.price > d.balance
            ? "Пополнить кошелёк"
            : `Открыть за ${target.price} USDC`}
        </button>
      </>
    ),
    invite: (
      <>
        <h2>Пригласить друзей</h2>
        <p>Отправьте друзьям ссылку на Twinfy.</p>
        <button
          className="primary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(location.origin);
              toast("Ссылка скопирована");
              M("");
            } catch {
              prompt("Ссылка", location.origin);
            }
          }}
        >
          <Copy /> Скопировать ссылку
        </button>
      </>
    ),
    club: (
      <>
        <h2>Клуб {people[i]}</h2>
        <div className="clubOffer">
          <Crown size={35} />
          <b>Безлимитный чат</b>
          <p>С ИИ-двойником {people[i]}, не с автором лично</p>
        </div>
        {member(i) ? (
          <>
            <p>Доступ открыт до {expiry(i)}. Автопродления нет.</p>
            <button
              className="primary"
              onClick={() => (page === "chat" ? M("") : startTwin(i))}
            >
              К диалогу
            </button>
          </>
        ) : (
          <>
            <p className="row">
              30 дней <b className="right">{clubPrice} USDC</b>
            </p>
            <p className="row">
              Демо-баланс{" "}
              <b className="right">{d.mask ? "••••" : money(d.balance)} USDC</b>
            </p>
            <small>Демо без реальной оплаты и автопродления.</small>
            {d.balance < clubPrice ? (
              <button className="primary" onClick={() => open("topup")}>
                Пополнить демо-баланс
              </button>
            ) : (
              <button
                className="primary"
                onClick={(e) => {
                  if (member(i) || d.balance < clubPrice) return;
                  update({
                    clubs: { ...d.clubs, [i]: Date.now() + 30 * 86400000 },
                    follows: Array.from(new Set([...d.follows, i])),
                    balance: d.balance - clubPrice,
                    log: [`Клуб ${people[i]} · −${clubPrice} USDC`, ...d.log],
                  });
                  celebrate(e.currentTarget);
                  M("");
                  toast("Клуб " + people[i] + " · доступ открыт");
                }}
              >
                Вступить за {clubPrice} USDC
              </button>
            )}
          </>
        )}
      </>
    ),
    level: (
      <>
        <h2>
          Уровень {level} · {xp} XP
        </h2>
        <p>До следующего уровня — {100 - (xp % 100)} XP</p>
        <h3>Витрина наград</h3>
        {ranks.map(([n, label, prize], k) => (
          <div className="line trophy" key={n}>
            <img
              width="40"
              src={
                [
                  "/icon1.webp",
                  "/nav4.webp",
                  "/nav2.webp",
                  "/nav7.webp",
                  "/icon0.webp",
                ][k]
              }
              alt=""
            />
            <div>
              {n} · {label}
              <small>{prize}</small>
            </div>
            {level >= n ? (
              <Check className="right" />
            ) : (
              <LockKeyhole className="right" />
            )}
          </div>
        ))}
        <h3>Ваша активность</h3>
        <div className="line">
          Подписки · {d.follows.length + d.authors.length}
          <b>+{(d.follows.length + d.authors.length) * 20} XP</b>
        </div>
        <div className="line">
          Лайки · {d.likes.length}
          <b>+{d.likes.length * 5} XP</b>
        </div>
        <div className="line">
          Комментарии · {Object.values(d.comments).flat().length}
          <b>+{Object.values(d.comments).flat().length * 10} XP</b>
        </div>
        <p>
          Каждая подписка даёт 20 XP, лайк — 5 XP, комментарий — 10 XP.
          Учитывается текущая активность.
        </p>
        <button className="primary" onClick={() => go("activity")}>
          Моя активность
        </button>
      </>
    ),
    name: (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const fanName = String(
            new FormData(e.currentTarget).get("name"),
          ).trim();
          if (fanName) {
            update({ fanName });
            M("");
          }
        }}
      >
        <h2>Имя профиля</h2>
        <input name="name" required maxLength={25} defaultValue={d.fanName} />
        <button className="primary">Сохранить</button>
      </form>
    ),
    gift: (
      <>
        <h2>Поддержать автора</h2>
        {person(i)}
        <small>Демо · доступно {d.mask ? "••••" : money(d.balance)} USDC</small>
        {[5, 10, 20].map((a) => (
          <button
            key={a}
            className="line"
            disabled={d.balance < a}
            onClick={() => {
              update({
                balance: d.balance - a,
                log: [`Поддержка · ${people[i]} −${a} USDC`, ...d.log],
              });
              M("");
              celebrate();
              toast("Спасибо за поддержку!");
            }}
          >
            {a === 5 ? <Heart /> : a === 10 ? <Gem /> : <Trophy />}
            {a === 5 ? "Сердце" : a === 10 ? "Кристалл" : "Кубок"} · {a} USDC
            <ArrowRight />
          </button>
        ))}
        <button className="secondary" onClick={() => open("topup")}>
          Пополнить баланс
        </button>
      </>
    ),
    request: (
      <>
        <h2>Запрос на общение</h2>
        {person(i)}
        <small>
          Демо · запрос сохраняется только в вашем профиле и не доставляется
          реальному автору.
        </small>
        {d.requests[i] ? (
          <>
            <p>{d.requests[i]}</p>
            <button
              className="secondary"
              onClick={() => {
                const requests = { ...d.requests };
                delete requests[i];
                update({ requests });
                M("");
                toast("Запрос отменён");
              }}
            >
              Отменить запрос
            </button>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const text = String(
                new FormData(e.currentTarget).get("request"),
              ).trim();
              update({
                requests: { ...d.requests, [i]: text || "Хочу пообщаться" },
              });
              M("");
              Q("");
              toast("Запрос сохранён");
            }}
          >
            <textarea
              name="request"
              maxLength={300}
              placeholder="Расскажите, о чём хотите поговорить"
            />
            <button className="primary">
              <Send size={18} /> Отправить запрос
            </button>
          </form>
        )}
        <button
          className="secondary"
          onClick={() => {
            D("");
            go("chat");
          }}
        >
          Чат с двойником
        </button>
      </>
    ),
    filter: (
      <>
        <h2>Формат публикаций</h2>
        {["Все форматы", "Одиночные фото", "Галереи"].map((s) => (
          <button
            className="line"
            key={s}
            onClick={() => {
              F(s);
              M("");
            }}
          >
            {s}
            {filter === s && <Check />}
          </button>
        ))}
      </>
    ),
    more: (
      <>
        {person(i)}
        <button className="line" onClick={() => open("share")}>
          Поделиться <Send />
        </button>
        <button
          className="line"
          onClick={() => {
            toggle("hidden", i);
            M("");
          }}
        >
          {d.hidden.includes(i) ? "Показывать" : "Скрыть публикацию"}
          <X />
        </button>
      </>
    ),
    comments: (
      <>
        <h2>Комментарии</h2>
        {level >= 10 && (
          <div className="choices">
            {reactions.map((r) => (
              <button
                key={r}
                onClick={() =>
                  update({
                    comments: {
                      ...d.comments,
                      [i]: [...(d.comments[i] || []), r],
                    },
                  })
                }
              >
                {r}
              </button>
            ))}
          </div>
        )}
        <div className="scroll">
          {person((i + 1) % 7, "Как красиво!")}
          {person((i + 2) % 7, "Очень атмосферно!")}
          {d.comments[i]?.map((c, k) => (
            <p key={k}>
              <b>Вы</b> · {c}
            </p>
          ))}
        </div>
        <InputLine
          placeholder="Ваш комментарий"
          send={(t) =>
            update({
              comments: { ...d.comments, [i]: [...(d.comments[i] || []), t] },
            })
          }
        />
      </>
    ),
    share: (
      <>
        <h2>Поделиться профилем</h2>
        {person(i)}
        <button
          className="primary"
          onClick={async () => {
            const link = location.origin + "/?model=" + i;
            try {
              await navigator.clipboard.writeText(link);
              toast("Ссылка скопирована");
              M("");
            } catch {
              prompt("Ссылка", link);
            }
          }}
        >
          <Copy /> Скопировать ссылку
        </button>
      </>
    ),
    wallet: (
      <>
        <h2>Кошелёк</h2>
        <div className="plastic">
          <div className="row">
            Twinfy{" "}
            <button
              className="right"
              aria-label="Скрыть или показать баланс"
              onClick={() => update({ mask: !d.mask })}
            >
              {d.mask ? <Eye /> : <EyeOff />}
            </button>
          </div>
          <h1>{d.mask ? "••••" : money(d.balance)} USDC</h1>
          ••••　••••　••••　0681
        </div>
        <small>Демо-баланс · комиссия 0% · без реальных переводов</small>
        <button className="primary" onClick={() => open("topup")}>
          <Plus /> Пополнить
        </button>
        <h3>Подписки</h3>
        {ids.filter(member).map((j) => (
          <button className="line" key={j} onClick={() => open("club", j)}>
            {people[j]} · клуб до {expiry(j)}
            <ChevronRight />
          </button>
        ))}
        {d.follows.map((j) => (
          <div key={j} className="line row">
            {person(j)}
            <button className="follow" onClick={() => toggle("follows", j)}>
              Отписаться
            </button>
          </div>
        ))}
        {!ids.some(member) && !d.follows.length && (
          <small>Активных подписок нет</small>
        )}
        <h3>Операции</h3>
        {d.log.length ? (
          d.log.map((l, k) => (
            <div className="line" key={k}>
              {l.includes("+") ? <ArrowDownLeft /> : <ArrowUpRight />}
              {l}
            </div>
          ))
        ) : (
          <small>Операций пока нет</small>
        )}
      </>
    ),
    topup: (
      <div className="funding">
        <h2>Пополнить кошелёк</h2>
        <small>Сейчас на балансе · {money(d.balance)} USDC</small>
        <label>
          Сумма, USDC
          <input
            type="number"
            inputMode="decimal"
            autoFocus
            placeholder="0.00"
            min="1"
            max="10000"
            step="0.01"
            value={amount}
            onChange={(e) => B(e.target.value)}
          />
        </label>
        <div className="accessPick">
          {[10, 25, 50, 100].map((n) => (
            <button
              key={n}
              aria-pressed={+amount === n}
              onClick={() => B(String(n))}
            >
              {n}
            </button>
          ))}
        </div>
        <div className="line">
          Комиссия <b className="right">0 USDC</b>
        </div>
        <div className="line">
          Итоговый баланс{" "}
          <b className="right">
            {money(d.balance + Math.max(0, Number(amount) || 0))} USDC
          </b>
        </div>
        <button
          className="primary"
          disabled={
            !(+amount >= 1 && +amount <= 10000) ||
            Number((+amount).toFixed(2)) !== +amount
          }
          onClick={() => {
            update({
              balance: d.balance + Number(amount),
              log: [`Пополнение +${amount} USDC`, ...d.log],
            });
            M("wallet");
            toast("Баланс пополнен");
          }}
        >
          Пополнить {amount} USDC
        </button>
        <small>Демо · от 1 до 10 000 USDC, без реального списания</small>
      </div>
    ),
    bell: (
      <>
        <h2>Уведомления</h2>
        {person(0, "Доступны VIP-слоты на живое общение")}
        {person(1, "Новые фото в ленте")}
      </>
    ),
    withdraw: (
      <>
        <h2>Вывести мгновенно</h2>
        <p>
          Демо-перевод на внутренний кошелёк Twinfy. Доступно{" "}
          {money(d.earnings)} USDC.
        </p>
        <input
          placeholder="Сумма в USDC"
          inputMode="decimal"
          value={amount}
          onChange={(e) => B(e.target.value.replace(",", "."))}
        />
        <button
          className="primary"
          disabled={
            !/^\d+(\.\d{1,2})?$/.test(amount) ||
            +amount <= 0 ||
            +amount > d.earnings
          }
          onClick={() => {
            update({
              earnings: +money(d.earnings - Number(amount)),
              balance: d.balance + Number(amount),
              log: [`Вывод +${amount} USDC`, ...d.log],
            });
            M("wallet");
          }}
        >
          Подтвердить
        </button>
      </>
    ),
    bid: (
      <>
        <h2>Ставка на VIP-слот</h2>
        {person(i)}
        <p>
          15 минут личного общения. Ставка от {bid + 1} USDC. Демо-аукцион без
          реальных списаний.
        </p>
        <small>Баланс: {d.mask ? "••••" : money(d.balance)} USDC</small>
        <input
          inputMode="numeric"
          value={amount}
          onChange={(e) => B(e.target.value)}
          placeholder="Сумма ставки"
        />
        {+amount > d.balance ? (
          <button className="primary" onClick={() => open("topup")}>
            Пополнить
          </button>
        ) : (
          <button
            className="primary"
            disabled={!/^\d+$/.test(amount) || Number(amount) <= bid}
            onClick={() => {
              update({
                bids: { ...d.bids, [i]: +amount },
                balance: d.balance - Number(amount) + (d.bids[i] || 0),
                log: [`VIP · ${people[i]} · ставка ${amount} USDC`, ...d.log],
              });
              M("");
              toast("Демо-ставка принята");
            }}
          >
            Сделать ставку
          </button>
        )}
      </>
    ),
  };
  if (!ready) return <div className="skeleton" aria-label="Загрузка ленты" />;
  if (!d.role || switching)
    return (
      <Welcome
        inTelegram={inTelegram}
        enter={enter}
        busy={busy || !ready}
        error={error}
      />
    );

  return (
    <main className={level >= 20 ? "vipTheme" : ""}>
      <Navigation
        creator={creator}
        face={creator ? d.portrait : "/8.jpg"}
        switchRole={() => switchRole(true)}
        page={page}
        go={(p) => {
          setActivity(0);
          go(p, 0, true);
        }}
        open={open}
        name={creator ? d.nickname : d.fanName}
        level={level}
        balance={d.mask ? "••••" : money(d.balance)}
        unread={!d.read}
        notify={() => {
          update({ read: true });
          open("bell");
        }}
        create={() => {
          setStory(false);
          go("new");
        }}
        following={() => {
          setActivity(1);
          go("activity");
        }}
      />
      <div
        className={
          "center " +
          (page === "home" || group >= 0 ? "wide" : "") +
          " tfPage-" +
          page
        }
        key={page}
      >
        {page === "feed" ? (
          <>
            <div className="tabs row">
              {["Для вас", "Подписки"].map((t, j) => (
                <button
                  key={t}
                  onClick={() => T(j)}
                  className={tab === j ? "selected" : ""}
                >
                  {t}
                </button>
              ))}
              <button
                aria-label="Поиск"
                className="right"
                onClick={() => go("search")}
              >
                <Search size={21} />
              </button>
              <button
                className={"" + (filter !== "Все форматы" ? "accent" : "")}
                onClick={() => open("filter")}
                aria-label="Фильтры"
              >
                <SlidersHorizontal size={20} />
              </button>
            </div>
            <FeedHead
              key={version}
              unlock={unlock}
              face={d.portrait}
              authors={d.follows.includes(0) ? ["mine"] : []}
              follow={(_, el) => toggle("follows", 0, el)}
              following={!!tab}
              profile={profile}
              create={
                creator
                  ? () => {
                      setStory(true);
                      go("new");
                    }
                  : undefined
              }
              models={(tab ? d.follows : [0, 1, 4, 2, 3, 7])
                .filter((j) => !d.hidden.includes(j))
                .map((j) => ({
                  id: j,
                  name: people[j],
                  pic: avatar(j),
                  photos: photos[j],
                  body: captions[j],
                }))}
            />
            {d.posts.map((p, k) => (
              <article key={k}>
                <strong>
                  Вы <small>· Личная публикация</small>
                </strong>
                <p>{p.text}</p>
                {p.pic && (
                  <img className="upload" src={p.pic} alt="Публикация" />
                )}
                <button
                  aria-label="Удалить"
                  onClick={() =>
                    update({ posts: d.posts.filter((_, a) => k !== a) })
                  }
                >
                  <Trash2 size={18} />
                </button>
              </article>
            ))}
            {feed.map(post)}
            {!feed.length && (
              <div className="pad">
                Публикаций нет
                <button
                  className="secondary"
                  onClick={() => {
                    F("Все форматы");
                    T(0);
                    update({ hidden: [] });
                  }}
                >
                  Все рекомендации
                </button>
              </div>
            )}
            {d.hidden.length > 0 && (
              <button className="line" onClick={() => update({ hidden: [] })}>
                Вернуть скрытые публикации
              </button>
            )}
          </>
        ) : (
          page !== "home" &&
          page !== "profile" && (
            <header className="sub">
              <button aria-label="Назад" onClick={back}>
                <ChevronLeft />
              </button>
              <h2>{groups[group] || title[page]}</h2>
              {page === "profile" && (
                <button className="right" onClick={() => open("share")}>
                  <Send size={21} />
                </button>
              )}
            </header>
          )
        )}
        {(page === "home" || group >= 0) && (
          <Discovery
            group={group}
            names={people}
            handles={handles}
            avatar={avatar}
            profile={profile}
            follows={d.follows}
            follow={(j, el) => toggle("follows", j, el)}
            member={member}
            used={d.trialUsed}
            go={(p) => {
              if (p === "feed") {
                T(1);
                F("Все форматы");
              }
              go(p);
            }}
            deal={(j, discounted) => {
              open("club", j);
              setOffer(discounted);
            }}
            trial={(j) => {
              if (member(j) || d.trialUsed.includes(j)) return;
              update({
                trialUsed: [...d.trialUsed, j],
                clubs: {
                  ...d.clubs,
                  [j]: Date.now() + days[trials.indexOf(j)] * 86400000,
                },
                follows: Array.from(new Set([...d.follows, j])),
              });
              celebrate();
              toast("Пробный доступ открыт · " + people[j]);
            }}
          />
        )}
        {page === "saved" &&
          (d.saved.length ? (
            d.saved.map(post)
          ) : (
            <section className="empty">
              <Bookmark size={50} />
              <h2>Здесь будут ваши закладки</h2>
              <button className="primary" onClick={() => go("feed")}>
                К ленте
              </button>
            </section>
          ))}
        {page === "twins" && (
          <section>
            <div className="intro">
              <Sparkles size={38} />
              <h2>Выберите ИИ-двойника</h2>
              <p>
                Демо-диалоги с цифровыми версиями креаторов. Ответы подготовлены
                заранее, автор не участвует в чате.
              </p>
            </div>
            {ids.map((j) => (
              <div className="line row" key={j}>
                {person(j)}
                <button className="follow" onClick={() => startTwin(j)}>
                  <Sparkles size={16} />
                  ИИ-чат
                </button>
              </div>
            ))}
          </section>
        )}
        {page === "search" && (
          <section>
            <input
              autoFocus
              placeholder="Имя или @username"
              value={q}
              onChange={(e) => Q(e.target.value)}
            />
            <h3>Креаторы</h3>
            {ids
              .filter((j) =>
                (people[j] + " @" + handles[j])
                  .toLowerCase()
                  .includes(q.toLowerCase().trim()),
              )
              .map((j) => (
                <div key={j} className="row line">
                  {person(j)}
                  <button
                    onClick={(e) => toggle("follows", j, e.currentTarget)}
                    className="follow"
                  >
                    {d.follows.includes(j) ? "Вы подписаны" : "+ Подписаться"}
                  </button>
                </div>
              ))}
            {!ids.some((j) =>
              (people[j] + " @" + handles[j])
                .toLowerCase()
                .includes(q.toLowerCase().trim()),
            ) && <small>Никого не найдено</small>}
          </section>
        )}
        {page === "profile" && (
          <Profile
            key={i + "-" + version}
            owner={creator && i === 0}
            index={i}
            info={
              i === 0
                ? info
                : {
                    nickname: people[i],
                    handle: handles[i],
                    city: "",
                    portrait: avatar(i),
                    banner: photos[i][0],
                    bio: bios[i],
                  }
            }
            images={photos[i]}
            open={open}
            story={() => {
              setStory(true);
              go("new");
            }}
            tab={bioTab}
            changeTab={setBioTab}
            following={d.follows.includes(i)}
            follow={() => toggle("follows", i)}
            member={member(i)}
            unlocked={d.unlocked}
            unlock={unlock}
            likedIds={[...d.photoLikes, ...d.likes.map((n) => `sample-${n}-0`)]}
            like={(id) => {
              if (id === `sample-${i}-0`) return toggle("likes", i);
              update({
                photoLikes: d.photoLikes.includes(id)
                  ? d.photoLikes.filter((l) => l !== id)
                  : [...d.photoLikes, id],
              });
            }}
            chat={
              creator && i === 0 ? (
                <>
                  <button className="line" onClick={() => go("inbox")}>
                    <MessageCircle />
                    Мои чаты
                    <ChevronRight />
                  </button>
                  <button className="line" onClick={() => go("creator")}>
                    <Sparkles />
                    Настроить ИИ-двойника
                    <ChevronRight />
                  </button>
                </>
              ) : (
                <>
                  {twinCard(i)}
                  <button className="clubLink" onClick={() => open("club")}>
                    <Crown />
                    {member(i)
                      ? `Клуб до ${expiry(i)}`
                      : "Вступить в клуб · 9 USDC за 30 дней"}
                  </button>{" "}
                  <div className="grid3">
                    {[MessageSquare, Mic, Camera].map((Icon, j) => (
                      <button
                        key={j}
                        onClick={() => {
                          go("chat");
                          D(j ? "Хочу заказать: " + formats[j] + " — " : "");
                        }}
                      >
                        <Icon />
                        {formats[j]}
                      </button>
                    ))}
                  </div>
                  <div className="card VIP">
                    <h2>
                      <Crown /> VIP-слот
                    </h2>
                    <p>Живое общение с моделью · 2 из 5 мест</p>
                    <small>
                      {d.bids[i] ? "Ваша ставка" : "Текущая ставка"}: {bid} USDC
                    </small>
                    <button className="primary" onClick={() => open("bid")}>
                      Сделать ставку
                    </button>
                  </div>
                </>
              )
            }
          />
        )}
        {page === "inbox" && (
          <section>
            {!chats.length && !requests.length && (
              <div className="tfNoChat">
                <img src="/nav2.webp" alt="" />
                <h2>У вас пока нет чатов</h2>
                <p>Найдите автора и начните общение!</p>
                <button className="tfBlack" onClick={() => go("twins")}>
                  Найти авторов
                </button>
              </div>
            )}
            {(chats.length > 0 || requests.length > 0) && (
              <>
                <input
                  placeholder="Найти автора по имени или @username"
                  value={q}
                  onChange={(e) => Q(e.target.value)}
                />
                {!q && chats.length > 0 && (
                  <>
                    <h3>Диалоги с двойниками</h3>
                    {chats.map((j) => (
                      <button
                        key={j}
                        className="line row"
                        onClick={() => {
                          D("");
                          go("chat", j);
                        }}
                      >
                        {av(j)}
                        <div className="person">
                          <Name i={j} label={people[j]} />
                          <small>{d.messages[j].at(-1)}</small>
                        </div>
                        <ChevronRight />
                      </button>
                    ))}
                  </>
                )}
                <h3>{q ? "Результаты" : "Авторы"}</h3>
                {!matches.length && <small>Никого не найдено</small>}
                {matches
                  .sort(
                    (a, b) => Number(!!d.requests[b]) - Number(!!d.requests[a]),
                  )
                  .map((j) => (
                    <div className="line row" key={j}>
                      {person(j)}
                      <button
                        className="follow"
                        onClick={() => open("request", j)}
                      >
                        {d.requests[j] ? "Запрос создан" : "Запросить общение"}
                      </button>
                    </div>
                  ))}
              </>
            )}
          </section>
        )}
        {page === "chat" && (
          <section className="twinRoom">
            <div className="row">
              {person(i, "ИИ-двойник · Демо")}
              <div className={speaking ? "orb pulse" : "orb"} />
            </div>
            <div className="choices">
              {["Дружелюбно", "Кратко", "Игриво"].map((t, k) => (
                <button
                  key={k}
                  aria-pressed={d.tone === k}
                  onClick={() => update({ tone: k })}
                >
                  {t}
                </button>
              ))}
            </div>
            <label className="row memory">
              <input
                type="checkbox"
                checked={d.memory}
                onChange={() => update({ memory: !d.memory })}
              />
              Сохранять историю чатов в профиле
            </label>
            <button className="clubLink" onClick={() => open("club")}>
              <Crown size={19} />
              {member(i)
                ? "Безлимит до " + expiry(i)
                : `Клуб · ${clubPrice} USDC за 30 дней`}
              <ChevronRight className="right" size={17} />
            </button>
            <small>
              Это не личная переписка с автором. В демо используются готовые
              ответы.
            </small>
            {response(
              `Привет, ${creator ? d.nickname : d.fanName}! ${bios[i]} О чём поговорим?`,
            )}
            {d.messages[i]?.map((s, k) => (
              <div key={k}>
                <p className="bubble mine">{s}</p>
                {response(
                  d.memory && k > 0 && /помни|говорили/i.test(s)
                    ? `Вы писали: «${d.messages[i][k - 1]}»`
                    : demoReply(i, s, k),
                )}
              </div>
            ))}
            {!d.messages[i]?.length && (
              <div className="promptList">
                {[prompts[i][0], "Расскажи о себе", "Что даёт клуб?"].map(
                  (t) => (
                    <button key={t} onClick={() => sendTwin(t)}>
                      {t}
                    </button>
                  ),
                )}
              </div>
            )}
            {!member(i) && (
              <small aria-live="polite">
                Бесплатных сообщений осталось: {remaining(i)} из {trialLimit}
              </small>
            )}
            {member(i) || remaining(i) > 0 ? (
              <form
                className="row sticky"
                onSubmit={(e) => {
                  e.preventDefault();
                  sendTwin(draft);
                }}
              >
                <input
                  maxLength={450}
                  value={draft}
                  onChange={(e) => D(e.target.value)}
                  placeholder="Написать двойнику…"
                />
                <button
                  className="square"
                  disabled={!draft.trim()}
                  aria-label="Отправить"
                >
                  <Send />
                </button>
              </form>
            ) : (
              <button className="primary" onClick={() => open("club")}>
                Продолжить в клубе <ArrowRight size={18} />
              </button>
            )}
          </section>
        )}
        {page === "new" && creator && (
          <Composer
            story={story}
            done={() => {
              go(story ? "feed" : "profile", 0, true);
              toast("Опубликовано");
            }}
          />
        )}
        {page === "activity" && (
          <section>
            <div className="tabs row">
              {["Лайки", "Подписки", "Запросы"].map((t, k) => (
                <button
                  key={k}
                  className={activity === k ? "selected" : ""}
                  onClick={() => setActivity(k)}
                >
                  {t}
                </button>
              ))}
            </div>
            {[d.likes, d.follows, requests][activity].map((j) =>
              activity === 0 ? (
                post(j)
              ) : (
                <div className="line row" key={j}>
                  {person(j)}
                  <button
                    className="follow"
                    onClick={() =>
                      activity === 1 ? toggle("follows", j) : open("request", j)
                    }
                  >
                    {activity === 1 ? "Отписаться" : "Мой запрос"}
                  </button>
                </div>
              ),
            )}
            {![d.likes, d.follows, requests][activity].length && (
              <div className="empty">
                Здесь пока пусто
                <button
                  className="secondary"
                  onClick={() => go(activity === 2 ? "inbox" : "home")}
                >
                  {activity === 2 ? "Найти автора" : "К публикациям"}
                </button>
              </div>
            )}
          </section>
        )}
        {page === "stats" && creator && (
          <section>
            {" "}
            <div className="card VIP">
              <small>Баланс к выводу · Демо</small>
              <h1>{money(d.earnings)} USDC</h1>
              <button
                className="primary"
                disabled={!d.earnings}
                onClick={() => open("withdraw")}
              >
                Вывести мгновенно <ArrowUpRight />
              </button>
            </div>
            <h3>
              <ChartNoAxesCombined /> За месяц
            </h3>
            <div className="bars" aria-label="Демо-доход по неделям">
              {[560, 780, 620, 900].map((v, k) => (
                <div key={k} style={{ height: v / 9 + "%" }}>
                  {v}
                </div>
              ))}
            </div>
            <small>Демо · доход по неделям, USDC</small>
            <div className="grid3">
              {["Доход, USDC", "Активные фанаты", "Генерации"].map((s, k) => (
                <div key={s}>
                  <b>{["2 860", "342", "1 786"][k]}</b>
                  {s}
                </div>
              ))}
            </div>
          </section>
        )}
        {page === "creator" && (
          <section>
            <button
              className="line row"
              onClick={() => open(creator ? "edit" : "name")}
            >
              <img
                className="avatar"
                src={creator ? d.portrait : "/8.jpg"}
                alt=""
              />
              {creator ? d.nickname : d.fanName}
              <Settings2 className="right" />
            </button>
            {!creator && (
              <>
                <div className="stats">
                  {["Подписки", "Лайки", "Запросы"].map((t, k) => (
                    <button
                      key={k}
                      onClick={() => {
                        setActivity([1, 0, 2][k]);
                        go("activity");
                      }}
                    >
                      <b>{[d.follows, d.likes, requests][k].length}</b>
                      {t}
                    </button>
                  ))}
                </div>
                {levelCard}
              </>
            )}
            {ids.some(member) && (
              <>
                <h3>Мои клубы</h3>
                {ids.filter(member).map((j) => (
                  <button
                    key={j}
                    className="line row"
                    onClick={() => startTwin(j)}
                  >
                    {av(j)} {people[j]}{" "}
                    <small className="right">до {expiry(j)}</small>
                    <ChevronRight size={16} />
                  </button>
                ))}
              </>
            )}
            <button
              className="line row"
              onClick={async () => {
                if (
                  !confirm(
                    "Удалить демопрофиль, включая подписки и историю чатов, и перейти к выбору роли? Все посты и истории будут удалены.",
                  )
                )
                  return;
                await queue.current;
                try {
                  if (local.current) {
                    remember(null);
                    apply({ name: "", data: {} });
                    local.current = false;
                    await logout().catch(() => {});
                  } else apply(await logout());
                  go("home", 0, true);
                  F("Все форматы");
                  T(0);
                  Pic("");
                  D("");
                  E("");
                } catch {
                  toast("Не удалось выйти");
                }
              }}
            >
              <LogOut /> Сбросить демо и сменить роль{" "}
              <ChevronRight className="right" />
            </button>
            <h3>
              <UserRound /> {d.role} {d.provider && " · " + d.provider}{" "}
              <small>Демо</small>
            </h3>
            <button className="line row" onClick={() => open("wallet")}>
              <Wallet />
              Баланс{" "}
              <span className="right">
                {d.mask ? "••••" : money(d.balance)} USDC
              </span>
              <ChevronRight />
            </button>
            {!creator && (
              <>
                <h3>Мои подписки</h3>
                {d.follows.map((j) => (
                  <div className="line" key={j}>
                    {person(j)}
                  </div>
                ))}
                {!d.follows.length && <small>Нет подписок</small>}
              </>
            )}
            {creator && (
              <>
                <button className="line" onClick={() => go("activity")}>
                  <Activity />
                  Активность
                  <ChevronRight />
                </button>
                <button className="line" onClick={() => go("stats")}>
                  <ChartNoAxesCombined />
                  Статистика
                  <ChevronRight />
                </button>
                <Studio
                  p={d.twin}
                  nick={d.nickname}
                  change={(twin) => update({ twin })}
                  flush={() => queue.current}
                />
              </>
            )}
          </section>
        )}
      </div>
      {modal && (
        <div
          className={"veil " + (modal === "photo" ? "viewer" : "")}
          onClick={() => M("")}
        >
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <button
              aria-label="Закрыть"
              className="close"
              onClick={() => M("")}
            >
              <X />
            </button>
            {modal === "photo" ? <Gallery i={i} start={slide} /> : sheet[modal]}
          </div>
        </div>
      )}
      {note && <div className="toast">{note}</div>}
    </main>
  );
}
