// Text loads as symbols that turn into letters.
//
// The words are in the page from the start and are never changed. A canvas lies over them and hides each letter
// behind a symbol until its turn comes. So nothing moves, links work at once, and copying, searching and screen
// readers get the words and not the symbols.
//
// Only what is on the screen decodes, within a second. In a long post the headings further down decode as they come up.
// _layouts/default.html decides whether there is any motion at all.
{
  const root = document.documentElement;
  const main = document.querySelector("main");
  const lines = document.getElementById("lines");

  const RAIN = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜｦﾝ"; // all that is in assets/webfonts/nighthawk-rain.woff2
  const MARKS = '0123456789{}[]":,;<>=+*/|$#'; // in Hack, like the text
  let symbols = MARKS;

  const HOLD = 3600; // how long a line of the description stays, in ms
  const STEP = 110; // how long a symbol stays before the next one, in ms

  // One entry per letter on the screen: where it is, its color, and the color behind it
  function read(scope) {
    const letters = [];
    const range = document.createRange();
    const looks = new Map();
    const bottom = innerHeight + 60;
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const parent = node.parentElement;
      const hidden = parent.closest("#lines p:not(.on)");
      if (!node.data.trim() || (hidden && hidden !== scope)) continue;
      range.selectNodeContents(node);
      const all = range.getBoundingClientRect();
      if (!all.width || all.bottom < 0 || all.top > bottom) continue;
      if (!looks.has(parent)) looks.set(parent, look(parent));
      const { size, color, back, link } = looks.get(parent);
      for (let i = 0; i < node.length; i++) {
        const space = !node.data[i].trim();
        if (space && !link) continue; // a space matters only when it is underlined
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const { left: x, top: y, width: w, height: h } = range.getBoundingClientRect();
        if (!w || y + h < 0 || y > bottom) continue;
        letters.push({ x, y, w, h, size, color, back, link, space, dice: Math.random() });
      }
    }
    return letters;
  }

  function look(element) {
    const { fontSize, color } = getComputedStyle(element);
    let back = element;
    while (back !== root && /^(transparent|rgba\(.*, 0\))$/.test(getComputedStyle(back).backgroundColor)) back = back.parentElement;
    return { size: parseFloat(fontSize), color, back: getComputedStyle(back).backgroundColor, link: !!element.closest("a") };
  }

  // Shows a symbol in place of each letter from letter.on to letter.off. With "covered" the letters are hidden before that too.
  function play(letters, { covered = true, each, end } = {}) {
    if (!letters.length) return end?.();
    const scale = Math.min(devicePixelRatio || 1, 3);
    const left = Math.floor(Math.min(...letters.map((l) => l.x))) - 2;
    const top = Math.floor(Math.min(...letters.map((l) => l.y))) - 2;
    const width = Math.min(Math.ceil(Math.max(...letters.map((l) => l.x + l.w))) + 4, root.clientWidth) - left;
    const height = Math.ceil(Math.max(...letters.map((l) => l.y + l.h))) + 4 - top;
    const last = Math.max(...letters.map((l) => l.off));

    const canvas = document.createElement("canvas");
    canvas.className = "decode-cover";
    canvas.setAttribute("aria-hidden", "true");
    canvas.width = width * scale;
    canvas.height = height * scale;
    canvas.style.cssText = `left:${left + scrollX}px;top:${top + scrollY}px;width:${width}px;height:${height}px`;
    const pen = canvas.getContext("2d");
    pen.textAlign = "center";
    const green = (step) => getComputedStyle(root).getPropertyValue(`--oc-green-${step}`).trim();
    const head = green(1);
    const trail = green(9);

    function paint(now) {
      pen.clearRect(0, 0, canvas.width, canvas.height);
      const open = letters.filter((l) => now < l.off && (covered || now >= l.on));
      for (const l of open) {
        // Whole pixels, so no hairline of the text shows between two covers.
        // Links lean out a little, being italic, and their underline can sit just below the letters.
        const more = l.link ? l.size * 0.12 : 0;
        const x = Math.floor((l.x - left) * scale);
        const y = Math.floor((l.y - top) * scale);
        pen.fillStyle = l.back;
        pen.fillRect(x, y, Math.ceil((l.x + l.w + more - left) * scale) - x, Math.ceil((l.y + l.h + more - top) * scale) - y);
      }
      let size;
      for (const l of open) {
        if (l.space || now < l.on) continue;
        if (size !== l.size) {
          size = l.size;
          pen.font = `${size * scale}px hack, "nighthawk rain", monospace`;
        }
        pen.fillStyle = now - l.on < 70 ? head : l.off - now < 90 ? l.color : trail;
        const turn = Math.floor(now / STEP + l.dice * 10);
        const symbol = symbols[Math.floor(l.dice * 9973 + turn * 7) % symbols.length];
        pen.fillText(symbol, (l.x + l.w / 2 - left) * scale, (l.y + l.h * 0.797 - top) * scale);
      }
    }

    let frame, begin;
    let drawn = 0;
    const stop = new AbortController();
    const { signal } = stop;

    function finish() {
      stop.abort();
      cancelAnimationFrame(frame);
      canvas.remove();
      each?.(Infinity);
      end?.();
    }

    function next(time) {
      begin ??= time;
      const now = time - begin;
      if (now >= last) return finish();
      each?.(now);
      if (time - drawn > 28) {
        paint(now);
        drawn = time;
      }
      frame = requestAnimationFrame(next);
    }

    paint(0);
    document.body.append(canvas);
    frame = requestAnimationFrame(next);

    // If the text moves after all, show it rather than cover the wrong place
    const wide = innerWidth;
    addEventListener("resize", () => innerWidth !== wide && finish(), { signal });
    addEventListener("beforeprint", finish, { signal });
    if (!document.fonts.check("16px hack")) document.fonts.addEventListener("loadingdone", finish, { signal });
  }

  // From the top of the screen down, each column a little early or late, like rain
  function rain(letters) {
    const top = Math.min(...letters.map((l) => l.y));
    const fall = Math.max(...letters.map((l) => l.y)) - top || 1;
    const columns = {};
    for (const l of letters) {
      const late = (columns[Math.round(l.x / 10)] ??= Math.random());
      l.on = (380 * (l.y - top)) / fall + 140 * late;
      l.off = l.on + 240 + 190 * l.dice;
    }
    return letters;
  }

  // From left to right, for a heading or a line
  function sweep(letters) {
    const left = Math.min(...letters.map((l) => l.x));
    const across = Math.max(...letters.map((l) => l.x)) - left || 1;
    for (const l of letters) {
      l.on = (160 * (l.x - left)) / across + 60 * l.dice;
      l.off = l.on + 160 + 140 * l.dice;
    }
    return letters;
  }

  // The description: one line turns into symbols, and those turn into the next line
  // It stays as it is while a pointer rests on it or something on the page is selected.
  function change() {
    if (document.hidden || lines.matches(":hover") || !getSelection().isCollapsed) return setTimeout(change, HOLD);
    const SWAP = 260; // by now every letter of the old line is a symbol
    const from = lines.querySelector(".on");
    const to = from.nextElementSibling || lines.firstElementChild;
    const places = new Map();
    for (const l of [...read(from), ...read(to)]) places.set(`${Math.round(l.x)} ${Math.round(l.y)}`, l);
    const letters = sweep([...places.values()]);
    for (const l of letters) l.off += SWAP - 100;
    play(letters, {
      covered: false,
      each: (now) => {
        if (now < SWAP || to.classList.contains("on")) return;
        from.classList.remove("on");
        to.classList.add("on");
      },
      end: () => setTimeout(change, HOLD),
    });
  }

  // Headings below the screen wait for their turn
  function headings() {
    const watch = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        watch.unobserve(target);
        target.classList.remove("decode-wait");
        play(sweep(read(target)));
      }
    }, { rootMargin: "0px 0px -5% 0px" });
    for (const heading of main.querySelectorAll(".post-body h2, .post-body h3")) {
      if (heading.getBoundingClientRect().top < innerHeight) continue;
      heading.classList.add("decode-wait");
      watch.observe(heading);
    }
  }

  async function start() {
    // A tab opened in the background waits until someone looks at it
    const unseen = document.hidden;
    if (unseen) await new Promise((seen) => document.addEventListener("visibilitychange", seen, { once: true }));
    // The letters have to be in their final place, so wait for the fonts, but not for long
    const fonts = ["16px hack", "italic 16px hack", '16px "nighthawk rain"'].map((font) => document.fonts.load(font, `a${RAIN[0]}`));
    await Promise.race([Promise.allSettled(fonts), new Promise((late) => setTimeout(late, 400))]);
    if (document.fonts.check('16px "nighthawk rain"', RAIN)) symbols = RAIN + RAIN + MARKS;

    const cycle = () => lines && lines.children.length > 1 && setTimeout(change, HOLD);
    const wanted = root.classList.contains("decode");
    const tooLate = !unseen && getComputedStyle(main).opacity === "1"; // a slow connection, and the text is being read already
    if (!wanted || tooLate) {
      root.classList.remove("decode");
      return cycle();
    }
    headings();
    play(rain(read(main)), { end: cycle });
    root.classList.remove("decode");
  }

  if (root.classList.contains("motion")) start();
}
