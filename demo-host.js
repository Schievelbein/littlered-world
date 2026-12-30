// Stand-in for the small server that runs on the real tablet. It lets the world run from any plain web server:
// his memory goes into this browser's local storage, the diary shows a sample page, and log lines go to the console.
(function () {
  "use strict";
  const real = window.fetch.bind(window), KEY = "littlered-life";
  const json = (o, status) => Promise.resolve(new Response(JSON.stringify(o), { status: status || 200, headers: { "Content-Type": "application/json" } }));
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
  const SAMPLE = { date: "2026-12-28", title: "A Sample Page", foot: "Day 1 of my hoard", text: "I found two gold coins today and carried them home in my mouth. They taste like pennies.\n\nThe bunnies watched me count. I counted twice, because the first time I was distracted by how good I looked in the lake.\n\nOn the real tablet, a local language model writes this page every night from what really happened." };
  window.fetch = function (url, opt) {
    const u = String(url), post = opt && opt.method === "POST";
    if (u === "/local/life") {
      if (!post) return json({ ok: true, life: load() });
      const d = JSON.parse(opt.body), old = load(); if (old && d.rev <= old.rev) return json({ ok: false }, 409);   // an older page must not overwrite newer memories
      try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { return json({ ok: false }, 507); } return json({ ok: true });
    }
    if (u === "/local/diary") return json({ ok: true, pages: [SAMPLE] });
    if (u === "/clientlog") { console.debug("[LittleRed]", opt && opt.body); return Promise.resolve(new Response(null, { status: 204 })); }
    return real(url, opt);
  };
})();
