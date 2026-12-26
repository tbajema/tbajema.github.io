// The logo shows the next look in the same list; the button next to it switches between dark and light.
// Each list remembers its last look, also for the next visit.
(() => {
  // Opened from this computer, the site also shows which look it is (see local/), and #7 in the address opens look 7.
  const testing = location.protocol === "file:";
  const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const find = (number) => looks[number - 1];
  const fromAddress = () => testing && find(location.hash.slice(1));
  const last = {};
  for (const mode of ["dark", "light"]) {
    const saved = find(read(mode));
    last[mode] = saved?.mode === mode ? saved : looks.find((look) => look.mode === mode);
  }
  let current = fromAddress() || last[read("mode")] || looks[0];

  function colour() {
    const page = document.documentElement;
    page.style.setProperty("--bg", current.background);
    page.style.setProperty("--ink", current.text);
    page.style.colorScheme = page.dataset.mode = current.mode;
  }
  colour(); // Runs before the page is drawn, so a light page never starts out black.

  addEventListener("DOMContentLoaded", () => {
    const logo = document.getElementById("logo"), toggle = document.getElementById("mode");
    const next = () => {
      const list = looks.filter((look) => look.mode === current.mode);
      return list[(list.indexOf(current) + 1) % list.length];
    };
    const other = () => (current.mode === "dark" ? "light" : "dark");

    function show(look) {
      current = last[look.mode] = look;
      colour();
      logo.firstElementChild.src = `logos/${look.logo}.svg`;
      toggle.title = `Switch to ${other()}`;
      toggle.setAttribute("aria-label", toggle.title);
      paintBackdrop(look);
      save("mode", look.mode);
      save(look.mode, look.number);
      for (const upcoming of [next(), last[other()]]) new Image().src = `logos/${upcoming.logo}.svg`;
      window.onLook?.(look);
      if (testing) history.replaceState(null, "", `#${look.number}`);
    }

    logo.onclick = () => show(next());
    toggle.onclick = () => show(last[other()]);
    addEventListener("hashchange", () => show(fromAddress() || current));
    show(current);

    if (testing) {
      const script = document.createElement("script");
      script.src = "local/names.js";
      script.onload = () => window.onLook(current);
      document.head.append(script);
    }
  });
})();
