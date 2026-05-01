import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata = {
  title: "Использование нейросетей в учёбе",
  description: "Опрос об использовании нейросетей в образовании",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru" className={`${geist.variable} antialiased`}>
      <body className="bg-gray-50 text-gray-900 min-h-screen">{children}</body>
    </html>
  );
}
