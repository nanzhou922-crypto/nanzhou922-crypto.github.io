"use strict";

const all = (s) => Array.from(document.querySelectorAll(s));
const one = (s) => document.querySelector(s);
document.documentElement.classList.add("js");

const filters = all("[data-filter]");
const papers = all(".pub");
function filterPapers(key) {
  for (const btn of filters) btn.setAttribute("aria-pressed", String(btn.dataset.filter === key));
  let count = 0;
  for (const p of papers) {
    p.hidden = key !== "all" && p.dataset.state !== key;
    if (!p.hidden) count++;
  }
  one("#pub-count").textContent = "当前显示 " + count + " 篇论文";
}
for (const btn of filters) btn.addEventListener("click", () => filterPapers(btn.dataset.filter));

function reveal(hash) {
  const name = hash.slice(1);
  if (name.startsWith("paper-")) {
    const paper = document.getElementById(name);
    if (paper?.hidden) filterPapers("all");
  }
  const legacyProject = {tems:"paper-tems", physfire:"paper-physfire", videogenbias:"paper-videogenbias", firesentry:"project-firesentry", step:"project-step"};
  const newId = legacyProject[name] || (name.startsWith("project-") && !document.getElementById(name) && legacyProject[name.slice(8)]);
  if (newId) {
    const section = document.getElementById(newId);
    if (section.hidden) filterPapers("all");
    section.scrollIntoView();
  }
}
reveal(location.hash);
document.addEventListener("click", (e) => {
  const anchor = e.target.closest('a[href^="#"]');
  if (anchor) reveal(anchor.hash);
});
window.addEventListener("hashchange", () => reveal(location.hash));

const nav = all(".mast nav a");
function setActive() {
  const cut = one(".mast").offsetHeight + 34;
  let current = nav[0];
  for (const a of nav) if (one(a.hash).getBoundingClientRect().top <= cut) current = a;
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 6) current = nav[nav.length - 1];
  for (const a of nav) {
    if (a === current) a.setAttribute("aria-current","location");
    else a.removeAttribute("aria-current");
  }
}
let activeQueued = false;
window.addEventListener("scroll", () => {
  if (!activeQueued) requestAnimationFrame(() => { setActive(); activeQueued = false; });
  activeQueued = true;
}, {passive:true});
setActive();

const modal = one("#figure-view");
for (const a of all(".figbutton")) {
  a.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || !modal.showModal) return;
    event.preventDefault();
    const img = a.querySelector("img");
    one("#figure-title").textContent = img.alt;
    one("#figure-image").src = a.href;
    one("#figure-image").alt = img.alt;
    one("#figure-caption").textContent = a.parentElement.querySelector("figcaption > span").textContent;
    one("#figure-file").href = a.href;
    modal.showModal();
    one("#close-figure").focus();
  });
}
one("#close-figure").addEventListener("click", () => modal.close());
modal.addEventListener("click", (event) => {
  if (event.target !== modal) return;
  const r = modal.getBoundingClientRect();
  if (event.clientX < r.left || event.clientY < r.top || event.clientX > r.right || event.clientY > r.bottom) modal.close();
});

const screen = one(".screen");
const slider = screen.querySelector("input");
slider.addEventListener("input", () => {
  screen.style.setProperty("--split", slider.value + "%");
  slider.setAttribute("aria-valuetext", slider.value + "%");
});
const moments = all("[data-frame]");
for (const btn of moments) {
  btn.addEventListener("click", () => {
    const i = Number(btn.dataset.frame);
    for (const [prefix,selector,label] of [["rgb",".front","可见光"],["ir",".back","红外"]]) {
      const img = screen.querySelector(selector);
      img.src = "assets/" + prefix + "-" + i + ".webp";
      img.alt = label + "火场实拍，" + i * 5 + " 分钟";
    }
    for (const other of moments) other.setAttribute("aria-pressed", String(other === btn));
  });
}
