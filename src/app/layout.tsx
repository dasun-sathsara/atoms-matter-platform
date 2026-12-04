import type { Metadata } from "next";
import { Preferences } from "@/components/shell/preferences";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/plus-jakarta-sans/wght.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Atoms & Matter", template: "%s · Atoms & Matter" },
  description: "A four-week Sri Lankan Grade 9 to 10 science bridge.",
  other: { "page-type": "software", "site-kind": "software" },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-type="software">
      <body>
        <a className="skip" href="#main-content">
          Skip to content
        </a>
        <Preferences />
        {children}
      </body>
    </html>
  );
}
