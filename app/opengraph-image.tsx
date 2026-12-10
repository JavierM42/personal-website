import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "../lib/site";

/*
 * The picture shown when the site is shared: the name card from the hero,
 * on the space theme's sunset
 */

export const alt = `${site.name}, ${site.jobTitle}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const photo = await readFile(
    join(process.cwd(), "public/javi.jpg"),
    "base64",
  );

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background:
          "linear-gradient(170deg, #2a1240 0%, #5b2a6e 45%, #c0567a 75%, #f39a6b 100%)",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 48,
          padding: "48px 72px 48px 48px",
          borderRadius: 48,
          background: "rgba(255, 255, 255, 0.82)",
          boxShadow: "0 30px 80px rgba(40, 10, 60, 0.45)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`data:image/jpeg;base64,${photo}`}
          width={220}
          height={220}
          style={{ borderRadius: 56, objectFit: "cover" }}
          alt=""
        />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 72, fontWeight: 700, color: "#1a1022" }}>
            {site.name}
          </div>
          <div style={{ fontSize: 40, color: "#5b4a66", marginTop: 8 }}>
            {site.jobTitle}
          </div>
        </div>
      </div>
      <div
        style={{
          marginTop: 56,
          fontSize: 30,
          color: "rgba(255, 255, 255, 0.9)",
          letterSpacing: 2,
        }}
      >
        javiermorales.dev
      </div>
    </div>,
    size,
  );
}
