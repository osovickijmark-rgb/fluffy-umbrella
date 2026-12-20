import App from "./App";
export const dynamic = "force-dynamic";
export default function Page() {
  return <App telegramOnly={Boolean(process.env.TELEGRAM_BOT_TOKEN)} />;
}
