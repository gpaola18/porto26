import type { Metadata } from "next";
import "./proto.css";

export const metadata: Metadata = {
  title: "Prototype",
  robots: { index: false, follow: false },
};

/** No site header or footer: a prototype is just its screen. The inline
 *  script marks embedded loads (`?embed`) before first paint. */
export default function PrototypesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `if(/[?&]embed\\b/.test(location.search))document.documentElement.classList.add("embed")`,
        }}
      />
      {children}
    </>
  );
}
