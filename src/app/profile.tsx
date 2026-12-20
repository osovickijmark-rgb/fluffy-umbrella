import { useState, useEffect, ReactNode } from "react";
import {
  BadgeCheck,
  Plus,
  Pencil,
  Share2,
  Grid3X3,
  Crown,
  LockKeyhole,
  MessageCircle,
  LayoutGrid,
  Rows3,
  MapPin,
  X,
  Play,
  Heart,
  Camera,
  Check,
} from "lucide-react";
import { timeline, removeEntry, type Entry } from "./actions";
import { Viewer, LivePost } from "./stories";
export type Details = {
  nickname: string;
  handle: string;
  bio: string;
  city: string;
  portrait: string;
  banner: string;
};
export function Editor({
  info,
  save,
}: {
  info: Details;
  save: (d: Details) => void;
}) {
  const [v, set] = useState(info),
    [error, E] = useState("");
  async function upload(file: File | undefined, key: "portrait" | "banner") {
    if (!file) return;
    try {
      const img = await createImageBitmap(file);
      const c = document.createElement("canvas");
      const scale = Math.min(
        1,
        (key === "portrait" ? 450 : 1350) / Math.max(img.width, img.height),
      );
      c.width = img.width * scale;
      c.height = img.height * scale;
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      const url = c.toDataURL("image/jpeg", 0.78);
      img.close();
      if (url.length > 500000) throw Error();
      set((old) => ({ ...old, [key]: url }));
      E("");
    } catch {
      E("Выберите фото меньшего размера");
    }
  }
  return (
    <div className="editorBox">
      <h2>Редактировать профиль</h2>
      <div>
        {(["portrait", "banner"] as const).map((key) => (
          <label key={key}>
            <img src={v[key]} alt="" />
            <Camera size={18} />
            {key === "portrait" ? "Аватар" : "Обложка"}
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => upload(e.target.files?.[0], key)}
            />
          </label>
        ))}
      </div>
      {(["nickname", "handle", "city", "bio"] as const).map((key, k) => (
        <label key={key}>
          {["Имя", "Никнейм", "Город", "Описание"][k]}
          <input
            maxLength={k === 3 ? 160 : 32}
            value={v[key]}
            onChange={(e) => set({ ...v, [key]: e.target.value })}
          />
        </label>
      ))}
      {error}
      <button
        className="primary"
        onClick={() => {
          if (!v.nickname.trim() || !/^@?[\w.]{2,32}$/.test(v.handle))
            return E("Введите имя и ник из латинских букв, цифр, точки или _");
          save({
            ...v,
            nickname: v.nickname.trim(),
            handle: v.handle.replace(/^@/, ""),
          });
        }}
      >
        Сохранить изменения
      </button>
    </div>
  );
}
export function Profile({
  index,
  owner,
  info,
  images,
  open,
  story,
  tab,
  changeTab,
  following,
  follow,
  member,
  unlocked,
  unlock,
  chat,
  likedIds,
  like,
}: {
  index: number;
  owner: boolean;
  info: Details;
  images: string[];
  open: (m: string) => void;
  story: () => void;
  tab: number;
  changeTab: (k: number) => void;
  following: boolean;
  follow: () => void;
  member: boolean;
  unlocked: string[];
  unlock: (r: Entry) => void;
  chat: ReactNode;
  likedIds: string[];
  like: (id: string) => void;
}) {
  const [rows, set] = useState<Entry[]>([]),
    [watch, W] = useState(false),
    [list, L] = useState(false),
    [selected, S] = useState("");
  const refresh = () => timeline().then(set);
  useEffect(() => {
    if (index) return;
    refresh().catch(() => {});
    const timer = setInterval(() => refresh().catch(() => {}), 60000);
    return () => clearInterval(timer);
  }, [index]);
  const stories = rows.filter((p) => p.expires > Date.now()).reverse();
  const library =
    index === 0
      ? [
          "/tokyo.jpg",
          "/coast.jpg",
          "/cafe.jpg",
          "/neon.jpg",
          "/0.jpg",
          "/sunset.jpg",
        ]
      : [
          images[0],
          index % 2 ? "/neon.jpg" : "/sky.jpg",
          index % 2 ? "/sky.jpg" : "/sunset.jpg",
        ];
  const samples: Entry[] = library.map((media, k) => {
    const id = `sample-${index}-${k}`,
      price = k % 3 === 2 ? 5 : 0,
      audience = k % 3 === 1 ? "vip" : price ? "paid" : "all";
    return {
      id,
      price,
      audience,
      media,
      name: info.nickname,
      body: index
        ? info.bio
        : [
            "Ночной Токио — это отдельный вайб",
            "Море на закате",
            "Время для кофе",
            "Огни большого города",
            "Поймала закат",
            "До завтра!",
          ][k],
      owner: String(index),
      created: "",
      bio: "",
      chat: "",
      cover: "",
      liked: likedIds.includes(id),
      mine: false,
      video: false,
      expires: 0,
      likes: 320 - k * 36,
      comments: [],
      locked:
        !owner &&
        (price ? !unlocked.includes(id) : audience === "vip" && !member),
    };
  });
  const posts = [...rows.filter((p) => !p.expires), ...samples];
  const current = posts.find((p) => p.id === selected);
  const shown = posts.filter(
    (p) => tab === 0 || (tab === 1 ? p.audience === "vip" : p.price),
  );
  const tabs = ["Все публикации", "Эксклюзив", "Pay for see", "Общение"];
  const actions = (
    <div className="profileActions">
      {owner ? (
        <button onClick={() => open("edit")}>
          <Pencil />
          Редактировать профиль
        </button>
      ) : (
        <>
          <button onClick={follow}>
            {following ? <Check /> : <Plus />}
            {following ? "Вы подписаны" : "Подписаться"}
          </button>
          <button onClick={() => open("request")}>
            <MessageCircle />
            Написать
          </button>
        </>
      )}
      <button aria-label="Поделиться профилем" onClick={() => open("share")}>
        <Share2 />
      </button>
    </div>
  );
  function full(p: Entry) {
    return p.id.startsWith("sample-") ? (
      <div className="samplePost">
        <img src={p.media} alt={p.body} />
        <div>
          <button onClick={() => like(p.id)}>
            <Heart fill={p.liked ? "#ff5470" : "none"} />
            {p.likes + Number(p.liked)}
          </button>
          {p.body}
        </div>
      </div>
    ) : (
      <LivePost
        r={p}
        followed={following}
        follow={follow}
        refresh={refresh}
        del={async () => {
          if (confirm("Удалить публикацию?")) {
            await removeEntry(p.id);
            S("");
            refresh();
          }
        }}
      />
    );
  }
  return (
    <div className="portfolio">
      <div className="identityCard">
        <div className="panorama">
          <img src={info.banner} alt="Обложка" />
          {owner && (
            <button aria-label="Изменить обложку" onClick={() => open("edit")}>
              <Camera size={19} />
            </button>
          )}
        </div>
        <div className="details">
          <div className="portraitWrap">
            <button
              className="portraitBtn"
              onClick={() => W(true)}
              aria-label="Смотреть истории"
            >
              <img src={info.portrait} alt={info.nickname} />
            </button>
            {owner && (
              <button
                className="addMoment"
                aria-label="Добавить историю"
                title="Добавить историю"
                onClick={story}
              >
                <Plus strokeWidth={2.6} />
              </button>
            )}
          </div>
          {actions}
          <div className="introLine">
            <div>
              <div className="authorName">
                {info.nickname}
                <BadgeCheck size={24} fill="#20ce60" color="white" />
              </div>
              <div className="handleLine">
                @{info.handle}
                {info.city && (
                  <>
                    <span>·</span>
                    <MapPin size={15} />
                    {info.city}
                  </>
                )}
              </div>
            </div>
            <div className="numbers">
              {[
                posts.length,
                12840 - index * 832 + Number(following),
                28490 -
                  index * 1310 +
                  samples.filter((p) => p.liked).length +
                  rows.reduce((a, p) => a + p.likes, 0),
              ].map((n, k) => (
                <div key={k}>
                  <b>{n.toLocaleString("ru-RU")}</b>
                  {["Публикации", "Подписчики", "Лайки"][k]}
                </div>
              ))}
            </div>
          </div>
          <div className="shortBio">{info.bio}</div>
        </div>
      </div>
      <div className="mediaBar">
        <div>
          {[LayoutGrid, Crown, LockKeyhole, MessageCircle].map((Icon, k) => (
            <button
              key={k}
              aria-pressed={tab === k}
              onClick={() => changeTab(k)}
            >
              <Icon />
              {tabs[k]}
            </button>
          ))}
        </div>
        {tab !== 3 && (
          <div className="displaySwitch">
            {[Grid3X3, Rows3].map((Icon, k) => (
              <button
                aria-label={k ? "Список" : "Сетка"}
                key={k}
                aria-pressed={list === !!k}
                onClick={() => L(!!k)}
              >
                <Icon />
              </button>
            ))}
          </div>
        )}
      </div>
      {tab === 3 ? (
        <div className="chatArea">{chat}</div>
      ) : (
        <div className={list ? "mediaList" : "mediaWall"}>
          {shown.map((p) =>
            list && !p.locked ? (
              <div key={p.id}>{full(p)}</div>
            ) : (
              <button
                key={p.id}
                className={"mediaTile " + (p.locked ? "restricted" : "")}
                onClick={() => (p.locked ? unlock(p) : S(p.id))}
              >
                {p.video && p.media ? (
                  <video muted src={p.media + "#t=0.1"} />
                ) : p.media ? (
                  <img src={p.media} alt={p.body} />
                ) : (
                  <span>{p.body}</span>
                )}
                {p.locked && <LockKeyhole className="lockCenter" />}
                {(!!p.price || p.audience === "vip" || p.video) && (
                  <b>
                    {p.price ? (
                      <>
                        <LockKeyhole />
                        {p.price} USDC
                      </>
                    ) : p.audience === "vip" ? (
                      <Crown color="#ffe184" fill="#ffe184" />
                    ) : (
                      <Play />
                    )}
                  </b>
                )}
              </button>
            ),
          )}
        </div>
      )}
      {current && (
        <div className="veil" onClick={() => S("")}>
          <div
            className="sheet mediaDetail"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="close" onClick={() => S("")}>
              <X />
            </button>
            {full(current)}
          </div>
        </div>
      )}
      {watch && (
        <Viewer
          slides={stories.length ? stories : samples.slice(0, 1)}
          close={() => W(false)}
          watched={() => {}}
          del={async (id) => {
            await removeEntry(id);
            W(false);
            refresh();
          }}
        />
      )}
    </div>
  );
}
