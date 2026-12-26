(() => {
  "use strict";

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function formatDate(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
    if (!m) return iso || "";
    return String(Number(m[3])) + " " + MONTHS[Number(m[2]) - 1] + " " + m[1];
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function renderIssues(items) {
    const list = document.getElementById("issue-list");
    if (!list || !Array.isArray(items) || !items.length) return;
    list.replaceChildren();
    items.slice(0, 3).forEach((item) => {
      const li = document.createElement("li");
      const a = el("a", "issue-row");
      a.href = item.url;
      a.target = "_blank";
      a.rel = "noopener";
      const time = el("time", "row-date", formatDate(item.date));
      time.dateTime = item.date;
      const main = el("span", "row-main");
      main.append(el("span", "row-title", item.title), el("span", "row-sub", item.subtitle || ""));
      a.append(time, main, el("span", "row-arrow", "↗"));
      a.querySelector(".row-arrow").setAttribute("aria-hidden", "true");
      li.append(a);
      list.append(li);
    });
  }

  function renderPosts(items) {
    const list = document.getElementById("post-list");
    if (!list || !Array.isArray(items) || !items.length) return;
    list.replaceChildren();
    items.slice(0, 3).forEach((item) => {
      const li = document.createElement("li");
      const a = el("a", "post-row");
      a.href = item.url;
      a.target = "_blank";
      a.rel = "noopener";
      const time = el("time", "row-date", formatDate(item.date));
      time.dateTime = item.date;
      const main = el("span", "row-main");
      main.append(el("span", "post-text", item.text));
      let meta = "";
      if (item.kind === "quote" && item.quoted && item.quoted.author) meta = "Quoted @" + item.quoted.author;
      else if (item.media === "gif") meta = "GIF";
      else if (item.media === "photo") meta = "Photo";
      else if (item.media === "video") meta = "Video";
      if (meta) main.append(el("span", "post-meta", meta));
      const arrow = el("span", "row-arrow", "↗");
      arrow.setAttribute("aria-hidden", "true");
      a.append(time, main, arrow);
      li.append(a);
      list.append(li);
    });
  }

  fetch("data/feed.json", { cache: "no-cache" })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (!data) return;
      if (data.substack) renderIssues(data.substack.items);
      if (data.x) renderPosts(data.x.items);
    })
    .catch(() => {});

  // Word flip
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const words = ["VC.", "first-money investor.", "deep-tech backer.", "operator."];
  document.querySelectorAll("[data-word-rotator]").forEach((root) => {
    const word = root.querySelector("[data-rotating-word]");
    if (!word) return;
    let index = 0;
    let timer = 0;
    let generation = 0;
    let animation = null;
    const enabled = () => !document.hidden && !preference.matches;
    const schedule = () => {
      if (enabled()) timer = window.setTimeout(flip, 1800);
    };
    async function flip() {
      timer = 0;
      if (!enabled()) return;
      const token = generation;
      try {
        if (typeof word.animate === "function") {
          animation = word.animate(
            [
              { transform: "rotateX(0deg) translateY(0)", opacity: 1 },
              { transform: "rotateX(-80deg) translateY(-.15em)", opacity: 0 }
            ],
            { duration: 230, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" }
          );
          await animation.finished;
          if (token !== generation || !enabled()) return;
          animation.cancel();
        }
        index = (index + 1) % words.length;
        word.textContent = words[index];
        if (typeof word.animate === "function") {
          animation = word.animate(
            [
              { transform: "rotateX(80deg) translateY(.15em)", opacity: 0 },
              { transform: "rotateX(0deg) translateY(0)", opacity: 1 }
            ],
            { duration: 340, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" }
          );
          await animation.finished;
          if (token !== generation) return;
          animation.cancel();
          animation = null;
        }
      } catch (_) {
        if (token !== generation) return;
      }
      if (token === generation) schedule();
    }
    function restart() {
      generation += 1;
      window.clearTimeout(timer);
      timer = 0;
      if (animation) animation.cancel();
      animation = null;
      if (preference.matches) {
        index = 0;
        word.textContent = words[0];
      }
      schedule();
    }
    preference.addEventListener("change", restart);
    document.addEventListener("visibilitychange", restart);
    schedule();
  });

  // Subtle cursor blob, desktop only
  const blob = document.querySelector(".cursor-blob");
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (blob && fine.matches && !preference.matches) {
    let x = window.innerWidth * 0.72;
    let y = window.innerHeight * 0.38;
    let tx = x;
    let ty = y;
    let raf = 0;
    const tick = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      blob.style.transform = "translate3d(" + x + "px," + y + "px,0)";
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", (e) => {
      tx = e.clientX;
      ty = e.clientY;
      blob.classList.add("is-on");
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
    document.addEventListener("pointerleave", () => blob.classList.remove("is-on"));
  }
})();
