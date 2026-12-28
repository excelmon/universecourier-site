/* Universe Courier hexagrams (added 2026-12-28).
   UCHexagram.line([n, n, n])  three RNG numbers -> one line
   UCHexagram.find([6 bools])  six lines, bottom first, true = yang -> the hexagram
   UCHexagram.lineList(n, [1, 6])  the texts for some of hexagram n's lines (needs hexagram-lines.js)
   UCHexagram.reference(el)    "Look up a hexagram": pick any of the 64 and read its six lines
   UCHexagram.board(el)        draws a hexagram being built; feed it numbers with add()
   UCHexagram.demo(el, opts)   endless live demo, fed by /api/public/hexagram
   Three-coin rule: odd = heads = yang = 3, even = tails = yin = 2. Add the three coins:
   6 = changing yin, 7 = yang, 8 = yin, 9 = changing yang. Lines are built bottom to top.
   The second hexagram isn't cast: it's the first with its changing lines flipped. */
(function (root) {
  "use strict";
  var NUMBERS = 18;

  // Names and texts are copied from MessageLibrary.cs (IChing), in order 1 to 64.
  var HEX = [
    ["The Creative", "Strong, dynamic, and powerful energy. Represents creativity, initiative, and leadership."],
    ["The Receptive", "Gentle, yielding, and nurturing energy. Represents receptivity, adaptability, and support."],
    ["Difficulty at the Beginning", "Challenges and obstacles at the start of a new endeavor. Represents perseverance, patience, and learning from mistakes."],
    ["Youthful Folly", "Inexperience and naivety. Represents learning, growth, and seeking guidance."],
    ["Waiting", "Patience and preparation. Represents waiting for the right time, planning, and trust in the process."],
    ["Conflict", "Disagreements and disputes. Represents conflict resolution, negotiation, and finding common ground."],
    ["The Army", "Discipline, organization, and leadership. Represents teamwork, strategy, and taking action."],
    ["Holding Together", "Unity, cooperation, and collaboration. Represents building relationships, alliances, and working together."],
    ["The Taming Power of the Small", "Gradual progress and small steps. Represents patience, persistence, and attention to detail."],
    ["Treading", "Caution, careful movement, and awareness. Represents mindfulness, discernment, and avoiding pitfalls."],
    ["Peace", "Harmony, balance, and prosperity. Represents stability, growth, and positive outcomes."],
    ["Standstill", "Stagnation, obstacles, and delays. Represents patience, reflection, and waiting for the right time."],
    ["Fellowship", "Community, friendship, and social connections. Represents collaboration, support, and shared goals."],
    ["Possession in Great Measure", "Abundance, prosperity, and success. Represents wealth, resources, and opportunities."],
    ["Modesty", "Humility, simplicity, and restraint. Represents self-awareness, balance, and avoiding excess."],
    ["Enthusiasm", "Excitement, motivation, and inspiration. Represents passion, energy, and taking action."],
    ["Following", "Adaptability, flexibility, and responsiveness. Represents going with the flow, learning from others, and adjusting to circumstances."],
    ["Work on What Has Been Spoiled", "Repairing, correcting, and improving. Represents addressing problems, learning from mistakes, and making amends."],
    ["Approach", "Progress, advancement, and growth. Represents moving forward, seizing opportunities, and making positive changes."],
    ["Contemplation", "Reflection, observation, and insight. Represents self-awareness, understanding, and gaining perspective."],
    ["Biting Through", "Resolving conflicts, taking decisive action, and overcoming obstacles. Represents determination, courage, and problem-solving."],
    ["Grace", "Beauty, elegance, and refinement. Represents aesthetics, charm, and cultivating inner and outer beauty."],
    ["Splitting Apart", "Separation, division, and loss. Represents letting go, moving on, and finding closure."],
    ["Return", "Renewal, rebirth, and new beginnings. Represents cycles, fresh starts, and returning to one's true path."],
    ["Innocence", "Purity, simplicity, and authenticity. Represents honesty, integrity, and staying true to oneself."],
    ["The Taming Power of the Great", "Discipline, control, and mastery. Represents self-control, focus, and achieving goals."],
    ["Nourishment", "Sustenance, support, and care. Represents nurturing oneself and others, and maintaining well-being."],
    ["Preponderance of the Great", "Excess, imbalance, and overextension. Represents caution, moderation, and avoiding extremes."],
    ["The Abysmal", "Danger, risk, and uncertainty. Represents facing fears, navigating challenges, and building resilience."],
    ["The Clinging", "Clarity, illumination, and attachment. Represents focus, understanding, and maintaining connections."],
    ["Influence", "Attraction, persuasion, and impact. Represents relationships, communication, and inspiring others."],
    ["Duration", "Stability, endurance, and consistency. Represents long-term commitment, perseverance, and reliability."],
    ["Retreat", "Withdrawal, reflection, and strategic retreat. Represents taking a step back, reassessing, and conserving energy."],
    ["The Power of the Great", "Strength, influence, and authority. Represents leadership, confidence, and taking charge."],
    ["Progress", "Advancement, growth, and success. Represents moving forward, achieving goals, and making positive changes."],
    ["Darkening of the Light", "Obscurity, challenges, and setbacks. Represents perseverance, resilience, and finding light in darkness."],
    ["The Family", "Relationships, support, and harmony. Represents family dynamics, nurturing connections, and fostering unity."],
    ["Opposition", "Conflict, disagreement, and tension. Represents navigating differences, finding common ground, and resolving disputes."],
    ["Obstruction", "Obstacles, delays, and challenges. Represents problem-solving, patience, and overcoming difficulties."],
    ["Deliverance", "Relief, resolution, and liberation. Represents finding solutions, overcoming challenges, and achieving freedom."],
    ["Decrease", "Reduction, simplification, and letting go. Represents decluttering, prioritizing, and focusing on what matters."],
    ["Increase", "Growth, expansion, and abundance. Represents progress, development, and maximizing potential."],
    ["Breakthrough", "Clarity, insight, and revelation. Represents breakthroughs, new understanding, and achieving goals."],
    ["Coming to Meet", "Connection, opportunity, and engagement. Represents networking, collaboration, and seizing opportunities."],
    ["Gathering Together", "Community, unity, and collaboration. Represents teamwork, shared goals, and collective success."],
    ["Pushing Upward", "Progress, growth, and advancement. Represents striving for success, personal development, and achieving goals."],
    ["Oppression", "Pressure, stress, and challenges. Represents resilience, perseverance, and overcoming adversity."],
    ["The Well", "Resources, support, and nourishment. Represents access to resources, seeking guidance, and maintaining well-being."],
    ["Revolution", "Change, transformation, and upheaval. Represents embracing change, personal growth, and breaking free from limitations."],
    ["The Cauldron", "Nourishment, transformation, and creativity. Represents personal growth, spiritual development, and cultivating inner strength."],
    ["The Arousing", "Shock, awakening, and stimulation. Represents sudden change, new experiences, and personal growth."],
    ["Keeping Still", "Stillness, meditation, and reflection. Represents inner peace, self-awareness, and finding balance."],
    ["Development", "Growth, progress, and evolution. Represents personal development, learning, and achieving goals."],
    ["The Marrying Maiden", "Relationships, partnerships, and commitment. Represents love, connection, and building strong bonds."],
    ["Abundance", "Prosperity, success, and fulfillment. Represents abundance, gratitude, and enjoying the fruits of one's labor."],
    ["The Wanderer", "Exploration, adventure, and curiosity. Represents seeking new experiences, personal growth, and embracing change."],
    ["The Gentle", "Flexibility, adaptability, and subtlety. Represents patience, diplomacy, and navigating challenges with grace."],
    ["The Joyous", "Happiness, positivity, and fulfillment. Represents joy, optimism, and embracing life's pleasures."],
    ["Dispersion", "Release, letting go, and freedom. Represents breaking free from limitations, emotional release, and personal growth."],
    ["Limitation", "Boundaries, structure, and discipline. Represents self-control, focus, and achieving goals within constraints."],
    ["Inner Truth", "Authenticity, self-awareness, and integrity. Represents living in alignment with one's values, honesty, and personal growth."],
    ["Preponderance of the Small", "Attention to detail, precision, and careful planning. Represents mindfulness, focus, and achieving success through small steps."],
    ["After Completion", "Fulfillment, closure, and reflection. Represents achieving goals, learning from experiences, and preparing for the next phase."],
    ["Before Completion", "Preparation, anticipation, and readiness. Represents planning, foresight, and taking action to achieve success."]
  ];

  // Trigrams keyed by their lines, bottom first (1 = yang).
  var TRI = { "111": "Heaven", "100": "Thunder", "010": "Water", "001": "Mountain", "000": "Earth", "011": "Wind", "101": "Fire", "110": "Lake" };
  var ORDER = ["111", "100", "010", "001", "000", "011", "101", "110"];
  // Hexagram number by [lower trigram][upper trigram], both in ORDER.
  var TABLE = [
    [1, 34, 5, 26, 11, 9, 14, 43],
    [25, 51, 3, 27, 24, 42, 21, 17],
    [6, 40, 29, 4, 7, 59, 64, 47],
    [33, 62, 39, 52, 15, 53, 56, 31],
    [12, 16, 8, 23, 2, 20, 35, 45],
    [44, 32, 48, 18, 46, 57, 50, 28],
    [13, 55, 63, 22, 36, 37, 30, 49],
    [10, 54, 60, 41, 19, 61, 38, 58]
  ];

  function line(values) {
    var sum = values.reduce(function (t, v) { return t + (v % 2 ? 3 : 2); }, 0);
    return { values: values.slice(), sum: sum, yang: sum % 2 === 1, changing: sum === 6 || sum === 9 };
  }

  function find(yang) {
    var bits = yang.map(function (y) { return y ? "1" : "0"; }).join("");
    var lower = bits.slice(0, 3), upper = bits.slice(3);
    var n = TABLE[ORDER.indexOf(lower)][ORDER.indexOf(upper)];
    return { number: n, name: HEX[n - 1][0], text: HEX[n - 1][1], lower: TRI[lower], upper: TRI[upper] };
  }

  // 18 numbers -> everything about the reading.
  function cast(values) {
    var lines = [];
    for (var i = 0; i < NUMBERS; i += 3) lines.push(line(values.slice(i, i + 3)));
    var changing = lines.reduce(function (a, l, i) { if (l.changing) a.push(i + 1); return a; }, []);
    return {
      lines: lines, changing: changing,
      first: find(lines.map(function (l) { return l.yang; })),
      second: changing.length ? find(lines.map(function (l) { return l.changing ? !l.yang : l.yang; })) : null
    };
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function drawLine(yang, changing, arrive) {
    var d = el("span", "hx-line" + (changing ? " changing" : "") + (arrive ? " arrive" : ""));
    d.setAttribute("aria-hidden", "true");
    d.appendChild(el("i"));
    if (!yang) d.appendChild(el("i"));
    if (changing) d.appendChild(el("b"));   // the circle marks a changing line
    return d;
  }

  function lineName(l) { return (l.changing ? "Changing " : "") + (l.changing ? (l.yang ? "yang" : "yin") : (l.yang ? "Yang" : "Yin")); }

  // Lines of a hexagram from its number, bottom first (true = yang).
  function linesOf(n) {
    for (var lo = 0; lo < 8; lo++) {
      var up = TABLE[lo].indexOf(n);
      if (up >= 0) return (ORDER[lo] + ORDER[up]).split("").map(function (c) { return c === "1"; });
    }
    return null;
  }

  function lineList(n, positions) {
    var ul = el("ul", "hx-lines"), texts = root.UCHexagram.LINES;
    if (!texts) return ul;
    positions.forEach(function (p) {
      var li = el("li");
      li.append(el("strong", "", "Line " + p), document.createTextNode(texts[n - 1][p - 1]));
      ul.appendChild(li);
    });
    return ul;
  }

  function reference(host) {
    host.classList.add("hx");
    var label = el("label", "hx-pick"), pick = el("select"), out = el("div", "hx-ref");
    label.append(el("span", "", "Hexagram"), pick);
    pick.id = "hxPick";
    HEX.forEach(function (h, i) { var o = el("option", "", (i + 1) + ". " + h[0]); o.value = i + 1; pick.appendChild(o); });
    function show() {
      var n = Number(pick.value), yang = linesOf(n), h = find(yang), rows = el("ol", "hx-rows");
      rows.setAttribute("reversed", "");
      for (var i = 5; i >= 0; i--) {
        var li = el("li", "hx-ref-row");
        li.append(el("span", "hx-pos", String(i + 1)), drawLine(yang[i], false), el("span", "hx-text", root.UCHexagram.LINES ? root.UCHexagram.LINES[n - 1][i] : ""));
        rows.appendChild(li);
      }
      out.replaceChildren(el("p", "hx-name", h.number + ". " + h.name), el("p", "hx-tri", h.upper + " over " + h.lower), el("p", "hx-text", h.text), rows);
    }
    pick.addEventListener("change", show);
    host.append(label, out); show();
  }

  function key() {
    var ul = el("ul", "hx-key");
    function item(node, text) { var li = el("li"); li.appendChild(node); li.appendChild(document.createTextNode(text)); ul.appendChild(li); }
    item(el("span", "hx-coin yang"), "Odd: heads, yang, 3");
    item(el("span", "hx-coin yin"), "Even: tails, yin, 2");
    item(drawLine(false, true), "6, changing yin");
    item(drawLine(true, false), "7, yang");
    item(drawLine(false, false), "8, yin");
    item(drawLine(true, true), "9, changing yang");
    return ul;
  }

  function board(host, opts) {
    opts = opts || {};
    host.classList.add("hx");
    var cols = el("div", "hx-cols");
    var a = column("First hexagram", "hx-first"), b = column("Second hexagram", "hx-second");
    var live = el("p", "hx-sr"); live.setAttribute("aria-live", "polite");
    cols.append(a.box, b.box); host.append(cols, live);
    var values, token = 0;

    function column(title, cls) {
      var box = el("div", "hx-col " + cls), rows = el("ol", "hx-rows"), result = el("div", "hx-result"), out = [];
      rows.setAttribute("reversed", "");
      box.append(el("p", "hx-cap", title), rows, result);
      for (var i = 5; i >= 0; i--) {
        var r = el("li", "hx-row"); r.appendChild(el("span", "hx-pos", String(i + 1)));
        rows.appendChild(r); out[i] = r;
      }
      return { box: box, rows: out, result: result };
    }

    function say(col, text) { col.result.replaceChildren(el("p", "hx-wait", text)); }

    function showResult(col, h, lead) {
      col.result.replaceChildren(
        el("p", "hx-name", h.number + ". " + h.name),
        el("p", "hx-tri", h.upper + " over " + h.lower + (lead ? " · " + lead : "")),
        el("p", "hx-text", h.text));
    }

    function reset(message) {
      token++; values = [];
      a.rows.forEach(function (r) {
        var coins = el("span", "hx-coins");
        for (var i = 0; i < 3; i++) coins.appendChild(el("span", "hx-coin"));
        r.replaceChildren(r.firstChild, coins, el("span", "hx-out"));
      });
      b.rows.forEach(function (r) { r.className = "hx-row"; r.replaceChildren(r.firstChild, el("span", "hx-out")); });
      say(a, message || "Not started yet.");
      say(b, "Appears if the first one has changing lines.");
    }

    function markNext() {
      var i = values.length;
      if (i >= NUMBERS) return;
      a.rows[Math.floor(i / 3)].children[1].children[i % 3].classList.add("next");
    }

    function listen() { say(a, "Listening..."); markNext(); }

    function add(v, instant) {
      var i = values.length;
      if (i >= NUMBERS) return;
      values.push(v);
      var row = a.rows[Math.floor(i / 3)], coin = row.children[1].children[i % 3];
      coin.className = "hx-coin " + (v % 2 ? "yang" : "yin") + (instant ? "" : " arrive");
      coin.textContent = v;
      coin.title = v % 2 ? "Odd: heads, yang, counts 3" : "Even: tails, yin, counts 2";
      if (i % 3 === 2) {
        var l = line(values.slice(i - 2, i + 1));
        row.children[2].replaceChildren(drawLine(l.yang, l.changing, !instant),
          el("span", "hx-note" + (l.changing ? " changing" : ""), l.sum + " · " + lineName(l)));
        if (!instant && !opts.quiet) live.textContent = "Line " + (i + 1) / 3 + ": " + lineName(l) + ".";
      }
      if (values.length < NUMBERS) { say(a, "Listening..."); markNext(); }
      else finish(instant);
    }

    function finish(instant) {
      var r = cast(values), mine = token, n = r.changing.length;
      var showLines = opts.lines && n;
      showResult(a, r.first, !n ? "no changing lines" : "changing line" + (n > 1 ? "s " : " ") + r.changing.join(", "));
      if (showLines) a.result.append(el("p", "hx-cap hx-lines-head", n > 1 ? "Your changing lines" : "Your changing line"), lineList(r.first.number, r.changing));
      if (!n) {
        say(b, "No changing lines, so the first hexagram is the whole reading.");
        done(r); return;
      }
      say(b, "Flipping " + (n === 1 ? "the changing line" : n + " changing lines") + "...");
      r.lines.forEach(function (l, i) {
        var step = function () {
          if (mine !== token) return;
          var row = b.rows[i];
          row.classList.toggle("changed", l.changing);
          var yang = l.changing ? !l.yang : l.yang;
          row.children[1].replaceChildren(drawLine(yang, false, !instant),
            el("span", "hx-note", l.changing ? "Flipped to " + (yang ? "yang" : "yin") : "Same"));
          if (i === 5) { showResult(b, r.second); done(r); }
        };
        if (instant) step(); else setTimeout(step, 700 + i * 450);
      });
    }

    function done(r) {
      if (!opts.quiet) live.textContent = "Hexagram " + r.first.number + ", " + r.first.name + (r.second ? ", changing to hexagram " + r.second.number + ", " + r.second.name : "") + ".";
      if (opts.onDone) opts.onDone(r);
    }

    reset();
    return { reset: reset, listen: listen, add: add, count: function () { return values.length; } };
  }

  /* Endless demo on the live stream, fed by /api/public/hexagram. The server decides which numbers are the demo's:
     never a member's. It builds a hexagram, rests for a few numbers and starts again. While members are building
     their own it stops, and shows the last one it finished. Every visitor sees the same thing. */
  function demo(host, opts) {
    opts = opts || {};
    var url = opts.url, every = opts.every || 5000;
    var load = opts.load || function () {
      return fetch(url, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
    };
    host.classList.add("hx");
    var status = el("p", "hx-status"), text = el("span", "", "Connecting to the live stream...");
    status.append(el("span", "hx-dot"), text); host.appendChild(status);
    var b = board(host, { quiet: true }), before = el("p", "hx-last");
    host.append(key(), before);
    var shown = null, queue = [], playing = false, visible = !("IntersectionObserver" in root), busy = false, timer = 0;

    function setStatus(t, stale) { text.textContent = t; status.classList.toggle("stale", !!stale); }

    function play() {
      if (!queue.length) { playing = false; return; }
      playing = true;
      b.add(queue.shift());
      setTimeout(play, queue.length > 2 ? 140 : 600);
    }

    // Puts hexagram "id" on the board, or adds the numbers it doesn't have yet.
    function show(id, values, instant) {
      if (id !== shown) { shown = id; queue = []; b.reset(); b.listen(); }
      var fresh = values.slice(b.count() + queue.length);
      if (instant) { queue = []; values.slice(b.count()).forEach(function (v) { b.add(v, true); }); }
      else if (fresh.length) { queue = queue.concat(fresh); if (!playing) play(); }
    }

    function when(iso) {
      var d = new Date(iso), time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
      return d.toDateString() === new Date().toDateString() ? time : d.toLocaleDateString([], { month: "short", day: "numeric" }) + ", " + time;
    }

    function render(j) {
      var last = j.last;
      if (j.state === "waiting") {
        if (last) show(last.id, last.values, shown !== last.id);
        else if (shown !== "none") { shown = "none"; queue = []; b.reset("Waiting for its turn."); }
        before.textContent = "";
      } else {
        show(j.id, j.values);
        var p = last && cast(last.values);
        before.textContent = !p ? "" : "Before this one: " + p.first.number + ". " + p.first.name +
          (p.second ? ", changing to " + p.second.number + ". " + p.second.name : ", no changing lines") + ".";
      }
      if (!j.newestAt) setStatus("Waiting for the first number.");
      else if (Date.now() - new Date(j.newestAt).getTime() > 15 * 60000) setStatus("No new numbers for a while. The generator may be offline.", true);
      else if (j.state === "waiting") setStatus((last ? "Last run at " + when(last.at) + ". " : "") + "Waiting while members build their personal hexagrams.");
      else if (j.state === "resting") setStatus("Live · a new hexagram starts in " + j.startsIn + " more number" + (j.startsIn === 1 ? "" : "s"));
      else setStatus("Live · building line " + (Math.floor(j.values.length / 3) + 1) + " of 6");
    }

    function poll() {
      if (busy || !visible || document.visibilityState === "hidden") return;
      busy = true;
      Promise.resolve().then(load).then(render)
        .catch(function () { setStatus("Can't reach the live stream right now. Trying again...", true); })
        .then(function () { busy = false; });
    }

    if ("IntersectionObserver" in root) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; poll(); }).observe(host);
    document.addEventListener("visibilitychange", poll);
    timer = setInterval(poll, every);
    poll();
    return { stop: function () { clearInterval(timer); } };
  }

  root.UCHexagram = { NUMBERS: NUMBERS, line: line, find: find, cast: cast, board: board, key: key, demo: demo, lineList: lineList, reference: reference };
})(typeof window === "undefined" ? globalThis : window);
