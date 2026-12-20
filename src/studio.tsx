"use client";
import { useState, useEffect } from "react";
import { ChevronDown, Sparkles, X, Upload } from "lucide-react";
import { sample } from "./sample";
import {
  previewVoice,
  library,
  putAsset,
  eraseAsset,
  testTwin,
} from "./actions";
import { readFile } from "./stories";
type Profile = Record<string, string>;
export default function Studio({
  p,
  change,
  nick,
  flush,
}: {
  p: Profile;
  change: (next: Profile) => void;
  nick: string;
  flush: () => Promise<void>;
}) {
  const [sound, soundSet] = useState("");
  const [files, F] = useState<Awaited<ReturnType<typeof library>>>([]),
    [busy, L] = useState(false),
    [info, E] = useState(""),
    [testing, T] = useState(false),
    [messages, M] = useState<string[]>([]),
    [draft, D] = useState(""),
    [stop, S] = useState(false),
    [mode, A] = useState("");
  useEffect(() => {
    library()
      .then(F)
      .catch(() => E("Хранилище недоступно"));
  }, []);
  const set = (k: string, v: string) => change({ ...p, [k]: v });
  const field = (
    key: string,
    label: string,
    placeholder = "",
    number = false,
  ) => (
    <label className="field">
      {label}
      <input
        type={number ? "number" : "text"}
        min={number ? 0 : undefined}
        max={number ? 99999 : undefined}
        maxLength={140}
        placeholder={placeholder}
        value={p[key] ?? ""}
        onChange={(e) =>
          set(
            key,
            number && e.target.value
              ? String(
                  Math.max(
                    key === "count" || key === "days" ? 1 : 0,
                    Math.min(99999, Number(e.target.value)),
                  ),
                )
              : e.target.value,
          )
        }
      />
    </label>
  );
  const area = (key: string, label: string, hint: string) => (
    <label className="field">
      {label}
      <textarea
        maxLength={650}
        placeholder={hint}
        value={p[key] || ""}
        onChange={(e) => set(key, e.target.value)}
      />
    </label>
  );
  const check = (key: string, label = key, toggle = true) => (
    <label key={key} className="line">
      {label}
      <input
        className={toggle ? "switcher" : ""}
        type="checkbox"
        checked={!!p[key]}
        onChange={(e) => set(key, e.target.checked ? "да" : "")}
      />
    </label>
  );
  const choose = (key: string, label: string, values: string[]) => (
    <div className="field">
      {label}
      <div className="choices">
        {values.map((v) => (
          <button
            key={v}
            aria-pressed={(p[key] || values[0]) === v}
            onClick={() => set(key, v)}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
  const group = (name: string, content: React.ReactNode) => (
    <details>
      <summary>
        {name}
        <ChevronDown size={18} />
      </summary>
      {content}
    </details>
  );
  const src = (kind: string) => {
    const f = files.find((f) => f.kind === kind);
    return f ? "/api/media/" + f.id : "";
  };
  const photos = files.filter((f) => f.kind === "photo");
  async function upload(kind: string, list: File[]) {
    L(true);
    soundSet("");
    E("");
    try {
      for (const file of list) {
        if (file.size > 8 * 1024 * 1024) throw Error("Максимум 8 МБ на файл");
        const data = await readFile(file);
        if (kind === "voice") {
          const audio = new Audio(data);
          const duration = await new Promise<number>((ok, no) => {
            audio.onloadedmetadata = () => ok(audio.duration);
            audio.onerror = no;
          });
          if (!Number.isFinite(duration) || duration < 60 || duration > 120)
            throw Error("Загрузите аудио длиной 60–120 секунд");
        }
        F(await putAsset(kind, data));
      }
    } catch (e) {
      E(
        e instanceof Error && e.message.length < 70
          ? e.message
          : "Не удалось загрузить файл. Проверьте формат.",
      );
    } finally {
      L(false);
    }
  }
  const picker = (kind: string, title: string, audio = false) => (
    <>
      <label className="secondary">
        <Upload size={18} />
        {busy ? "Подождите…" : title}
        <input
          hidden
          type="file"
          disabled={busy}
          multiple={kind === "photo"}
          accept={
            audio
              ? "audio/mpeg,audio/ogg,audio/mp4,audio/wav"
              : "image/jpeg,image/png,image/webp"
          }
          onChange={(e) => {
            const list = Array.from(e.target.files || []);
            e.target.value = "";
            if (list.length)
              upload(
                kind,
                kind === "photo" ? list.slice(0, 20 - photos.length) : list,
              );
          }}
        />
      </label>
      {audio && src(kind) && (
        <>
          <audio controls src={src(kind)} />
          <button
            onClick={() =>
              eraseAsset(files.find((f) => f.kind === kind)!.id).then(F)
            }
          >
            Удалить запись
          </button>
        </>
      )}
      {info && <small>{info}</small>}
    </>
  );
  async function send() {
    if (!draft.trim() || busy) return;
    L(true);
    const text = draft.trim();
    D("");
    try {
      await flush();
      const r = await testTwin(text, messages);
      A(r.demo ? "Демо · примеры ответов" : "ИИ · GPT-6.3 Astra");
      M([...messages, text, r.answer]);
      S(r.stop);
    } catch {
      A("Не удалось получить ответ. Проверьте подключение к ИИ.");
      D(text);
    } finally {
      L(false);
    }
  }
  return (
    <div className="studio">
      <h2>Мой ИИ-двойник</h2>
      <div className="row twinCard">
        {src("cover") && <img className="avatar" src={src("cover")} alt="" />}
        <div>
          <strong>{p.name || nick}</strong>
          <small>{p.bio || "Добавьте описание для фанатов"}</small>
        </div>
      </div>
      {check("online", p.online ? "Двойник онлайн" : "Двойник на паузе")}
      {group(
        "Образ и характер",
        <>
          {field("name", "Имя или ник", nick)}
          {area("bio", "О себе", "Что увидят фанаты на карточке")}
          {choose("tone", "Манера речи", [
            "Нежная",
            "Дерзкая",
            "Саркастичная",
            "Игривая",
            "Девушка по соседству",
          ])}
          {choose("flirt", "Флирт", [
            "Сдержанно",
            "Средне",
            "Максимально откровенно",
          ])}
          {choose("length", "Ответы", ["Короткие фразы", "Развёрнутые"])}
          {check("swear", "Разрешить мат")}
          {check("emoji", "Использовать эмодзи")}
          {area(
            "facts",
            "Легенда и стоп-факты",
            "Живу у моря, люблю кошек. Не называю свой город.",
          )}
        </>,
      )}
      {group(
        "Голос и внешность",
        <>
          {picker("cover", "Сменить обложку")}
          <h3>Фото для обучения · {photos.length}/20</h3>
          <small>
            10–20 своих фото. Загрузка сохраняет материалы, но не запускает
            обучение.
          </small>
          <div className="samples">
            {photos.map((f) => (
              <button
                key={f.id}
                aria-label="Удалить фото"
                onClick={() => eraseAsset(f.id).then(F)}
              >
                <img src={"/api/media/" + f.id} alt="" />
                <X size={18} />
              </button>
            ))}
          </div>
          {photos.length < 20 && picker("photo", "Добавить фото")}
          <h3>Голос · 1–2 минуты</h3>
          {picker("voice", "Загрузить образец", true)}
          <small>
            Выше — ваш оригинал. Для синтеза отдельно запишите точную фразу
            согласия:
          </small>
          <p>
            Я являюсь владельцем этого голоса и даю согласие OpenAI на
            использование этого голоса для создания модели синтетического
            голоса.
          </p>
          {picker("consent", "Запись согласия", true)}
          <small>
            По нажатию кнопки первые 50 секунд образца и согласие передаются в
            OpenAI для создания персонального голоса. Требуется доступ к Custom
            Voices.
          </small>
          <button
            className="secondary"
            disabled={busy || !src("voice") || !src("consent")}
            onClick={async () => {
              L(true);
              try {
                const res = await previewVoice(await sample(src("voice")));
                if (res.audio) soundSet(res.audio);
                else E(res.error || "Ошибка синтеза");
              } catch {
                E("Не удалось создать превью");
              } finally {
                L(false);
              }
            }}
          >
            Послушать, как звучит мой двойник
          </button>
          {sound && <audio autoPlay controls src={sound} />}
          <h3>Разрешённые образы</h3>
          {[
            "Бельё",
            "Купальник",
            "Домашний стиль",
            "Косплей",
            "Вечернее платье",
          ].map((t) => check(t, t, false))}
        </>,
      )}
      {group(
        "Мои границы",
        <>
          <small>Отметьте только то, что можно обсуждать или показывать.</small>
          {[
            "Адрес",
            "Возраст",
            "Флирт",
            "Встречи",
            "Фетиши",
            "Ролевые игры",
            "Фото по запросу",
            "Голосовые",
          ].map((t) => check(t, t, false))}
          {area(
            "forbidden",
            "Запрещённые слова и темы",
            "Через запятую или с новой строки",
          )}
          {choose("refusal", "Если фанат переходит черту", [
            "Мягко сменить тему",
            "Завершить диалог",
          ])}
        </>,
      )}
      {group(
        "Цены и заработок",
        <>
          <small>
            Прайс в долларах · автоматические списания не подключены
          </small>
          {field("month", "Подписка на месяц, $", "0", true)}
          {field("chat", "Вход в чат, $", "0", true)}
          {field("audioPrice", "Голосовое, $", "0", true)}
          {field("photoPrice", "Фото по запросу, $", "0", true)}
          {check("slots", "VIP · личное общение")}
          {p.slots && (
            <>
              {field("cost", "Цена места, $", "0", true)}
              {field("count", "Количество мест", "5", true)}
              <small>
                В боте: /vip и Telegram ID фаната. Доступ на 30 дней.
              </small>
            </>
          )}
        </>,
      )}
      {group(
        "Автосообщения",
        <>
          {area("hello", "Приветствие", "Привет! Как дела?")}
          {picker("hello", "Голосовое приветствие", true)}
          {check("remind", "Напомнить о себе")}
          {p.remind && field("days", "Дней без ответа", "2", true)}
        </>,
      )}
      {group(
        "Статус и приватность",
        <>
          {check("online", "Двойник онлайн")}
          <h3>Уведомления в Telegram</h3>
          {check("notifyBounds", "Нарушение границ")}
          {check("notifyVip", "Покупка VIP")}
          {check("notifyTips", "Крупные чаевые")}
          <small>Финансовые уведомления требуют подключения платежей.</small>
        </>,
      )}
      <button
        className="primary"
        onClick={() => {
          T(!testing);
          M([]);
          S(false);
          A("");
        }}
      >
        <Sparkles />
        {testing ? "Завершить тест" : "Протестировать моего двойника"}
      </button>
      {testing && (
        <div className="trial">
          <small>
            {mode ||
              "Приватный тест · ИИ доступен после проверки и подключения API"}
          </small>
          <p>{p.hello || "Привет! Как дела?"}</p>
          {messages.map((m, i) => (
            <p className={i % 2 ? "" : "out"} key={i}>
              {m}
            </p>
          ))}
          {stop ? (
            <small>Диалог завершён по правилам границ.</small>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <input
                value={draft}
                maxLength={800}
                onChange={(e) => D(e.target.value)}
                placeholder="Ваше сообщение"
              />
              <button disabled={busy}>{busy ? "…" : "Отправить"}</button>
            </form>
          )}
        </div>
      )}
      <small>Изменения сохраняются автоматически</small>
    </div>
  );
}
