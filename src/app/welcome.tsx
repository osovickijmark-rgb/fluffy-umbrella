import { useRef, useState } from "react";
import { BadgeCheck, Check, CircleHelp, X, ArrowRight } from "lucide-react";

export function Logo() {
  return (
    <div className="logo">
      <svg
        aria-hidden
        width="43"
        height="36"
        viewBox="0 0 48 38"
        fill="currentColor"
      >
        <path d="M6 3h26l-4 9h-8L11 35H1l9-23H2zM35 3h12l-4 9h-8l-9 23H16L25 14h5z" />
      </svg>
      Twinfy
    </div>
  );
}
const slides = [
  ["mia", "Mia Chen", "mia.chen"],
  ["1", "Sofia Ray", "sofiaray"],
  ["3", "Eva Rose", "eva.rose"],
];
export default function Welcome({
  inTelegram,
  enter,
  busy,
  error,
  cancel,
}: {
  inTelegram: boolean;
  enter: (role: string, provider?: string) => void;
  busy: boolean;
  error: string;
  cancel?: () => void;
}) {
  const [role, choose] = useState("Фанат"),
    [index, slide] = useState(0);
  const help = useRef<HTMLDialogElement>(null),
    start = useRef(0);
  const [, name, handle] = slides[index];
  return (
    <div className="gateWrap">
      <div className="twinWelcome">
        <div
          className="portraitStage"
          onTouchStart={(e) => (start.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const dx = start.current - e.changedTouches[0].clientX;
            if (Math.abs(dx) > 45)
              slide((index + Math.sign(dx) + slides.length) % slides.length);
          }}
        >
          {slides.map(([src, person], i) => (
            <img
              key={src}
              src={`/${src}.jpg`}
              alt={person}
              aria-hidden={index !== i}
              fetchPriority={i ? "low" : "high"}
            />
          ))}
          <div className="brandLine">
            <Logo />
            <button
              aria-label={cancel ? "Отменить" : "Помощь"}
              onClick={() => (cancel ? cancel() : help.current?.showModal())}
            >
              {cancel ? <X /> : <CircleHelp size={21} />}
            </button>
          </div>
          <button
            className="nextPortrait"
            aria-label="Следующий портрет"
            onClick={() => slide((index + 1) % slides.length)}
          />
          <div className="credit">
            <div aria-live="polite">
              <strong>
                {name}
                <BadgeCheck size={18} fill="var(--mint)" stroke="#121719" />
              </strong>
              <span>@{handle}</span>
            </div>
            <div className="slideMarks">
              {slides.map(([id, p], i) => (
                <button
                  key={id}
                  aria-label={p}
                  aria-pressed={index === i}
                  onClick={() => slide(i)}
                >
                  <i />
                </button>
              ))}
            </div>
          </div>
        </div>
        <section className="choice">
          <h1>{cancel ? "Сменить роль" : "Добро пожаловать!"}</h1>
          <p>Выберите свою роль на платформе</p>
          <div className="rolePair">
            {["Фанат", "Creator"].map((r, i) => (
              <button
                key={r}
                aria-pressed={r === role}
                onClick={() => choose(r)}
              >
                <i>{r === role && <Check strokeWidth={3.5} size={14} />}</i>
                <img alt="" src={`/role${i}.webp`} />
                <b>{i ? "Креатор" : "Фанат"}</b>
                <span>{i ? "Публикую контент" : "Слежу за авторами"}</span>
              </button>
            ))}
          </div>
          <button
            className="continueAs"
            disabled={busy}
            onClick={() => enter(role, inTelegram ? "Telegram" : "")}
          >
            {!cancel && (
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M2 11 20.6 3.6q2.1-.8 1.7 1.4l-2.9 15q-.3 1.7-2.2.6L10.7 16q-.9-.7.1-1.6l7.1-6.6q.5-.6-.4-.2l-9.3 5.8q-.9.5-2 .2L2 12.3q-1.6-.6 0-1.3" />
              </svg>
            )}
            {cancel
              ? "Сменить роль"
              : inTelegram
                ? "Войти через Telegram"
                : "Продолжить"}
            <ArrowRight size={20} />
          </button>
          {error && <div role="alert">{error}</div>}
          <small>
            {!inTelegram && !cancel ? "Демо без регистрации · " : ""}Продолжая,
            вы подтверждаете, что вам есть 18 лет
          </small>
        </section>
        <dialog
          ref={help}
          aria-label="Как войти"
          onClick={(e) => {
            if (e.target === help.current) help.current.close();
          }}
        >
          <section>
            <h2>Как начать?</h2>
            <p>
              Выберите «Фанат», чтобы подписываться на авторов, или «Креатор»,
              чтобы публиковать посты и истории. Роль можно изменить в меню.
            </p>
            <p>
              {inTelegram
                ? "Вход выполняется через ваш аккаунт Telegram."
                : "В браузере доступен деморежим. Для входа через Telegram откройте мини-приложение из бота."}{" "}
              Баланс и покупки — демонстрационные.
            </p>
            <button
              className="continueAs"
              onClick={() => help.current?.close()}
            >
              Понятно
            </button>
          </section>
        </dialog>
      </div>
    </div>
  );
}
