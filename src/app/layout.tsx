import "@fontsource-variable/manrope";
import "./globals.css";
import "./premium.css";
export const metadata = {
  title: "Twinfy — Лента",
  description: "Креаторы и их ИИ-двойники",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
