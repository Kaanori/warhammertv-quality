// Der Player (Video.js) fällt nach einem einzigen langsamen Videostück auf die
// schlechteste Stufe. Deshalb alle Stufen unterhalb der besten Auflösung sperren.
// Regelmäßig prüfen, weil jede neue Folge eine neue Stufenliste mitbringt.
// Zusätzlich: bis zu 5 Minuten vorladen (Player-Vorgabe: 30-60 Sekunden).
(() => {
  const VORLADEN_SEKUNDEN = 300;
  // Brave erlaubt nur etwa 150 MB Videopuffer, deshalb mit Abstand darunter bleiben.
  const VORLADEN_MAX_BYTES = 110e6;

  const vorladen = (vhs) => {
    const pc = vhs?.playlistController_;
    if (!pc?.goalBufferLength || pc.vorladenAktiv) return;
    pc.vorladenAktiv = true;
    pc.goalBufferLength = () => {
      const bitrate = vhs.playlists?.media?.()?.attributes?.BANDWIDTH || 8e6;
      return Math.max(30, Math.min(VORLADEN_SEKUNDEN, (VORLADEN_MAX_BYTES * 8) / bitrate));
    };
  };

  const pruefe = () => {
    // Der Player hängt am Rahmen (.video-js), nicht am <video>-Element selbst.
    const player = new Set(
      [...document.querySelectorAll(".video-js, video")].map((el) => el.player).filter(Boolean)
    );
    for (const p of player) {
      try {
        const vhs = p.tech?.(true)?.vhs;
        vorladen(vhs);
        const stufen = vhs?.representations?.() ?? [];
        const beste = Math.max(0, ...stufen.map((s) => s.height || 0));
        if (!beste) continue;
        const gut = stufen.filter((s) => s.height === beste);
        const schlecht = stufen.filter((s) => s.height !== beste && s.enabled());
        if (!schlecht.length) continue; // schon erledigt
        // Aus- und wieder einschalten: Nur das Einschalten lässt den Player sofort
        // wechseln und den bereits in schlechter Stufe geladenen Vorrat verwerfen.
        const top = gut.reduce((a, b) => ((b.bandwidth || 0) > (a.bandwidth || 0) ? b : a));
        top.enabled(false);
        top.enabled(true);
        for (const s of schlecht) s.enabled(false);
        console.info(`[WarhammerTV-Qualität] fest auf ${beste}p`);
      } catch (e) {
        console.warn("[WarhammerTV-Qualität]", e);
      }
    }
  };
  // Alle 0,1 s: muss greifen, bevor das erste Videostück in schlechter Stufe geladen ist.
  setInterval(pruefe, 100);
})();
