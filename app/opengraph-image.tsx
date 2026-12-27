import { ImageResponse } from "next/og";

export const alt = "MellowInk Studio: slow line drawings and printables";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#FFF9F5",
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: 999,
              background: "#9E0B0F",
            }}
          />
          <div style={{ fontSize: 22, letterSpacing: 6, color: "#151318", opacity: 0.65 }}>
            MELLOWINK STUDIO
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 760 }}>
            <div style={{ fontSize: 76, lineHeight: 1.02, color: "#151318", letterSpacing: -2 }}>
              Free printables,
            </div>
            <div style={{ fontSize: 76, lineHeight: 1.02, color: "#9E0B0F", letterSpacing: -2 }}>
              drawn by hand.
            </div>
            <div style={{ marginTop: 22, fontSize: 28, color: "#151318", opacity: 0.6 }}>
              One ink line. One sleeping cat. Tear off a page.
            </div>
          </div>

          <svg width="260" height="240" viewBox="0 0 120 110" fill="none">
            <path
              d="M18 74c-1.6-10.4 5.4-19.6 16-22.2 2.1-.5 4.2-.7 6.3-.7 3.6 0 7 .7 10 2 1.1.5 2.6.4 3.6-.3l3.6-2.5c1.1-.8 2.5-.3 2.6 1l.5 5.2c.1 1.1.8 2 1.8 2.5 2.4 1.2 4.6 2.8 6.5 4.7 6.6 6.6 9 16.1 6.2 24.9"
              stroke="#151318"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <path
              d="M18 74c-6.2 1.4-11 6.4-12.4 12.6-1.2 5.8.6 11.7 4.7 16 3.2 3.3 7.5 5.2 12 5.3"
              stroke="#151318"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <path d="M44 58.5c.9-2.4 3.1-4 5.6-4.1M60 54.4c2.5.1 4.7 1.7 5.6 4.1" stroke="#151318" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M39 62.5l-6.5 1.5M39.5 66l-6.8 3.4M65 62.5l6.5 1.5M64.5 66l6.8 3.4" stroke="#151318" strokeWidth="1.2" strokeLinecap="round" opacity=".55" />
          </svg>
        </div>

        <div style={{ display: "flex", gap: 14 }}>
          {["FREE CALENDARS", "WALLPAPERS", "PRINTS"].map((t) => (
            <div
              key={t}
              style={{
                border: "1px solid rgba(21,19,24,.2)",
                borderRadius: 999,
                padding: "10px 20px",
                fontSize: 18,
                letterSpacing: 2,
                color: "#151318",
                opacity: 0.6,
              }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
