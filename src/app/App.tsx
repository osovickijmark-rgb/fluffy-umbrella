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
import Studio from "./studio";
import { FeedHead, Composer } from "./stories";
import { MessageCircleMore, Forward } from "lucide-react";
import { load, save, logout, demo, auth } from "./actions";
import Welcome, { Logo } from "./welcome";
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
const clubPrice = 9;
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
  nickname: "Александра",
  authors: [] as string[],
  follows: [1, 3],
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
function Name({ i }: { i: number }) {
  return (
    <strong>
      {people[i]} {i !== 5 && <BadgeCheck className="verified" size={17} />}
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
export default function App() {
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
    [page, P] = useState("home"),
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
          apply({ name: "", data: { role: "Фанат" } });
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
        colors: ["#ff6415", "#ffb727", "#ff4872", "#a260ff"],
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
      window.scrollTo(0, 0);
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
        <Name i={j} />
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
        <img src="/bot.webp" alt="" />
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
  const title: Record<string, string> = {
    saved: "Сохранённое",
    twins: "ИИ-двойники",
    search: "Поиск",
    profile: "@" + handles[i],
    creator: d.role === "Creator" ? "Кабинет креатора" : "Мой профиль",
    inbox: "Сообщения",
    chat: people[i],
    activity: "Активность",
    new: "Новая публикация",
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
  const sheet: Record<string, ReactNode> = {
    account: (
      <>
        <h2>{d.nickname}</h2>
        <button className="line" onClick={() => go("creator")}>
          Мой профиль <UserRound />
        </button>
        <button className="line" onClick={() => go("saved")}>
          Сохранённое <Bookmark />
        </button>
        <button className="line" onClick={() => go("activity")}>
          Активность <Activity />
        </button>
        <button className="line" onClick={() => open("level")}>
          Мой уровень <Crown />
        </button>
        <button
          className="line"
          onClick={() => {
            setStory(false);
            go("new");
          }}
        >
          Создать пост <Plus />
        </button>
        <a href="/Twinfy.zip" download className="line">
          Скачать ZIP <Download />
        </a>
      </>
    ),
    club: (
      <>
        <h2>Клуб {people[i]}</h2>
        <div className="clubOffer">
          <img src="/icon1.webp" alt="" />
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
          const nickname = String(
            new FormData(e.currentTarget).get("name"),
          ).trim();
          if (nickname) {
            update({ nickname });
            M("");
          }
        }}
      >
        <h2>Имя профиля</h2>
        <input name="name" required maxLength={25} defaultValue={d.nickname} />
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
            <img
              width="42"
              src={
                a === 5 ? "/nav4.webp" : a === 10 ? "/icon1.webp" : "/nav7.webp"
              }
              alt=""
            />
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
      <>
        <h2>Пополнить демо-баланс</h2>
        {[25, 50, 100].map((a) => (
          <button
            className="line"
            key={a}
            onClick={() => {
              update({
                balance: d.balance + a,
                log: [`Пополнение +${a} USDC`, ...d.log],
              });
              M("wallet");
            }}
          >
            +{a} USDC
            <ArrowDownLeft />
          </button>
        ))}
      </>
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
  if (!d.role)
    return (
      <Welcome
        inTelegram={inTelegram}
        enter={enter}
        busy={busy || !ready}
        error={error}
      />
    );
  const creator = d.role === "Creator";
  return (
    <main className={level >= 20 ? "vipTheme" : ""}>
      <div className="mast">
        <div className="mastGrid">
          <button className="wordmark" onClick={() => go("home", 0, true)}>
            <Logo />
          </button>
          <button className="finder" onClick={() => go("search")}>
            <Search size={20} />
            <span>Поиск креаторов</span>
          </button>
          <div className="row tools">
            <button className="cash" onClick={() => open("wallet")}>
              <img src="/nav6.webp" alt="Кошелёк" />
              <span>{d.mask ? "••••" : money(d.balance)} USDC</span>
            </button>
            <button
              className="bell"
              aria-label="Уведомления"
              onClick={() => {
                update({ read: true });
                open("bell");
              }}
            >
              <Bell size={23} />
              {!d.read && <i />}
            </button>
            <button
              className={"userpic rank" + rank[0]}
              aria-label="Мой профиль"
              onClick={() => open("account")}
            >
              <img className="avatar" src="/8.jpg" alt="" />
              <ChevronDown size={16} />
            </button>
          </div>
        </div>
      </div>
      <div className="center" key={page}>
        {page === "home" ? (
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
                className={
                  "right " + (filter !== "Все форматы" ? "accent" : "")
                }
                onClick={() => open("filter")}
                aria-label="Фильтры"
              >
                <SlidersHorizontal size={20} />
              </button>
            </div>
            <FeedHead
              authors={d.authors}
              follow={(a, el) => {
                if (!d.authors.includes(a)) celebrate(el);
                update({
                  authors: d.authors.includes(a)
                    ? d.authors.filter((v) => v !== a)
                    : [...d.authors, a],
                });
              }}
              following={!!tab}
              profile={profile}
              create={() => {
                setStory(true);
                go("new");
              }}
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
          <header className="sub">
            <button aria-label="Назад" onClick={back}>
              <ChevronLeft />
            </button>
            <h2>{title[page]}</h2>
            {page === "profile" && (
              <button className="right" onClick={() => open("share")}>
                <Send size={21} />
              </button>
            )}
          </header>
        )}
        {page === "saved" &&
          (d.saved.length ? (
            d.saved.map(post)
          ) : (
            <section className="empty">
              <img src="/icon1.webp" width="92" alt="" />
              <h2>Здесь будут ваши закладки</h2>
              <button className="primary" onClick={() => go("home")}>
                К ленте
              </button>
            </section>
          ))}
        {page === "twins" && (
          <section>
            <div className="intro">
              <img src="/bot.webp" width="130" alt="" />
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
          <section className="bio">
            <button
              className="cover"
              onClick={() => {
                setSlide(0);
                open("photo");
              }}
            >
              <img src={photos[i][0]} alt={people[i]} />
            </button>
            <button
              className="face"
              onClick={() => {
                setSlide(0);
                open("photo");
              }}
            >
              {av(i)}
            </button>
            <Name i={i} />
            <small>@{handles[i]}</small>
            <p>{bios[i]}</p>
            <div className="stats">
              <span>
                <b>{photos[i].length}</b>Медиа
              </span>
              <span>
                <b>
                  {(
                    12840 -
                    i * 832 +
                    Number(d.follows.includes(i))
                  ).toLocaleString("ru")}
                </b>
                Подписчики
              </span>
              <span>
                <b>{1248 - i * 72 + Number(d.likes.includes(i))}</b>Лайки
              </span>
            </div>
            <div className="row">
              <button
                className={d.follows.includes(i) ? "secondary" : "primary"}
                onClick={(e) => toggle("follows", i, e.currentTarget)}
              >
                {d.follows.includes(i) ? (
                  <>
                    <Check />
                    Вы подписаны
                  </>
                ) : (
                  <>
                    <Plus />
                    Подписаться
                  </>
                )}
              </button>
              <button
                className="secondary"
                onClick={() => {
                  D("");
                  open("request");
                }}
              >
                <MessageCircle size={18} />
                Написать
              </button>
            </div>
            <div className="profileTwin">
              {twinCard(i)}
              <button className="clubLink" onClick={() => open("club")}>
                <Crown size={20} />{" "}
                {member(i)
                  ? `Клуб до ${expiry(i)}`
                  : `Клуб · ${clubPrice} USDC за 30 дней`}{" "}
                <ChevronRight className="right" size={17} />
              </button>
            </div>
            <div className="tabs row bioTabs">
              {["Публикации", "Эксклюзив", "Обо мне", "Общение"].map(
                (name, k) => (
                  <button
                    key={name}
                    className={bioTab === k ? "selected" : ""}
                    onClick={() => setBioTab(k)}
                  >
                    {name}
                  </button>
                ),
              )}
            </div>
            {bioTab === 1 ? (
              member(i) ? (
                <img
                  className="exclusive"
                  src={photos[i].at(-1)}
                  alt={people[i]}
                />
              ) : (
                <button className="locked" onClick={() => open("club")}>
                  <img src={avatar(i)} alt="" />
                  <LockKeyhole />
                  Вступить в клуб · 9 USDC
                </button>
              )
            ) : bioTab === 2 ? (
              <div className="intro">
                <p>{bios[i]}</p>
                <button
                  className="secondary"
                  onClick={() => {
                    startTwin(i);
                    D(prompts[i][0]);
                  }}
                >
                  {prompts[i][0]} <ArrowRight size={16} />
                </button>
              </div>
            ) : bioTab === 0 ? (
              <div className="profilepost">{post(i)}</div>
            ) : (
              <>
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
            )}
          </section>
        )}
        {page === "inbox" && (
          <section>
            {!chats.length && !requests.length && (
              <div className="empty">
                <MessageCirclePlus />
                <h2>Начните общение</h2>
                <p>Найдите автора и отправьте запрос</p>
              </div>
            )}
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
                      <Name i={j} />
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
              .sort((a, b) => Number(!!d.requests[b]) - Number(!!d.requests[a]))
              .map((j) => (
                <div className="line row" key={j}>
                  {person(j)}
                  <button className="follow" onClick={() => open("request", j)}>
                    {d.requests[j] ? "Запрос создан" : "Запросить общение"}
                  </button>
                </div>
              ))}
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
            {response(`Привет, ${d.nickname}! ${bios[i]} О чём поговорим?`)}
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
        {page === "new" && (
          <Composer
            story={story}
            done={() => {
              go("home", 0, true);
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
        {page === "creator" && (
          <section>
            <button className="line row" onClick={() => open("name")}>
              <img className="avatar" src="/8.jpg" alt="" />
              {d.nickname}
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
                    "Удалить демопрофиль, включая подписки и историю чатов, и перейти к выбору роли? Посты и истории останутся в этом браузере.",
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
                  {["Доход, USDC", "Активные фанаты", "Генерации"].map(
                    (s, k) => (
                      <div key={s}>
                        <b>{["2 860", "342", "1 786"][k]}</b>
                        {s}
                      </div>
                    ),
                  )}
                </div>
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
      <aside className="rail">
        <nav>
          {[
            "home",
            "search",
            "inbox",
            "twins",
            "activity",
            "saved",
            "creator",
          ].map((p, k) => (
            <button
              key={p}
              className={
                (page === p || (p === "twins" && page === "chat")
                  ? "active "
                  : "") + p
              }
              onClick={() => {
                if (p === "activity") setActivity(0);
                go(p, 0, true);
              }}
            >
              <img
                className="menuArt"
                src={
                  [
                    "/nav0.webp",
                    "/nav1.webp",
                    "/nav2.webp",
                    "/bot.webp",
                    "/nav4.webp",
                    "/icon1.webp",
                    "/nav5.webp",
                  ][k]
                }
                alt=""
              />
              {
                [
                  "Лента",
                  "Обзор",
                  "Сообщения",
                  "ИИ-двойники",
                  "Активность",
                  "Сохранённое",
                  "Профиль",
                ][k]
              }
            </button>
          ))}
        </nav>
        <button
          className="primary createPost"
          onClick={() => {
            setStory(false);
            go("new");
          }}
        >
          <Plus size={21} /> Создать пост
        </button>
        <div className="railLevel">{levelCard}</div>
        <a className="zip" href="/Twinfy.zip" download>
          <Download size={16} /> Скачать ZIP
        </a>
      </aside>
      <aside className="extra">
        {page !== "twins" && (
          <div className="robotCard">
            <h3>ИИ-двойники</h3>
            <p>
              Общайтесь с ИИ-копиями
              <br />
              любимых креаторов
            </p>
            <button onClick={() => go("twins")}>
              Попробовать <ArrowRight size={16} />
            </button>
            <img src="/bot.webp" alt="" />
          </div>
        )}
        <div className="suggest">
          <h3>
            Рекомендации
            <button className="right" onClick={() => go("search")}>
              Все <ChevronRight size={16} />
            </button>
          </h3>
          {!suggestions.length && <small>Новых рекомендаций пока нет</small>}
          {suggestions.map((j) => (
            <div className="row" key={j}>
              {person(j)}
              <button
                aria-label={
                  (d.follows.includes(j)
                    ? "Отписаться от "
                    : "Подписаться на ") + people[j]
                }
                className="round"
                onClick={(e) => toggle("follows", j, e.currentTarget)}
              >
                {d.follows.includes(j) ? <Check /> : <Plus />}
              </button>
            </div>
          ))}
        </div>
        <button className="walletTile" onClick={() => open("wallet")}>
          <img src="/nav6.webp" width="52" alt="" />
          <span>
            Кошелёк<small>{d.mask ? "••••" : money(d.balance)} USDC</small>
          </span>
          <ChevronRight className="right" />
        </button>
      </aside>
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
