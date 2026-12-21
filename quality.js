// The player (Video.js) drops to the lowest quality after a single slow video
// segment. This disables every rendition below the best available resolution.
// It keeps checking because each new episode comes with a new rendition list.
// It also buffers up to 5 minutes ahead (player default: 30-60 seconds).
(() => {
  const BUFFER_SECONDS = 300;
  // Brave only allows roughly 150 MB of video buffer, so stay safely below that.
  const BUFFER_MAX_BYTES = 110e6;

  const extendBuffer = (vhs) => {
    const pc = vhs?.playlistController_;
    if (!pc?.goalBufferLength || pc.extendedBufferActive) return;
    pc.extendedBufferActive = true;
    pc.goalBufferLength = () => {
      const bitrate = vhs.playlists?.media?.()?.attributes?.BANDWIDTH || 8e6;
      return Math.max(30, Math.min(BUFFER_SECONDS, (BUFFER_MAX_BYTES * 8) / bitrate));
    };
  };

  const check = () => {
    // The player is attached to the wrapper (.video-js), not the <video> element.
    const players = new Set(
      [...document.querySelectorAll(".video-js, video")].map((el) => el.player).filter(Boolean)
    );
    for (const p of players) {
      try {
        const vhs = p.tech?.(true)?.vhs;
        extendBuffer(vhs);
        const renditions = vhs?.representations?.() ?? [];
        const best = Math.max(0, ...renditions.map((r) => r.height || 0));
        if (!best) continue;
        const good = renditions.filter((r) => r.height === best);
        const bad = renditions.filter((r) => r.height !== best && r.enabled());
        if (!bad.length) continue; // already done
        // Toggle off and on: only enabling a rendition makes the player switch
        // immediately and discard what it already buffered in low quality.
        const top = good.reduce((a, b) => ((b.bandwidth || 0) > (a.bandwidth || 0) ? b : a));
        top.enabled(false);
        top.enabled(true);
        for (const r of bad) r.enabled(false);
        console.info(`[WarhammerTV Quality] locked to ${best}p`);
      } catch (e) {
        console.warn("[WarhammerTV Quality]", e);
      }
    }
  };
  // Every 0.1 s, to act as early as possible when a new video starts.
  setInterval(check, 100);
})();
