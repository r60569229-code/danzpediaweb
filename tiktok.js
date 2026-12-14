// Vercel Serverless Function: /api/tiktok
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, error: "Method not allowed." });
  }

  try {
    const rawUrl = String(req.query.url || "").trim();
    let parsed;
    try { parsed = new URL(rawUrl); } catch (_) { parsed = null; }
    if (!parsed || !/^https?:$/.test(parsed.protocol) ||
        !/(^|\.)tiktok\.com$/i.test(parsed.hostname)) {
      return res.status(400).json({ ok: false, error: "URL TikTok tidak valid." });
    }

    const response = await fetch("https://www.tikwm.com/api/", {
      method: "POST",
      headers: {
        "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
        "user-agent": "Mozilla/5.0",
        "accept": "application/json"
      },
      body: new URLSearchParams({ url: parsed.href, hd: "1" })
    });

    if (!response.ok) throw new Error("Layanan downloader sedang tidak tersedia.");
    const json = await response.json();
    const data = json && json.data ? json.data : {};
    const video = data.hdplay || data.play;
    if (Number(json.code) !== 0 || !video) {
      throw new Error((json && json.msg) || "Video tidak dapat diproses.");
    }

    return res.status(200).json({
      ok: true,
      title: data.title || "TikTok video",
      video,
      audio: data.music || null
    });
  } catch (error) {
    return res.status(502).json({
      ok: false,
      error: error.message || "Terjadi kesalahan saat memproses TikTok."
    });
  }
};
