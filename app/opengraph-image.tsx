import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getContent } from "@/lib/store";

export const alt = "Sanaya Catering: catering and events venue in Tagaytay";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const { business } = await getContent();
  const logo = `data:image/png;base64,${(await readFile(join(process.cwd(), "public/images/logo-mark-dark.png"))).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#eef1ea", color: "#1b2a23" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "56px 72px" }}>
          <div style={{ display: "flex", alignItems: "center", alignSelf: "flex-start", background: "#fbfbf8", borderRadius: 20, padding: "20px 30px" }}>
            <img src={logo} alt="" width={240} height={59} />
            <div style={{ fontSize: 34, marginLeft: 22 }}>Catering</div>
          </div>
          <div style={{ fontSize: 104, lineHeight: 1, letterSpacing: -3 }}>{business.tagline}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", height: 110, padding: "0 72px", background: "#24503f", color: "#fbfbf8", fontSize: 32 }}>Weddings, debuts, company events and family celebrations</div>
      </div>
    ),
    size,
  );
}
