const $ = (s) => document.querySelector(s),
  { index, root, base, ga } = JSON.parse($("#data").textContent);
const modal = $("dialog"),
  panel = $("#panel");
$(".menu").onclick = () => $("nav").classList.toggle("open");
$("#close").onclick = () => modal.close();
if ($("#late"))
  $("#late").hidden = Date.now() < Number($("#cutoff").dataset.time) + 87300000;
function openPanel(label) {
  $("#label").textContent = label;
  panel.replaceChildren();
  modal.showModal();
}
function find(box) {
  box.innerHTML =
    '<input type="search" placeholder="Search stories" aria-label="Search stories"><div class="actions"></div><div class="results"></div>';
  let q = box.firstChild,
    out = box.lastChild,
    limit = 20;
  let filters = ["org", "category", "date"].map((key) => {
    let sel = document.createElement("select");
    sel.add(
      new Option(
        { org: "Organization", category: "Category", date: "Date" }[key],
        "",
      ),
    );
    for (let val of new Set(index.map((s) => s[key])))
      sel.add(new Option(val, val));
    sel.onchange = show;
    sel.setAttribute("aria-label", key);
    box.children[1].append(sel);
    return [key, sel];
  });
  function show() {
    let list = index.filter(
      (s) =>
        filters.every(([k, f]) => !f.value || f.value === s[k]) &&
        Object.values(s)
          .join(" ")
          .toLowerCase()
          .includes(q.value.toLowerCase()),
    );
    out.textContent = list.length ? "" : "No matching stories";
    for (let s of list.slice(0, limit)) {
      let a = document.createElement("a"),
        t = document.createElement("small");
      t.textContent = s.date + " · " + s.org;
      a.href = root + "stories/" + s.slug + "/index.html";
      a.append(t, s.title);
      out.append(a);
    }
    if (list.length > limit) {
      let b = document.createElement("button");
      b.textContent = "Load more";
      b.onclick = () => {
        limit += 20;
        show();
      };
      out.append(b);
    }
  }
  q.oninput = show;
  show();
  if (box === panel) q.focus();
}
if ($("#archive")) find($("#archive"));
$("#search").onclick = () => {
  openPanel("Search the archive");
  find(panel);
};
for (let b of document.querySelectorAll("[data-share]"))
  b.onclick = () => {
    openPanel("Share");
    panel.append($("#sharing").content.cloneNode(true));
    let url = base + b.dataset.share,
      u = encodeURIComponent(url);
    let links = [
      "https://www.linkedin.com/sharing/share-offsite/?url=",
      "https://twitter.com/intent/tweet?url=",
      "https://www.facebook.com/sharer/sharer.php?u=",
      "https://wa.me/?text=",
      "https://t.me/share/url?url=",
      "https://www.reddit.com/submit?url=",
      "https://www.threads.net/intent/post?text=",
      "https://bsky.app/intent/compose?text=",
      "mailto:?body=",
    ];
    panel.querySelectorAll("a").forEach((a, i) => (a.href = links[i] + u));
    $("#copy").onclick = async () => {
      try {
        await navigator.clipboard.writeText(url);
        $("#copy").textContent = "Copied";
      } catch {
        prompt("Copy link", url);
      }
    };
    $("#native").hidden = !navigator.share;
    $("#native").onclick = () => navigator.share({ url }).catch(() => {});
  };
if (ga) {
  let choice = localStorage.getItem("analytics");
  $("#consent").hidden = !!choice && !location.pathname.includes("/privacy/");
  for (let id of ["yes", "no"])
    $("#" + id).onclick = () => {
      localStorage.setItem("analytics", id);
      location.reload();
    };
  if (choice === "yes") {
    let script = document.createElement("script");
    script.src =
      "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ga);
    window.dataLayer = [];
    function tag() {
      dataLayer.push(arguments);
    }
    tag("js", new Date());
    tag("config", ga, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    document.head.append(script);
    document.addEventListener("click", (e) => {
      if (e.target.closest(".sources a")) tag("event", "source_click");
      if (e.target.closest(".social a,#copy,#native")) tag("event", "share");
    });
  }
}
