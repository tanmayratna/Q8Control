{
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Nav turns solid after the hero starts to scroll
  const nav = $(".nav");
  const onNav = () => nav.classList.toggle("solid", scrollY > 40);
  addEventListener("scroll", onNav, { passive: true }); onNav();

  // Reveal on scroll
  const reveals = $$(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    const revealIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); } }), { threshold: .12 });
    reveals.forEach(el => revealIO.observe(el));
  } else reveals.forEach(el => el.classList.add("in"));

  // Hero phones rise in once fonts and images are ready
  const trio = $("#trio");
  const start = () => requestAnimationFrame(() => trio.classList.add("in"));
  if (document.readyState === "complete") start(); else addEventListener("load", start);
  setTimeout(start, 1800);

  // Statement lights up word by word
  const say = $("#say");
  const words = say.textContent.trim().split(/ +/);
  say.innerHTML = words.map((w, i) => `<span class="wd${i >= words.length - 6 ? " hi" : ""}">${w.replace(/\u00a0/g, "&nbsp;")}</span>`).join(" ");
  const spans = $$(".wd", say);
  const paintSay = () => {
    const r = say.getBoundingClientRect(), vh = innerHeight;
    const t = (vh * .8 - r.top) / (r.height + vh * .3);
    const n = reduce ? spans.length : Math.round(Math.max(0, Math.min(1, t)) * spans.length);
    spans.forEach((s, i) => s.classList.toggle("on", i < n));
  };

  // Pinned tour: scroll picks the step
  const tour = $("#tour"), steps = +getComputedStyle(tour).getPropertyValue("--n") || 4;
  const shots = $$(".ip.show .scr img"), cos = $$(".co"), texts = $$(".st"), rail = $$(".rail button");
  let cur = -1;
  const setStep = i => {
    if (i === cur) return; cur = i;
    shots.forEach((el, j) => el.classList.toggle("on", j === i));
    texts.forEach((el, j) => el.classList.toggle("on", j === i));
    rail.forEach((el, j) => el.classList.toggle("on", j === i));
    cos.forEach(el => el.classList.toggle("on", +el.dataset.s === i));
  };
  const pinned = () => getComputedStyle($(".pin", tour)).position === "sticky";
  const paintTour = () => {
    if (!pinned()) return;
    const r = tour.getBoundingClientRect();
    const p = Math.max(0, Math.min(.999, -r.top / (r.height - innerHeight)));
    setStep(Math.floor(p * steps));
  };
  rail.forEach((b, i) => b.addEventListener("click", () => {
    if (!pinned()) { setStep(i); return; }
    const top = tour.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (i + .5) / steps * (tour.offsetHeight - innerHeight), behavior: reduce ? "auto" : "smooth" });
  }));
  setStep(0);

  let ticking = false;
  const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { paintSay(); paintTour(); ticking = false; }); };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  // Battery count-up
  const count = $(".count");
  if (count && "IntersectionObserver" in window && !reduce) {
    count.textContent = "0";
    const countIO = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return; countIO.disconnect();
      const to = +count.dataset.to, t0 = performance.now();
      const step = t => { const k = Math.min(1, (t - t0) / 1400); count.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, { threshold: .6 });
    countIO.observe(count);
  }

  // Clip plays only while on screen
  const clip = $(".ip.clip video");
  if (clip && !reduce && "IntersectionObserver" in window) {
    const clipIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) clip.play().catch(() => {}); else clip.pause(); }), { threshold: .3 });
    clipIO.observe(clip);
  }

  // Highlights gallery: buttons and arrow keys
  const gal = $("#gal"), prev = $("#prev"), next = $("#next");
  const cardStep = () => { const c = $(".card", gal); return c ? c.getBoundingClientRect().width + 20 : 360; };
  const arrows = () => { prev.disabled = gal.scrollLeft < 8; next.disabled = gal.scrollLeft > gal.scrollWidth - gal.clientWidth - 8; };
  prev.addEventListener("click", () => gal.scrollBy({ left: -cardStep(), behavior: "smooth" }));
  next.addEventListener("click", () => gal.scrollBy({ left: cardStep(), behavior: "smooth" }));
  gal.addEventListener("keydown", e => { if (e.key === "ArrowRight") { e.preventDefault(); next.click(); } if (e.key === "ArrowLeft") { e.preventDefault(); prev.click(); } });
  gal.addEventListener("scroll", arrows, { passive: true }); arrows();

  // Live Activity states: cycle on their own until someone picks one
  const laBtns = $$(".lstates button"), las = $$(".la");
  let laAuto = !reduce, laIdx = 0, laTimer;
  const showLa = k => { las.forEach(el => el.classList.toggle("on", el.dataset.la === k)); laBtns.forEach(b => { b.classList.toggle("on", b.dataset.la === k); b.setAttribute("aria-selected", b.dataset.la === k); }); };
  laBtns.forEach((b, i) => b.addEventListener("click", () => { laAuto = false; clearInterval(laTimer); laIdx = i; showLa(b.dataset.la); }));
  const lockEl = $("#lock");
  if (laAuto && lockEl && "IntersectionObserver" in window) {
    const laIO = new IntersectionObserver(es => es.forEach(e => {
      clearInterval(laTimer);
      if (e.isIntersecting && laAuto) laTimer = setInterval(() => { laIdx = (laIdx + 1) % laBtns.length; showLa(laBtns[laIdx].dataset.la); }, 3200);
    }), { threshold: .3 });
    laIO.observe(lockEl);
  }

  // Placeholder links do nothing until real ones exist
  $$("[data-todo]").forEach(a => a.addEventListener("click", e => e.preventDefault()));
}
