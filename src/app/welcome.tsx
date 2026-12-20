import { useState, useRef } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  CircleHelp,
  X,
  ChevronLeft,
  ChevronRight,
  BadgeCheck,
  ShieldCheck,
  Wallet,
  ChevronDown,
} from "lucide-react";

export function Logo() {
  return (
    <div className="logo">
      <svg
        aria-hidden="true"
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
const wallets = [
  "Trust Wallet",
  "OKX Wallet",
  "MetaMask",
  "WalletConnect",
  "Другой кошелёк",
];
function Mark({ n }: { n: number }) {
  return (
    <span className={"provider p" + n} aria-hidden="true">
      {n === 0 ? (
        <svg viewBox="0 0 24 24">
          <path fill="white" d="M12 1 22 5v7c0 5-5 9-10 11C7 21 2 17 2 12V5z" />
          <path fill="#78dfff" d="M12 1 22 5v7c0 5-5 9-10 11z" />
        </svg>
      ) : n === 1 ? (
        <svg viewBox="0 0 24 24" fill="white">
          <path d="M0 0h8v8H0zM16 0h8v8h-8zM8 8h8v8H8zM0 16h8v8H0zM16 16h8v8h-8z" />
        </svg>
      ) : n === 2 ? (
        <svg viewBox="0 0 32 32">
          <path
            fill="#e37521"
            d="M1 2l15 6 15-6-2 11 2 12-8 3-7 2-7-2-8-3 2-12z"
          />
          <path fill="#793b22" d="M1 2l15 6-6 4-7 1zm30 0L16 8l6 4 7 1z" />
          <path
            fill="#ffaf61"
            d="M3 13l10 2 3 11-7 2 2-7zm26 0-10 2-3 11 7 2-2-7z"
          />
          <path fill="#222" d="M8 17l5 1v2zm16 0-5 1v2zM13 25h6l-1 3h-4z" />
        </svg>
      ) : (
        <Wallet size={18} />
      )}
    </span>
  );
}
const slides = [
  ["0", "Mia Chen", "mia.chen"],
  ["1", "Sofia Ray", "sofiaray"],
  ["3", "Eva Rose", "eva.rose"],
];
export default function Welcome({
  inTelegram,
  enter,
  busy,
  error,
}: {
  inTelegram: boolean;
  enter: (role: string, wallet?: string) => void;
  busy: boolean;
  error: string;
}) {
  const [role, choose] = useState("Фанат");
  const [walletsOpen, show] = useState(false);
  const [index, slide] = useState(0);
  const help = useRef<HTMLDialogElement>(null);
  const touch = useRef(0);
  const [image, name, handle] = slides[index];
  const move = (direction: number) =>
    slide((i) => (i + direction + slides.length) % slides.length);
  return (
    <div className="login">
      <div
        className="spotlight"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 55) move(dx < 0 ? 1 : -1);
        }}
      >
        <img
          key={image}
          src={`/${image}.jpg`}
          alt={name}
          fetchPriority="high"
        />
        <svg className="love" viewBox="0 0 130 120" aria-hidden="true">
          <path d="M83 100C48 83 2 59 10 30C17 5 51 15 68 51C64 -8 111 -4 111 29Q112 54 78 109" />
        </svg>
        <svg className="rays" viewBox="0 0 100 90" aria-hidden="true">
          <path d="M11 46Q15 25 24 8M36 55L67 24M54 77L92 66" />
        </svg>
        <div className="byline">
          <div aria-live="polite">
            <strong>
              {name}
              <BadgeCheck fill="white" color="#24211e" />
            </strong>
            <span>@{handle}</span>
          </div>
          <button aria-label="Предыдущий креатор" onClick={() => move(-1)}>
            <ChevronLeft />
          </button>
          <button aria-label="Следующий креатор" onClick={() => move(1)}>
            <ChevronRight />
          </button>
        </div>
        <div className="progressRow">
          {slides.map(([id, label], i) => (
            <button
              key={id}
              aria-label={label}
              aria-current={index === i}
              onClick={() => slide(i)}
            />
          ))}
        </div>
      </div>
      <div className="signarea">
        <div className="signbar">
          <Logo />
          <button onClick={() => help.current?.showModal()}>
            <CircleHelp size={19} />
            Помощь
          </button>
        </div>
        <div className="signform">
          {!walletsOpen ? (
            <>
              <h1>Добро пожаловать!</h1>
              <p>Выберите свою роль на платформе</p>
              <div className="rolegrid">
                {["Фанат", "Creator"].map((value, k) => (
                  <button
                    key={value}
                    disabled={busy}
                    aria-pressed={role === value}
                    onClick={() => choose(value)}
                  >
                    <span className="tick">
                      {role === value && <Check size={15} strokeWidth={3.5} />}
                    </span>
                    {k ? <BadgeCheck size={32} /> : <ShieldCheck size={32} />}
                    <b>{k ? "Креатор" : "Фанат"}</b>
                    <span>
                      {k ? (
                        <>
                          Создаю контент
                          <br />и зарабатываю
                        </>
                      ) : (
                        <>
                          Слежу за любимыми
                          <br />
                          креаторами
                        </>
                      )}
                    </span>
                  </button>
                ))}
              </div>
              <button
                className="goButton"
                disabled={busy}
                onClick={() => enter(role)}
              >
                Войти в демо <ArrowRight size={22} />
              </button>
              <div className="orline">или</div>
              {inTelegram ? (
                <button
                  className="alternative"
                  disabled={busy}
                  onClick={() => enter(role, "Telegram")}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="12" fill="#289FDA" />
                    <path
                      fill="white"
                      d="M4 11.5 19 5.8l-2.5 12.7-6.4-4.7 6-5.2-7.8 4.5Z"
                    />
                  </svg>
                  Войти через Telegram
                </button>
              ) : (
                <button className="alternative" onClick={() => show(true)}>
                  <span className="coins">
                    {[0, 1, 2].map((n) => (
                      <Mark key={n} n={n} />
                    ))}
                  </span>
                  Войти через кошелёк <ChevronDown size={18} />
                </button>
              )}
              <div className="privacy">
                <ShieldCheck size={17} />
                Демо без регистрации
              </div>
            </>
          ) : (
            <>
              <button className="goBack" onClick={() => show(false)}>
                <ArrowLeft size={19} />
                Назад
              </button>
              <h1>Выберите кошелёк</h1>
              <p>Демо-вход без подключения реального кошелька</p>
              {wallets.map((wallet, n) => (
                <button
                  className="alternative providerRow"
                  disabled={busy}
                  key={wallet}
                  onClick={() => enter(role, wallet)}
                >
                  <Mark n={n} />
                  {wallet}
                  <ChevronRight className="right" size={18} />
                </button>
              ))}
            </>
          )}
          {error && <div role="alert">{error}</div>}
        </div>
        <div className="ageNote">
          Продолжая, вы подтверждаете, что вам есть 18 лет
        </div>
      </div>
      <dialog
        ref={help}
        aria-label="Помощь со входом"
        onClick={(e) => {
          if (e.target === help.current) help.current.close();
        }}
      >
        <section>
          <button aria-label="Закрыть" onClick={() => help.current?.close()}>
            <X />
          </button>
          <h2>Как войти в Twinfy?</h2>
          <p>
            Выберите «Фанат», чтобы смотреть публикации и общаться с креаторами,
            или «Креатор», чтобы публиковать контент.
          </p>
          <p>
            Нажмите «Войти в демо». Регистрация не нужна. Кошельки и платежи в
            демо имитируются, реальные средства не используются.
          </p>
          <p>
            Чтобы сменить роль, откройте свой профиль и нажмите «Выйти и сменить
            роль».
          </p>
        </section>
      </dialog>
    </div>
  );
}
