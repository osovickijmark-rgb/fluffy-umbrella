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
import { Reactions } from "./social";
import { ArrowLeft, Settings, ImageIcon } from "lucide-react";
import { LivePost } from "./stories";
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
  back,
  settings,
  caption,
  onComment,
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
  back: () => void;
  settings: () => void;
  caption: string;
  onComment: (v: string) => void;
  likedIds: string[];
  like: (id: string) => void;
}) {
  const [rows, set] = useState<Entry[]>([]),
    [list, L] = useState(true);
  const refresh = () => timeline(true).then(set);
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
          "/sunset.jpg",
          "/mia.jpg",
          "/neon.jpg",
          "/0.jpg",
          "/sunset.jpg",
        ]
      : [
          images[0],
          index % 2 ? "/neon.jpg" : "/tokyo.jpg",
          index % 2 ? "/tokyo.jpg" : "/sunset.jpg",
        ];
  const samples: Entry[] = library.map((media, k) => {
    const id = `sample-${index}-${k}`,
      price = k % 3 === 2 ? 5 : 0,
      audience =
        (index === 2 && k === 0) || k % 3 === 1
          ? "vip"
          : price
            ? "paid"
            : "all";
    return {
      id,
      price,
      audience,
      media,
      name: info.nickname,
      body: !k
        ? caption
        : index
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
      likes: k
        ? 320 - k * 36
        : [1248, 963, 850, 692, 480, 326, 215, 193, 172, 168, 123, 97][index],
      comments: [],
      locked:
        !owner &&
        (price ? !unlocked.includes(id) : audience === "vip" && !member),
    };
  });
  const posts = [...rows.filter((p) => !p.expires), ...samples];
  const tabs = ["Все", "Бесплатные", "Купленные", "Закрытые"];
  const shown = posts.filter(
    (p) => [true, p.audience === "all", unlocked.includes(p.id), p.locked][tab],
  );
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
      <div className="profilePost" id={"post-" + p.id}>
        <div className="row">
          <img className="avatar" src={info.portrait} alt="" />
          <strong>
            {info.nickname}
            <BadgeCheck size={16} />
          </strong>
          {p.audience !== "all" && <Crown className="right" size={19} />}
        </div>
        <p>{p.body}</p>
        <img className="postPic" src={p.media} alt={p.body} />
        <Reactions
          id={p.id}
          name={info.nickname}
          src={p.media}
          body={p.body}
          base={p.likes}
          onLike={(active) => {
            if (active !== p.liked) like(p.id);
          }}
          onComment={onComment}
        />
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
          <button className="panBack" aria-label="Назад" onClick={back}>
            <ArrowLeft size={21} />
          </button>
          {owner && (
            <button
              className="panSettings"
              aria-label="Настройки"
              onClick={settings}
            >
              <Settings size={20} />
            </button>
          )}
          {owner && (
            <button aria-label="Изменить обложку" onClick={() => open("edit")}>
              <Camera size={19} />
            </button>
          )}
        </div>
        <div className="details">
          <div className="portraitWrap">
            <div className="portraitBtn">
              <img src={info.portrait} alt={info.nickname} />
            </div>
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
                <BadgeCheck size={23} fill="#141414" color="white" />
                {[0, 4, 2].includes(index) && (
                  <small className="online">В СЕТИ</small>
                )}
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
          {!owner && (
            <button className="joinClub" onClick={() => open("club")}>
              <Crown size={20} />
              {member ? "Вы в клубе" : "Открыть доступ"}
              <span className="right">
                {member ? "Условия" : "9 USDC / мес."}
              </span>
            </button>
          )}
        </div>
      </div>
      <div className="postTabs">
        {[ImageIcon, LayoutGrid].map((Icon, k) => (
          <button
            key={k}
            aria-label={k ? "Сетка" : "Список"}
            aria-pressed={list === !k}
            onClick={() => L(!k)}
          >
            <Icon />
            {posts.length}
          </button>
        ))}
      </div>
      <div className="postFilters">
        {tabs.map((t, k) => (
          <button key={k} aria-pressed={tab === k} onClick={() => changeTab(k)}>
            {t}
            {k === 0 ? " " + posts.length : ""}
          </button>
        ))}
      </div>
      {!shown.length && <p className="pad">Нет публикаций в этой категории</p>}
      <div className={list ? "mediaList" : "mediaWall"}>
        {shown.map((p) =>
          list && !p.locked ? (
            <div key={p.id}>{full(p)}</div>
          ) : (
            <div
              key={p.id}
              id={"post-" + p.id}
              className={"mediaTile " + (p.locked ? "restricted" : "")}
            >
              {p.video && p.media ? (
                <video controls playsInline src={p.media} />
              ) : p.media ? (
                <img
                  src={p.media}
                  alt={p.locked ? "Закрытая публикация" : p.body}
                />
              ) : (
                <span>{p.body}</span>
              )}
              {p.locked && (
                <button className="gateUnlock" onClick={() => unlock(p)}>
                  <LockKeyhole />
                  <span>
                    {p.price ? `Открыть за ${p.price} USDC` : "Вступить в клуб"}
                  </span>
                </button>
              )}
            </div>
          ),
        )}
      </div>
    </div>
  );
}
