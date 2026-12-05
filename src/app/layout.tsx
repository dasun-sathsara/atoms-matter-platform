import type { Metadata } from "next";
import { Preferences } from "@/components/shell/preferences";
import "@fontsource/noto-sans-sinhala/sinhala-400.css";
import "@fontsource/noto-sans-tamil/tamil-400.css";
import { geistMono, geistSans, geistSerif } from "./fonts";
import "./globals.css";
import "./reading.css";
import "./controls.css";

export const metadata: Metadata = {
  title: { default: "Atoms & Matter", template: "%s · Atoms & Matter" },
  description: "A four-week Sri Lankan Grade 9 to 10 science bridge.",
  other: { "page-type": "software", "site-kind": "software" },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-type="software"
      className={[
        geistSans.variable,
        geistSerif.variable,
        geistMono.variable,
      ].join(" ")}
    >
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
