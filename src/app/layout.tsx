import type { Metadata } from "next";
import { Preferences, SkipLink } from "@/components/shell/preferences";
import "@fontsource/noto-sans-sinhala/sinhala-400.css";
import "@fontsource/noto-sans-tamil/tamil-400.css";
import { atkinson, atkinsonMono, gabarito } from "./fonts";
import "./globals.css";
import "./reading.css";
import "./controls.css";
import "./theme.css";
import "./tools.css";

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
        atkinson.variable,
        gabarito.variable,
        atkinsonMono.variable,
      ].join(" ")}
    >
      <body>
        <SkipLink />
        <Preferences />
        {children}
      </body>
    </html>
  );
}
