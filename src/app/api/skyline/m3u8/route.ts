import { NextResponse } from "next/server";

export async function GET() {
  try {
    const pageRes = await fetch(
      "https://www.skylinewebcams.com/es/webcam/peru/lima/lima/miraflores.html",
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
          "Accept-Language": "es-ES,es;q=0.9",
          Referer: "https://www.skylinewebcams.com/",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
        cache: "no-store",
      }
    );

    const html = await pageRes.text();

    const match = html.match(/source:'(livee\.m3u8\?a=[^']+)'/);
    if (!match) {
      return new NextResponse("No se pudo encontrar el stream", { status: 404 });
    }

    const m3u8Path = match[1];
    const m3u8Url = `https://cdn.skylinewebcams.com/${m3u8Path}`;

    const m3u8Res = await fetch(m3u8Url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
        Referer: "https://www.skylinewebcams.com/",
        Origin: "https://www.skylinewebcams.com",
      },
      cache: "no-store",
    });

    let text = await m3u8Res.text();

    text = text.replace(/^(?!#)(.+\.ts.*)$/gm, (line) => {
      const clean = line.trim();
      if (!clean) return line;
      const full = clean.startsWith("http")
        ? clean
        : `https://cdn.skylinewebcams.com/${clean.replace(/^\//, "")}`;
      return `/api/skyline/segment?url=${encodeURIComponent(full)}`;
    });

    return new NextResponse(text, {
      headers: {
        "Content-Type": "application/vnd.apple.mpegurl",
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err) {
    return new NextResponse("Error al obtener stream", { status: 500 });
  }
}
