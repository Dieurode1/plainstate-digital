import { ImageResponse } from "next/og";

export const alt = "Plainstate Digital: know what's happening in your business, without digging.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NODES = [
  [980, 90], [1100, 150], [1160, 260], [1040, 300], [920, 210], [1120, 400], [1000, 470], [1160, 520], [880, 380],
];
const LINKS = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [3, 5], [5, 6], [5, 7], [6, 8], [8, 4], [1, 3],
];

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "radial-gradient(70% 120% at 90% 0%, rgba(63,216,200,0.28), rgba(12,43,45,0) 65%), #0c2b2d",
          color: "#eef8f6",
          fontFamily: "sans-serif",
        }}
      >
        <svg width="1200" height="630" style={{ position: "absolute", top: 0, left: 0 }}>
          {LINKS.map(([a, b], i) => (
            <line
              key={i}
              x1={NODES[a][0]}
              y1={NODES[a][1]}
              x2={NODES[b][0]}
              y2={NODES[b][1]}
              stroke="#3fd8c8"
              strokeOpacity="0.22"
              strokeWidth="1.5"
            />
          ))}
          {NODES.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 7 : 4.5} fill="#3fd8c8" fillOpacity={i % 3 === 0 ? 0.9 : 0.55} />
          ))}
        </svg>

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: "#0E7C7B",
                border: "1px solid rgba(255,255,255,0.25)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 30,
                color: "#ffffff",
              }}
            >
              P
            </div>
            <div style={{ fontSize: 30, letterSpacing: -0.5 }}>plainstate digital</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", maxWidth: 820 }}>
            <div style={{ fontSize: 22, letterSpacing: 4, color: "#8fe3d9", textTransform: "uppercase" }}>
              Clean data · Clear numbers · Less busywork
            </div>
            <div style={{ display: "flex", flexDirection: "column", marginTop: 22, fontSize: 68, lineHeight: 1.06, letterSpacing: -1.5, fontWeight: 300 }}>
              <span>Know what&apos;s happening in your business,</span>
              <span style={{ color: "#3fd8c8" }}>without digging.</span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, color: "#a9c9c5" }}>
            <div style={{ width: 10, height: 10, borderRadius: 5, background: "#3fd8c8" }} />
            Free 30-minute review · plainstatedigital.com
          </div>
        </div>
      </div>
    ),
    size
  );
}
