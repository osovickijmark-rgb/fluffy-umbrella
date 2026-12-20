import { useRef, useState, useEffect } from "react";
import {
  House,
  ChartNoAxesCombined,
  Repeat2,
  Search,
  PanelsTopLeft,
  MessagesSquare,
  Bell,
  Gift,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
  Wallet,
  CircleUserRound,
  Bookmark,
  UsersRound,
  Crown,
  Settings,
  Plus,
  Check,
  BadgeCheck,
  Sparkles,
  Activity,
  SquarePen,
  Trophy,
  Percent,
  ImagePlus,
  MessageCircle,
} from "lucide-react";
import { Logo } from "./welcome";

export const trials = [5, 11, 2, 6, 10, 8, 4, 7];
export const days = [7, 30, 7, 14, 7, 3, 14, 7];
export const deals = [8, 3, 9, 0, 7, 1, 10];
export const discount = (j: number) =>
  [70, 50, 30, 50, 20, 40, 30][deals.indexOf(j)] || 0;
const collections = [trials, deals, [9, 10, 7, 2, 4, 11, 5]];
export const groups = ["Бесплатный доступ", "Скидки", "Новинки на Twinfy"];

type Links = { go: (p: string) => void; open: (m: string) => void };
export function Navigation({
  creator,
  face,
  switchRole,
  page,
  go,
  open,
  name,
  balance,
  notify,
  unread,
  create,
  following,
  level,
}: Links & {
  creator: boolean;
  face: string;
  switchRole: () => void;
  page: string;
  name: string;
  balance: string;
  notify: () => void;
  unread: boolean;
  create: () => void;
  following: () => void;
  level: number;
}) {
  const [drawer, set] = useState(false);
  useEffect(() => {
    if (!drawer) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") set(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", escape);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", escape);
    };
  }, [drawer]);
  const links = [
    ["home", "Главная", House],
    ["feed", "Лента", PanelsTopLeft],
    creator
      ? (["new", "Создать", Plus] as const)
      : (["search", "Поиск", Search] as const),
    ["inbox", "Чаты", MessageCircle],
  ] as const;
  const menu = [
    ["Мой профиль", CircleUserRound, () => go(creator ? "profile" : "creator")],
    ["Кошелёк", Wallet, () => open("wallet")],
    ["Коллекция", Bookmark, () => go("saved")],
    ["Подписки", UsersRound, following],
    ["Мой уровень", Trophy, () => open("level")],
    ["ИИ-двойники", Sparkles, () => go("twins")],
    ["Активность", Activity, () => go("activity")],
    ["Скидки", Percent, () => go("group1")],
    ["Пригласить друзей", Gift, () => open("invite")],
    ["Статистика", ChartNoAxesCombined, () => go("stats")],
    ["Сменить роль", Repeat2, switchRole],
    ["Настройки профиля", Settings, () => go("creator")],
  ] as const;
  return (
    <>
      <div
        className={
          "tfTop " + (page === "home" || page === "profile" ? "" : "inside")
        }
      >
        <div className="tfBar">
          <button
            aria-label="Twinfy"
            className="tfLogo"
            onClick={() => go("home")}
          >
            <Logo />
          </button>
          <div className="tfLinks" role="navigation">
            {links.map(([id, text, Icon]) => (
              <button
                key={id}
                aria-current={
                  page === id || (page === "chat" && id === "inbox")
                    ? "page"
                    : undefined
                }
                onClick={() => (id === "new" ? create() : go(id))}
              >
                <Icon size={21} />
                {text}
              </button>
            ))}
            <button className="tfMobile" onClick={() => set(true)}>
              <img src={face} alt="" />
              Меню
            </button>
          </div>
          <div className="tfActions">
            <button className="tfInvite" onClick={() => open("invite")}>
              <Gift size={18} />
              Пригласить
            </button>
            <button
              className="tfBell"
              aria-label="Уведомления"
              onClick={notify}
            >
              <Bell size={22} />
              {unread && <i />}
            </button>
            <button
              aria-label="Меню"
              className="tfAccount"
              onClick={() => set(true)}
            >
              <img src={face} alt="" />
              <ChevronDown size={17} />
            </button>
          </div>
        </div>
      </div>
      {drawer && (
        <div className="tfShade" onClick={() => set(false)}>
          <div
            className="tfDrawer"
            role="dialog"
            aria-label="Меню"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="tfIdentity">
              <img src={face} alt="" />
              <b>{name}</b>
              <button aria-label="Закрыть" onClick={() => set(false)}>
                <X />
              </button>
            </div>
            {menu
              .filter(([label]) => creator || label !== "Статистика")
              .map(([label, Icon, action], k) => (
                <button
                  key={label}
                  onClick={() => {
                    set(false);
                    action();
                  }}
                >
                  <Icon size={22} />
                  {label}
                  {k === 1 && <span>{balance} USDC</span>}
                  {k === 4 && <span>{level}</span>}
                </button>
              ))}
            <button
              className="tfCredit"
              onClick={() => {
                set(false);
                open("topup");
              }}
            >
              Пополнить баланс <Plus size={20} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

type Data = {
  names: string[];
  handles: string[];
  avatar: (j: number) => string;
  follows: number[];
  profile: (j: number) => void;
  follow: (j: number, el: HTMLElement) => void;
  trial: (j: number) => void;
  deal: (j: number, discounted: boolean) => void;
  member: (j: number) => boolean;
  used: number[];
  go: (p: string) => void;
  group: number;
};
function Collection({ g, data }: { g: number; data: Data }) {
  const ref = useRef<HTMLDivElement>(null);
  const {
    group,
    go,
    profile,
    names,
    avatar,
    trial,
    deal,
    member,
    used,
    follows,
    follow,
  } = data;
  const [edges, change] = useState([true, false]);
  function check() {
    const el = ref.current;
    if (el)
      change([
        el.scrollLeft < 2,
        el.scrollWidth - el.clientWidth - el.scrollLeft < 2,
      ]);
  }
  useEffect(() => {
    const r = new ResizeObserver(check);
    if (ref.current) r.observe(ref.current);
    return () => r.disconnect();
  }, []);
  function move(n: number) {
    const el = ref.current;
    if (el)
      el.scrollBy({
        left:
          n *
          (el.children[1].getBoundingClientRect().left -
            el.children[0].getBoundingClientRect().left),
        behavior: "smooth",
      });
  }
  return (
    <div className="tfCollection">
      {group < 0 && (
        <div className="tfHeading">
          <h2>{groups[g]}</h2>
          <button onClick={() => go("group" + g)}>
            Все <ChevronRight size={16} />
          </button>
          {[-1, 1].map((n, k) => (
            <button
              key={k}
              className="tfArrow"
              aria-label={n === 1 ? "Дальше" : "Назад"}
              disabled={edges[k]}
              onClick={() => move(n)}
            >
              {k ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>
          ))}
        </div>
      )}
      <div
        className={"tfTrack " + (group < 0 ? "" : "tfGrid")}
        ref={ref}
        onScroll={check}
      >
        {collections[g].map((j, k) => {
          const active = member(j),
            subscribed = follows.includes(j),
            free = g === 0 && !used.includes(j);
          return (
            <div className="tfCard" key={j}>
              <button className="tfPicture" onClick={() => profile(j)}>
                <img src={avatar(j)} alt={names[j]} />
                {g === 1 && <span>−{discount(j)}%</span>}
              </button>
              <button className="tfName" onClick={() => profile(j)}>
                {names[j]}
                <BadgeCheck />
              </button>
              <p>
                {g === 0
                  ? active
                    ? "Доступ открыт"
                    : free
                      ? `Бесплатно ${days[k]} ${days[k] === 3 ? "дня" : "дней"}`
                      : "Пробный период завершён"
                  : g === 1
                    ? `${(9 * (1 - discount(j) / 100)).toFixed(2)} USDC / месяц`
                    : "Бесплатно"}
              </p>
              <button
                className="tfBlack"
                onClick={(e) =>
                  g === 2
                    ? follow(j, e.currentTarget)
                    : free && !active
                      ? trial(j)
                      : deal(j, g === 1)
                }
              >
                {g === 2
                  ? subscribed
                    ? "Вы подписаны"
                    : "Подписаться"
                  : active
                    ? "Открыть клуб"
                    : free
                      ? "Попробовать"
                      : "Вступить в клуб"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
export default function Discovery(data: Data) {
  const { group, go, follows, avatar, profile, names, handles, follow } = data;
  const progress = Math.min(3, follows.length);
  if (group >= 0)
    return (
      <div className="tfDiscover">
        <Collection g={group} data={data} />
      </div>
    );
  return (
    <div className="tfDiscover">
      <div className="tfStart">
        <div>
          <h1>
            {progress === 3 ? "Ваша лента готова" : "Создайте свою ленту"}
          </h1>
          <p>В ленте появятся публикации авторов, на которых вы подписаны.</p>
        </div>
        {progress === 3 ? (
          <button className="tfBlack" onClick={() => go("feed")}>
            Открыть ленту <ChevronRight size={19} />
          </button>
        ) : (
          <div className="tfProgress">
            <div>
              Добавьте 3 авторов в ленту <span>{progress} из 3</span>
            </div>
            <div>
              {[0, 1, 2].map((n) => (
                <i key={n} className={n < progress ? "done" : ""} />
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="tfPopular">
        <h2>Популярные за неделю</h2>
        {[1, 0, 3].map((j, k) => (
          <div className="tfRank" key={j}>
            <span>{k + 1}</span>
            <button className="tfPerson" onClick={() => profile(j)}>
              <img src={avatar(j)} alt="" />
              <div>
                <div className="tfName">
                  {names[j]}
                  <BadgeCheck />
                </div>
                <p>@{handles[j]}</p>
              </div>
            </button>
            <button
              className={"tfBlack " + (follows.includes(j) ? "tfOn" : "")}
              onClick={(e) => follow(j, e.currentTarget)}
            >
              {follows.includes(j) ? (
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
          </div>
        ))}
      </div>
      {groups.map((name, g) => (
        <Collection data={data} g={g} key={name} />
      ))}
      <button className="tfExplore" onClick={() => go("search")}>
        Все авторы <ChevronRight size={18} />
      </button>
    </div>
  );
}
