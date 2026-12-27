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

  const LIVE_FEED_URL = "https://feed.hervecuviliez.com/feed.json";
  const LOCAL_FEED_URL = "data/feed.json";

  function loadFeed(url) {
    return fetch(url, { cache: "no-cache" }).then((res) => {
      if (!res.ok) throw new Error("Feed request failed");
      return res.json();
    });
  }

  loadFeed(LIVE_FEED_URL)
    .catch(() => loadFeed(LOCAL_FEED_URL))
    .then((data) => {
      if (!data) return;
      if (data.substack) renderIssues(data.substack.items);
      if (data.x) renderPosts(data.x.items);
    })
    .catch(() => {});
})();
