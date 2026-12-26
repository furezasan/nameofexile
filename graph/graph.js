// The name graph: one name and all it is joined to, or the way from one name to another. The data is graph/data.js, made by tools/build-graph.mjs
(() => {
  "use strict";
  const D = window.NOE_GRAPH, $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => "&#" + c.charCodeAt(0) + ";");
  const PEOPLE = 0, FLAVOUR = 1, VOICE = 2, DROP = 3, CARD = 4, KEY = 5, ASC = 6, OURS = 7, FORM = 8, MEET = 9, NEXT = 10, ACT = 11, STEP = 12, QUEST = 13, CAME = 14, IN = 15, AFTER = 16, BASE = 17, NAMED = 18, USED = 19, KNOWN = 20, PASSIVE = 21, RECIPE = 22, BLOOD = 23, WROTE = 24, TELLS = 25, GENERAL = 26, WORKS = 27, ABOUT = 28, STAT = 29, CLOSE = 30, AGAINST = 31, FACT = 32, BESIDE = 33, MEME = 34;
  const GROUPS = [[AGAINST, "What Stands Against It"], [CLOSE, "Close Ideas"], [FORM, "Also Named"], [PEOPLE, "Kin, Friends And Foes"], [QUEST, n => (n.kind === "Quest" ? "In This Quest" : "Quests")], [ACT, n => (n.kind === "Act" ? "Places" : "Act")], [STEP, n => (n.kind === "Act" ? "Quests" : "Act")], [MEET, n => (n.kind === "Act" ? "Who You Fight" : "Who And Where")], [WROTE, n => (n.kind === "Letter & Journal" ? "Written By" : "Letters And Journals")], [TELLS, n => (n.kind === "Letter & Journal" ? "Who And What It Names" : "Named In Letters And Journals")], [NEXT, "Nearby"], [IN, n => (n.kind === "League" ? "Who And Where" : n.kind === "Mechanic" ? "Where You Find It" : n.kind === "Place" && n.out.some(o => o.type === IN && o.to.kind === "Mechanic") ? "Leagues And Trades" : n.out.some(o => o.type === IN && o.to.kind !== "League") ? "Where Things Come From" : "Leagues")], [BLOOD, n => (n.kind === "Mechanic" ? "Whose Bloodline" : "Bloodline")], [PASSIVE, n => (n.kind === "Passive" ? "Whose Passive It Is" : "Passives")], [RECIPE, n => (n.kind === "Currency" ? "In The Recipe For" : "Anointed With")], [CAME, n => (n.kind === "League" ? "Uniques" : "League")], [AFTER, "Before And After"], [NAMED, n => (n.person ? "Carries The Name" : "Named After")], [BASE, n => (n.kind === "Unique" ? "Base Type" : "Uniques")], [FLAVOUR, "In Flavour Text"], [VOICE, "In Their Own Words"], [DROP, "Drops"], [CARD, "Divination Cards"], [USED, n => (n.kind === "Currency" ? "What It's For" : n.kind === "Character" ? "Anoints With" : n.kind === "Place" ? (n.out.some(o => o.type === USED && o.to.kind === "Mechanic") ? "Trade" : "Instil Amulets With") : n.kind === "Mechanic" ? "How It Works" : "Made From And Used For")], [WORKS, "Works With"], [ABOUT, n => (n.out.some(o => o.type === ABOUT && o.first) ? "What It Is About" : "What Has To Do With It")], [STAT, n => (n.kind === "Stat" ? "What Changes It" : "Stats It Changes")], [GENERAL, n => (n.kind === "Concept" ? "What Has To Do With It" : "Concepts")], [KNOWN, n => (n.kind === "League" ? "More From This League" : n.kind === "Place" ? "Monsters" : n.kind === "Monster" ? "Where It Lives" : "More Connections")], [KEY, "Keys"], [ASC, "Ascendancies"], [OURS, "Shared Story"], [MEME, n => (joke(n) ? "What It Is About" : "Memes")]];
  const COST = [1, 1.3, 2, 1.5, 1.5, 1.8, 1.6, 4, 0.5, 2, 3, 4.5, 4.5, 2.5, 5, 4.5, 6, 5, 3, 3, 5, 1.6, 6, 1.6, 2, 2.5, 6, 5, 6, 8, 6, 8, 9, 9, 5];      // how far a step takes you: ties between people read best
  // Oils and emotions are kept short, a letter each: which three a passive is anointed with
  for (const [game, parts, rows] of D.recipes) for (const row of rows.split(";")) {
    const [n, l] = row.split(":"), times = ["", "", " twice", " three times"];
    for (const c of new Set(l)) { const t = times[l.split(c).length - 1]; D.links.push([+n, parts[c.charCodeAt(0) - 97], RECIPE, `is anointed${t} with`, `is in the recipe${t} for`, game, -1]); }
  }

  // What a name is about, by the idea: the names one after another, each as how far it is from the last
  for (const [to, game, how, l] of D.about) { let at = 0; for (const d of l.split(" ")) D.links.push([at += parseInt(d, 36), to, ...D.says[how], game, -1]); }

  const slugs = new Map();
  const N = D.nodes.map(([name, cat, game, pick]) => make(name, D.cats[cat], game, pick));
  function make(name, [kind, colour, alive, key], game, pick) {
    const [short, ...rest] = name.split(", ");
    const n = { name, short, title: rest.join(", "), kind, colour, alive: !!alive, game, out: [], tells: [], heard: [] };
    // "The Witch slew ...", but Kaom is just Kaom
    n.said = (kind === "Class" || /Ascendancy$/.test(kind)) ? "the " + short : /^(Maraketh|Azmeri|Faridun|Ardura|Azak|Orok|Immortal|Citizen|Order|Druids|Knights|Black Scythe|Brotherhood)/.test(short) && kind === "Group" ? "the " + short : short;
    n.key = key + ":" + name.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    n.pick = pick === undefined ? n.key : pick;      // as the generator's links write it
    return n;
  }
  const joke = n => /^(Meme|Player Habit)$/.test(n.kind);
  // The address: the id a name was given for good (data/ids.tsv), which is its short name unless the list says otherwise
  N.forEach(address);
  function address(n, i) {
    n.slug = D.ids[i] || n.short.toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    slugs.set(n.slug, n);
  }
  // Each end keeps the tie in its own words: does = what this one does to the other, done = what the other does to this one
  for (const [a, b, type, ab, ba, game, l] of D.links) {
    const line = l < 0 ? null : D.lines[l];
    N[a].out.push({ to: N[b], type, does: ab, done: ba, game, line, first: true });
    N[b].out.push({ to: N[a], type, does: ba, done: ab, game, line });
    if (line && line[2] >= 0 && line[2] !== a && line[2] !== b && type === PEOPLE) N[line[2]].tells.push({ from: N[a], to: N[b], does: ab, game, line });
    if (line && type !== TELLS) for (const n of new Set(line[3].map(x => x[2]))) if (n !== a && n !== b && n !== line[2] && !N[n].heard.some(o => o.line === line)) N[n].heard.push({ from: N[a], to: N[b], does: ab, game, line });
  }

  for (const [i, l] of D.places) N[i].says = l;
  const bringsUp = l => { for (const [i, ...lists] of l) N[i].words = lists.map(s => s.split(" ").filter(Boolean)); };
  bringsUp(D.words);      // Fire: Flame, Ember; Arsonist; Frost
  for (const [i, w] of D.also) N[i].also = w;      // Alva Valai, for Alva
  const called = l => { for (const [i, short, old] of l) { N[i].shorts = short; N[i].old = old; } };      // MB for Mageblood; and Advanced War Spear, which is Swift Spear now, for the search box
  called(D.called);
  let game = 0, me = null, end = null, turn = 0, trail = [];
  const rank = o => (o.type === FORM ? -1 : o.type), label = o => (o.type === FORM ? o.to.name : o.to.kind === "Act" || o.type === CAME && o.to.kind === "League" && o.to.game ? o.to.short + (game ? "" : " (" + GAMES[o.to.game] + ")") : o.to.short), GAMES = ["", "PoE1", "PoE2"];
  const inGame = o => !game || !o.game || o.game === game;
  // In a list of one sort, whoever has a name of their own comes before the monsters, and a league's people and drops before the body parts
  const plenty = o => (o.to.kind === "Monster" || o.to.kind === "Viscera" ? 1 : 0);
  const ties = n => n.out.filter(inGame).sort((a, b) => rank(a) - rank(b) || plenty(a) - plenty(b));
  // A place or base of both games: which game each one is from
  const mixed = (n, type) => [1, 2].every(g => n.out.some(o => o.type === type && o.game === g)), from = (o, n) => (!game && o.game && [MEET, NEXT, BASE].includes(o.type) && mixed(n, o.type) ? " (" + GAMES[o.game] + ")" : "");
  const joined = (does, n) => (n.said.startsWith("the ") ? does.replace(/ the$/, "") : does) + " " + n.said;      // "includes the" and "the Chronomancer"
  const caption = (o, n) => joined(o.done.replace(/^(is|are|was) (?!(a|an|the)$)(?=.)/, ""), n);      // beside Akoya, on Kaom's page: "slain by Kaom"
  // What an idea brings up. A word that is an idea itself leads to its page; the ideas that name this one come after its own words
  const IDEA = [["Other Words", CLOSE], ["Who Deals In It", -1], ["What Stands Against It", AGAINST]];
  const words = n => (n.words ? IDEA.map(([title, type], i) => {
    const near = n.out.filter(o => o.type === type).map(o => o.to), at = w => near.find(x => [w, w + "s", w.replace(/s$/, "")].includes(x.short.toLowerCase())), own = n.words[i].map(w => [w.replace(/([a-z])(?=[A-Z])/g, "$1 "), at(w.toLowerCase())]), had = new Set(own.map(x => x[1]));
    return `<h2 class="label">${title}</h2><p class="about words">${own.concat(near.filter(x => !had.has(x)).map(x => [x.short, x])).map(([w, x]) => link(x, w)).join(", ")}</p>`;
  }).join("") : "");
  // The game's line, with the names in it and the one who says it as links, but not to the page we are on
  const link = (n, text, here) => (n && n !== here ? `<button type="button" data-go="${n.slug}">${esc(text)}</button>` : esc(text));
  const isLetter = n => n.kind === "Letter & Journal";      // its page starts with the whole text, so no line of it is said again below
  const isMastery = n => n.kind === "Passive" && / Mastery$/.test(n.name);
  const quote = (o, here) => {
    if (!o.line) return "";
    const [text, by, who, named] = o.line; let s = "", at = 0; for (const [i, len, n] of named) { s += esc(text.slice(at, i)) + link(N[n], text.substr(i, len), here); at = i + len; }
    return `<blockquote>${s + esc(text.slice(at))}<cite>${link(N[who], by, here)}</cite></blockquote>`;
  };
  /* Spoilers: who killed, betrayed or became whom, and what people say. Shown unless you choose otherwise; then each waits behind a button of its own */
  const TWIST = /^(?:is|slew|was slain by|betrayed|was betrayed by|imprisoned|was imprisoned by|became|was once|became queen of|can become|is a new form of|cast out|was cast out by|overthrew|was overthrown by|conquered|was conquered by|succeeded|was succeeded by|fooled|was fooled by|infected|drank|raised from the dead|brought down|made|saved|defected from)$|vessel|took the body|raised from the dead|laid waste|brought down|divine spark|disguise|took the shape|infected by|to sleep|abandoned by|plot|heart|experimented|drunk by|avatar|new life|saved by|trapped|is the prison|sought to control|sought for its power|target of/;
  const twist = o => !!o.line && o.type === 0 && TWIST.test(o.does), COVER = `<button type="button" class="cover" data-reveal>Story Spoiler. Show</button>`;
  let hidden = false; try { hidden = localStorage.getItem("noe-graph-spoilers") === "hidden"; } catch {}
  const eyeSays = () => (hidden ? "Spoilers Hidden" : "Spoilers Shown");      // an open eye, or one crossed out
  const spoilers = () => `<button type="button" data-spoilers aria-label="Hide Spoilers" aria-pressed="${hidden}" title="${eyeSays()}">${EYE}</button>`, saySpoilers = () => { document.body.classList.toggle("nospoil", hidden); for (const b of document.querySelectorAll("[data-spoilers]")) { b.setAttribute("aria-pressed", hidden); b.title = eyeSays(); } };
  document.addEventListener("click", e => {
    const show = e.target.closest("[data-reveal]"), flip = e.target.closest("[data-spoilers]");
    if (show) { e.stopPropagation(); const at = show.closest(".spoil"); at.classList.add("seen"); const to = at.querySelector("button:not(.cover), blockquote"); if (to) { if (to.tagName === "BLOCKQUOTE") to.tabIndex = -1; to.focus({ preventScroll: true }); } }
    if (flip) { hidden = !hidden; try { localStorage.setItem("noe-graph-spoilers", hidden ? "hidden" : "shown"); } catch {} for (const x of document.querySelectorAll(".spoil.seen")) x.classList.remove("seen"); saySpoilers(); toast(eyeSays()); }
  }, true);
  // Ties a name is not part of: the ones they tell of, and the ones whose line names them
  const aside = (n, title, list) => (list.length ? `<h2 class="label">${title}</h2><ul>${list.map(o => `<li${twist(o) ? ' class="spoil"' : ""}><button type="button" data-go="${o.from.slug}"><b>${esc(o.from.short)}</b> <span>${esc(joined(o.does, o.to))}</span></button>${twist(o) ? COVER : ""}${quote(o, n)}</li>`).join("")}</ul>` : "");

  /* What a name belongs to, and who else does: Hard Knocks is on the Skill Tree, as Proficiency is. Those that share the most with it come first, and the group itself has them all */
  const JOINS = new Set([IN, CAME, BASE, PASSIVE, GENERAL, ABOUT, STAT, FACT]), alsoIn = o => o.to.out.filter(p => p.type === o.type && !p.first && (o.type === ABOUT || p.does === o.done) && inGame(p));
  function groupsOf(n) {
    const row = (head, l, rest = "") => `<div><dt>${head}</dt><dd>${l.map(x => link(x, x.short, n)).join("&#8288;, ")}${rest}</dd></div>`, beside = [...new Set(n.out.filter(o => o.type === BESIDE && inGame(o)).map(o => o.to))];
    const holds = n.out.filter(o => !o.first && JOINS.has(o.type)).length, seen = new Set(), l = n.out.filter(o => o.first && JOINS.has(o.type) && inGame(o) && !seen.has(o.to) && seen.add(o.to)).map(o => ({ to: o.to, l: [...new Set(alsoIn(o).map(p => p.to))].filter(x => x !== n) })).filter(g => g.l.length > Math.max(1, holds)).sort((a, b) => a.l.length - b.l.length).slice(0, 8);
    if (!l.length && !beside.length) return "";
    const shared = new Map(); for (const g of l) for (const x of g.l) shared.set(x, (shared.get(x) || 0) + 1);
    const near = new Set(n.out.map(o => o.to)), close = x => (x.kind === n.kind ? 4 : 0) + shared.get(x) + (near.has(x) ? 1 : 0);
    return `<h2 class="label">Its Groups</h2><dl class="facts groups">${beside.length ? row("Beside It", beside) : ""}${l.map(g => row(link(g.to, g.to.short, n), g.l.map(x => [x, close(x)]).sort((a, b) => b[1] - a[1] || b[0].out.length - a[0].out.length).slice(0, 6).map(([x]) => x), g.l.length > 6 ? `, <button type="button" class="all" data-go="${g.to.slug}">All ${(g.l.length + 1).toLocaleString("en-GB")}</button>` : "")).join("")}</dl>`;
  }

  /* ---------- one name ---------- */
  function showName(n) {
    const all = ties(n), once = [...new Map(all.slice().reverse().map(o => [o.to, o])).values()].reverse();      // the picture has each name once, by its best tie
    const W = map.w, H = map.h, fit = Math.max(3, Math.min(10, Math.floor((H - 130) / 56)));
    const side = (list, s) => {
      const l = pickFew(list, fit), gap = Math.min(76, (H - 150) / Math.max(1, l.length));
      return l.map((o, i) => { const y = H / 2 + (i - (l.length - 1) / 2) * gap, v = (y - H / 2) / (H * 0.62); return { o, s, y, x: W / 2 + s * (Math.sqrt(1 - v * v) * W * 0.25 + 24) }; });
    };
    const left = once.filter(o => !o.to.alive), right = once.filter(o => o.to.alive), P = [...side(left, -1), ...side(right, 1)], more = (l, s) => (l.length > fit ? `, ${fit} of ${l.length}` : "");
    const was = cast && cast.now();
    $("scene").innerHTML =
      `<svg aria-hidden="true">${P.map((p, i) => `<path data-p="${i}" class="${p.o.type === OURS ? "ours" : ""}" style="--c:${p.o.to.colour}" />`).join("")}</svg>` +
      (left.length ? `<span class="label side" style="left:26px">${n.kind === "Act" ? "Places and quests" : "Items and places"}${more(left)}</span>` : "") + (right.length ? `<span class="label side" style="right:26px">People and classes${more(right)}</span>` : "") +
      P.map((p, i) => `<button type="button" class="near ${p.s < 0 ? "left" : ""} ${p.o.type === OURS ? "ours" : ""}${twist(p.o) ? " spoil" : ""}" data-go="${p.o.to.slug}" data-p="${i}" style="--c:${p.o.to.colour};top:${p.y}px;${p.s < 0 ? `right:${W - p.x + 17}px;max-width:${p.x - 37}px` : `left:${p.x + 17}px;max-width:${W - p.x - 37}px`}"><b>${esc(label(p.o) + from(p.o, n))}</b><small>${esc(caption(p.o, n))}</small></button>`).join("") +
      `<div class="me${n.kind.length > 13 ? " long" : ""}" style="--c:${n.colour}"><span class="label">${esc(n.kind)}</span><h1>${esc(n.short)}</h1>${n.title ? `<p>${esc(n.title)}</p>` : ""}</div>` +
      (trail.length > 1 ? `<nav class="trail" aria-label="Names you came by">${trail.map(t => (t === n ? `<span aria-current="page">${esc(t.short)}</span>` : `<button type="button" data-go="${t.slug}">${esc(t.short)}</button>`)).join("<span aria-hidden=\"true\">›</span>")}</nav>` : "");
    $("told").innerHTML = tools(n) + (n.shorts ? `<p class="about">Players Say ${esc(n.shorts)}</p>` : "") + `<dl id="facts" class="facts" hidden></dl>` + (n.says || []).map(([act, text]) => `<p class="about">${act}</p>${text ? `<blockquote>${esc(text)}</blockquote>` : ""}`).join("") + (all.length || n.words || isMastery(n) ? "" : `<p class="about" id="alone">${n.out.length ? "Nothing in this game. Try Both." : "Not connected to anything yet."}</p>`) + (isLetter(n) ? `<div id="talk"></div>` : "") +
      words(n) + GROUPS.map(([t, title]) => { const l = all.filter(o => o.type === t && !(n.words && (t === CLOSE || t === AGAINST))); return l.length ? `<h2 class="label">${title.call ? title(n) : title}</h2>${t === OURS ? '<p class="about">Grouped by this site, not by a line from the game.</p>' : ""}<ul>${l.map(o => `<li data-to="${o.to.slug}"${twist(o) ? ' class="spoil"' : ""}><button type="button" data-go="${o.to.slug}"><b>${esc(label(o) + from(o, n))}</b> ${/^(Act|Quest|League)$/.test(n.kind) && o.type !== AFTER && o.type !== ABOUT ? "" : `<span>${esc(caption(o, n))}</span>`}</button>${twist(o) ? COVER : ""}${isLetter(n) ? "" : quote(o, n)}</li>`).join("")}</ul>` : ""; }).join("") +
      groupsOf(n) + aside(n, "Tells Of", n.tells.filter(inGame)) + aside(n, "Mentioned In", n.heard.filter(inGame)) + `<div id="back"></div>` + (isLetter(n) ? "" : `<div id="talk"></div>`) + (n.pick ? `<details class="used" id="used"><summary>${FOLD}Words It Uses</summary></details>` : "");
    $("told").scrollTop = 0; facts(n); talk(n); if ($("used")) $("used").addEventListener("toggle", () => used(n), { once: true });
    document.title = n.short + ": Name Graph";
    cast = newCast(n, P, was);
  }
  // What the people in the towns say of a name. There is a lot of it, so it comes when the first name is opened
  const files = {}, file = name => files[name] ||= new Promise((done, fail) => { const s = document.createElement("script"); s.src = name; s.onload = done; s.onerror = () => { files[name] = null; fail(); }; document.head.append(s); });
  // Every other name in our data, with nothing joined to it and no dot on the map. Many, so they come after the page is up
  let all = null;
  const others = () => all ||= file("rest.js").then(() => {
    const R = window.NOE_REST; for (const [cat, game, names] of R.groups) for (const name of names.split("|")) N.push(make(name, [...R.cats[cat], cat], game));
    called(R.called); bringsUp(R.words); for (const [i, l] of R.places) N[i].says = l; for (const [i, p] of R.picks) if (p !== undefined) N[i].pick = p;
    Object.assign(D.ids, R.ids); for (let i = D.nodes.length; i < N.length; i++) address(N[i], i);
  }, () => { all = null; });
  // What is known of a name: its kind, level, whose make it is, when it came. Where the games differ, each says its own
  const SAID = { sort: "Kind", origin: "Comes From", means: "The Story", dev: "Developers Say", version: "Version", part: "Body Part", creature: "Creature", rarity: "Rarity", people: "People", attribute: "Attribute", level: "Level", tag: "Tags", "goes on": "Found On", piece: "Pieces", set: "Cards In A Set", tree: "Found In", land: "Land", act: "Act", league: "League", since: "Added In", removed: "Removed In", notes: "In Patch Notes", began: "Began" };
  const day = s => new Date(s + "T00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  // The page a fact leads to, if there is one: which sorts of page it may be. The Templar people are not the class, and Temple the map is no kind of land
  const LEADS = { people: /^(Group|Place)$/, tree: /^(Class|Ascendancy|Event Ascendancy|Mechanic)$/, league: /^League$/, since: /^League$/, act: /^Act$/, creature: /^Concept$/, land: /^Concept$/, attribute: /^Stat$/, tag: /^(Concept|Mechanic)$/, sort: /^Mechanic$/, "goes on": /^Mechanic$/, piece: /^Mechanic$/ }, CALLED = /^(Mechanic|League|Place|Concept|Skill|Class)$/;
  let named = null, hasAll = false; const foundAs = new Map();
  const pagesOf = (f, v, g) => {
    if (!LEADS[f]) return []; const k = f + g + v; if (foundAs.has(k)) return foundAs.get(k);
    if (!named) { named = new Map(); for (const x of N) named.set(x.name, [...(named.get(x.name) || []), x]); }
    // A One Hand Sword is on the page of the Sword (data/fact-pages.txt)
    const other = window.NOE_KNOWN.pages[f + "|" + v], at = w => (named.get(w) || []).filter(x => (other ? CALLED : LEADS[f]).test(x.kind) && (!g || !x.game || x.game === g)).sort((a, b) => (a.kind === "League" ? 0 : 1) - (b.kind === "League" ? 0 : 1)).slice(0, 1);
    let l = f === "act" ? (g ? [g] : [1, 2]).flatMap(i => at((/^\d/.test(v) ? "Act " : "") + v + ", Path of Exile" + (i === 2 ? " 2" : ""))) : f === "goes on" ? [...at(other || v), ...at(v.replace(/s$/, ""))].slice(0, 1) : at(other || v);
    // The versions go by short: Settlers, Ambush and Invasion
    if (f === "since" && !l.length && v !== "Early Access") l = v.split(" and ").flatMap(w => { const exact = at(w), near = exact.length ? exact : N.filter(x => x.kind === "League" && x.name.split(" ").includes(w)); return near.length === 1 ? near : []; });
    foundAs.set(k, l); return l;
  };
  const known = (K, s) => (s || "").split(";").filter(Boolean).map(r => { const [g, f, v] = r.split(","); return [+g, K.fields[f], v.split(" ").map(i => K.values[i])]; }), since = (K, g, v) => K.versions[g || 1][v] || "";
  function facts(n) {
    file("facts.js").then(() => {
      const K = window.NOE_KNOWN, l = known(K, K.of[N.indexOf(n)]).filter(([g]) => !g || g === (game || n.game || g)); if (me !== n || !$("facts")) return;
      const to = (f, v, g) => { const p = pagesOf(f, v, g || n.game).filter(x => x !== n); return p.length > 1 && f === "since" ? p.map(x => link(x, x.name, n)).join(", ") : link(p[0], v, n); };
      const post = v => { const [, text, id, when] = v.match(/^(.+) \[(\d+) \| (.+)\]$/); return `${esc(text)} <a href="https://www.pathofexile.com/forum/view-thread/${id}" target="_blank" rel="noopener">Forum, ${when}</a>`; };
      const one = (f, v, g) => (f === "dev" ? post(v) : f === "since" || f === "removed" ? esc(v) + (since(K, g, v) && since(K, g, v) !== n.name ? " " + to("since", since(K, g, v), g) : "") : f === "began" ? day(v) : to(f, v, g)), rows = new Map();
      for (const [g, f, v] of l) rows.set(f, [...(rows.get(f) || []), v.map(x => one(f, x, g)).join(f === "dev" ? "<br>" : "&#8288;, ") + (g && !game && !n.game ? " (" + GAMES[g] + ")" : "")]);
      if (l.length) { $("facts").innerHTML = [...rows].map(([f, v]) => `<div><dt>${SAID[f]}</dt><dd>${v.join("<br>")}</dd></div>`).join(""); $("facts").hidden = false; }
      // Karui has a page, but among the other names
      return others().then(() => { if (hasAll) return back(n, K); hasAll = true; named = null; foundAs.clear(); facts(n); });
    }).catch(() => {});
  }
  // And the way back: on a page that facts lead to, everything they lead from. Those already tied to it are above; the versions of an item go without saying
  const BACK = { people: "Of This People", tree: "Passives", league: "Also From This League", act: "Also In This Act", creature: "Creatures", tag: "Tagged With It", sort: "Of This Kind", "goes on": "Mods Found On It", piece: "Cosmetics For It", land: "Maps", attribute: "What Asks For It", since: "Added In Its Patch" };
  let backs = null;
  function back(n, K) {
    if (me !== n || !$("back")) return;
    if (!backs) {
      backs = new Map(); const version = K.fields.indexOf("version");
      for (const [i, s] of Object.entries(K.of)) { if (s.split(";").some(r => +r.split(",")[1] === version)) continue; for (const [g, f, l] of known(K, s)) for (const v of l) for (const p of pagesOf(f, f === "since" ? since(K, g, v) : v, g || N[i].game)) { if (p === N[i]) continue; if (!backs.has(p)) backs.set(p, []); backs.get(p).push([f, N[i], g]); } }
    }
    const tied = new Set(n.out.filter(o => o.type !== FACT).map(o => o.to)), l = (backs.get(n) || []).filter(([, x, g]) => !tied.has(x) && (!game || (!g || g === game) && (!x.game || x.game === game))), FEW = 12, lists = [];
    $("back").innerHTML = Object.entries(BACK).map(([f, title]) => {
      const kinds = new Map(); for (const [, x] of l.filter(r => r[0] === f)) { if (f === "since" && l.some(r => r[0] === "league" && r[1] === x)) continue; if (!kinds.has(x.kind)) kinds.set(x.kind, new Set()); kinds.get(x.kind).add(x); } if (!kinds.size) return "";
      const names = l => l.map(x => link(x, x.name, n)).join("&#8288;, ");      // no line starts with a comma
      return `<h2 class="label">${title}</h2><dl class="facts">${[...kinds].sort((a, b) => a[1].size - b[1].size).map(([kind, s]) => { const all = [...s].sort((a, b) => b.out.length - a.out.length); const many = all.length > FEW + 3, few = many && names(all.slice(0, FEW)) + `, <button type="button" class="all" data-all="${lists.length}">All ${all.length.toLocaleString("en-GB")}</button>`; if (many) lists.push([few, () => names(all)]); return `<div><dt>${esc(kind)}</dt><dd>${many ? few : names(all)}</dd></div>`; }).join("")}</dl>`;
    }).join("");
    if (l.length && $("alone")) $("alone").remove();
    // Opened, a list can be folded again from its top and, as some are long, from its end
    $("back").onclick = e => {
      const b = e.target.closest("[data-all], [data-few]"); if (!b) return; e.stopPropagation();
      const dd = b.closest("dd"), i = b.dataset.all || b.dataset.few, [few, every] = lists[i], less = `<button type="button" class="all" data-few="${i}">Show Fewer</button>`;
      dd.innerHTML = b.dataset.all ? less + "<br>" + every() + "<br>" + less : few; dd.tabIndex = -1; dd.focus({ preventScroll: true }); if (b.dataset.few) dd.scrollIntoView({ block: "nearest" });
    };
  }
  function talk(n) {
    file("talk.js").then(() => {
      const l = ((window.NOE_TALK || {})[N.indexOf(n)] || []).filter(x => !game || x[3] === game), f = ((window.NOE_FLAVOUR || {})[N.indexOf(n)] || []).filter(x => !game || !x[1] || x[1] === game); if (me !== n || !(l.length || f.length) || !$("talk")) return;
      $("talk").innerHTML = (f.length ? `<h2 class="label">${isLetter(n) ? "What It Says" : isMastery(n) ? "What You Can Choose" : "Flavour Text"}</h2>` + f.map(([text]) => `<blockquote>${esc(text)}</blockquote>`).join("") : "") + (!l.length ? "" : `<h2 class="label">What They Say</h2><div class="spoil"><button type="button" class="cover" data-reveal>May Spoil The Story. Show</button><ul>` + l.map(([who, by, text]) => `<li><blockquote>${esc(text)}<cite>${link(N[who], by, n)}</cite></blockquote></li>`).join("") + "</ul></div>");
    }, () => {});
  }
  // What the generator makes names of when this one is picked (tools/build-used.mjs), when somebody opens it
  const USED_FIRST = { own: "Its Own", short: "Players Say", cut: "Cut To", rule: "Cut To", joke: "Joke Spellings", jokes: "Jokes" };
  const used = n => file("used.js").then(() => others()).then(() => {
    const U = window.NOE_USED, box = $("used"); if (me !== n || !box) return;
    const rows = new Map(); let ruled = false;
    for (const s of (U.of[N.indexOf(n)] || "").split("|").filter(Boolean)) {
      const at = s.indexOf(":"), g = +s.slice(0, at); if (game && g && g !== game) continue;
      for (const x of s.slice(at + 1).split(" ")) { const k = U.rows[parseInt(x[0], 36)], title = USED_FIRST[k] || k, l = rows.get(title) || new Map(); if (k === "rule") ruled = true; for (const w of U.lists[parseInt(x.slice(1), 36)].split(" ")) if (!l.has(w)) l.set(w, k === "rule"); rows.set(title, l); }
    }
    const order = Object.values(USED_FIRST).slice(0, 4).concat(U.rows.slice(6), "Joke Spellings", "Jokes");
    box.insertAdjacentHTML("beforeend", rows.size ? `<p class="about">What names are made of when this is picked. Jokes are for Silly names${ruled ? ". In italics: cut by the code, not from a list" : ""}.</p><dl class="facts">${[...new Set(order)].filter(t => rows.has(t)).map(t => `<div><dt>${t}</dt><dd>${[...rows.get(t)].map(([w, made]) => (made ? `<i>${esc(w)}</i>` : esc(w))).join(", ")}</dd></div>`).join("")}</dl>` : `<p class="about">Nothing yet.</p>`);
  }, () => { if ($("used") && me === n) $("used").insertAdjacentHTML("beforeend", `<p class="about">Couldn't load. Close and open the page to try again.</p>`); });
  // Too many for the picture: some of every sort, the closest first
  function pickFew(list, fit) {
    if (list.length <= fit) return list;
    const by = [...GROUPS, [BESIDE], [FACT]].map(([t]) => list.filter(o => o.type === t)), out = [];
    for (let i = 0; out.length < fit; i++) for (const g of by) if (g[i] && out.length < fit) out.push(g[i]);
    return list.filter(o => out.includes(o));
  }
  // The link is the generator's own icon; another path is a road that forks
  const icon = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, LINK = icon('<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>');
  const OTHER = icon('<circle cx="4.5" cy="12" r="2"/><path d="M6.5 12c5.5 0 4-6.5 9.5-6.5h4.5M17.5 2.5l3 3-3 3M6.5 12c5.5 0 4 6.5 9.5 6.5h4.5M17.5 15.5l3 3-3 3"/>');
  const SPARKLE = icon('<path d="M11 4c.8 5 2.5 6.7 7.5 7.5-5 .8-6.7 2.5-7.5 7.5-.8-5-2.5-6.7-7.5-7.5C8.5 10.7 10.2 9 11 4zM19 3v4M17 5h4M19.5 17v3M18 18.5h3"/>');
  const EYE = icon('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/><path class="shut" d="m4 4 16 16"/>');
  const FOLD = icon('<path d="M5 12h14"/><path class="plus" d="M12 5v14"/>');      // + when closed, - when open
  const WIND = '<path d="M3 8.5h10.5a2.7 2.7 0 1 0-2.7-2.7M3 12.5h15.3a2.7 2.7 0 1 1-2.7 2.7M3 16.5h6.5a2.3 2.3 0 1 1-2.3 2.3"/>', MOVING = icon(WIND), STILL = icon(WIND + '<path d="M4 3.5 20.5 21"/>');
  const tools = n => `<div class="does"><button type="button" data-share>${LINK}Copy Link</button>${!n.pick ? "" : `<a href="../#?with=${n.pick}${n.game === 2 ? "&game=2" : ""}">${SPARKLE}Make A Name</a>`}${spoilers()}</div><p class="about">${["In both games", "Path of Exile", "Path of Exile 2"][n.game]}</p>`;

  /* ---------- from one name to another ---------- */
  const passed = (x, n) => { for (; x; x = x.back) if (x.n === n) return true; return false; };      // never the same name twice
  // A person can lead from one game to the other. A place, an item or a base can't: who is in Kingsmarch in PoE2 never met the ones there in PoE1. So each stop is a name and the game we came to it in (0: either)
  function way(a, b, used = new Set()) {
    const stops = new Map(), stop = (n, g) => { const k = n.slug + "|" + g; if (!stops.has(k)) stops.set(k, { n, g, far: Infinity }); return stops.get(k); };
    // The nearest stop first: a heap, each [how far, the stop]. One that has since been reached by a shorter way is passed over
    const heap = [], put = (far, s) => { let i = heap.push([far, s]) - 1; for (let up; i && heap[up = (i - 1) >> 1][0] > heap[i][0]; i = up) [heap[up], heap[i]] = [heap[i], heap[up]]; };
    const take = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; for (let i = 0, k; (k = 2 * i + 1) < heap.length; i = k) { if (k + 1 < heap.length && heap[k + 1][0] < heap[k][0]) k++; if (heap[i][0] <= heap[k][0]) break; [heap[i], heap[k]] = [heap[k], heap[i]]; } } return top; };
    const first = stop(a, 0); first.far = 0; put(0, first);
    while (heap.length) {
      let [reached, x] = take(); if (reached > x.far) continue;
      if (x.n === b) { const steps = []; for (; x.by; x = x.back) steps.unshift(x.by); return steps; }
      for (const o of x.n.out) if (inGame(o) && !(x.g && o.game && o.game !== x.g) && (o.to === b || !joke(o.to) || joke(x.n) || joke(b)) && !passed(x, o.to)) {      // no way between two others leads through a joke
        const far = x.far + COST[o.type] + (o.to !== b ? (DULL[o.to.kind] || 0) + (used.has(o.to.short) ? 12 : 0) : x.n === a && used.size ? 12 : 0), y = stop(o.to, o.to.alive ? 0 : o.game || x.g);
        if (far < y.far) { Object.assign(y, { far, by: o, back: x }); put(far, y); }
      }
    }
    return null;
  }
  // A class knows everyone: a dull way round. What came out together, or is in the same act, has nothing to do with the world: only when there is no other way
  const DULL = { Class: 2.5, "Event Ascendancy": 2.5, League: 30, Expansion: 30, Act: 30, "Concept": 30, Meme: 29, "Player Habit": 29 }, outside = steps => steps.slice(0, -1).some(o => DULL[o.to.kind] === 30);
  // The best path, and up to two more that go by other names and are not much longer
  function ways(a, b) {
    const best = way(a, b); if (!best) return [];
    const all = [best], used = new Set(["", ...best.slice(0, -1).map(o => o.to.short)]);
    while (all.length < 3 && !outside(best)) {
      const next = way(a, b, used), via = next.slice(0, -1).map(o => o.to.short), fresh = via.filter(n => !used.has(n)).length;
      if (outside(next) || fresh * 2 <= via.length || next.length > best.length + 4) break;
      all.push(next); via.forEach(n => used.add(n));
    }
    return all;
  }
  const wayTo = (a, b, i) => a.slug + "/" + b.slug + (i ? "/" + (i + 1) : "");      // the second path: kaom/izaro/2
  function showWay(a, b) {
    const all = ways(a, b), at = turn < all.length ? turn : 0, steps = all[at], n = steps && steps.length, again = document.activeElement?.hasAttribute("data-next"); turn = at;
    cast = null;
    $("scene").innerHTML = steps
      ? `<div class="thread"><button type="button" data-go="${a.slug}">${esc(a.short)}</button>${steps.map((o, i) => `<div class="step ${o.type === OURS ? "ours" : ""}${twist(o) ? " spoil" : ""}" style="animation-delay:${i * 180 + 80}ms">${twist(o) ? COVER : ""}<p>${esc(o.does)}</p>${quote(o)}</div><button type="button" data-go="${o.to.slug}" style="animation-delay:${i * 180 + 160}ms">${esc(label(o))}</button>`).join("")}</div>`
      : `<div class="thread"><div class="none"><h1>No connection found</h1><p>${game ? "Not in this game alone. Try Both." : "No line found in the game that connects them yet."}</p></div></div>`;
    $("told").innerHTML = `<div class="does"><button type="button" data-share>${LINK}Copy Link</button>${all.length > 1 ? `<button type="button" data-next data-go="${wayTo(a, b, (at + 1) % all.length)}">${OTHER}Another Path</button>` : ""}${spoilers()}</div><p class="about">${steps ? `${n} step${n === 1 ? "" : "s"} from ${esc(a.short)} to ${esc(b.short)}${all.length > 1 ? `. Path ${at + 1} of ${all.length}` : ""}` : ""}</p><h2 class="label">Try Another</h2><ul>${TRY.filter(([x, y]) => slugs.has(x) && slugs.has(y)).map(([x, y]) => `<li><button type="button" data-go="${x}/${y}"><b>${esc(slugs.get(x).short)}</b> <span>to</span> <b>${esc(slugs.get(y).short)}</b></button></li>`).join("")}</ul>`;
    document.title = `${a.short} to ${b.short}: Name Graph`; $("scene").querySelector(".thread").scrollTop = 0; if (again) $("told").querySelector("[data-next]")?.focus();
    return steps ? [a, ...steps.map(o => o.to)] : [a, b];
  }
  const TRY = [["kitava", "headhunter"], ["zana", "faustus"], ["lilly-roth", "daresso"], ["kaom", "izaro"], ["shakari", "innocence"], ["sirus", "piety"], ["merveil", "atziri"]];

  /* ---------- the map: always there, behind everything ---------- */
  const { step, radius, ends, bundler } = window.NOE_SETTLE, narrow = matchMedia("(max-width: 1000px)");
  const regions = D.map.regions.map(([x, y, text]) => ({ x, y, text, dots: [], ties: [] }));
  const spots = D.map.at.map(([i, x, y, weight, g], rank) => { const n = N[i], s = { n, x, y, home: [x, y], lanes: new Map(), vx: 0, vy: 0, rank, r: radius(weight), ties: 0, in: regions[g] }; n.spot = s; s.in.dots.push(s); return s; });
  const loud = spots.slice().sort((a, b) => (b.n.alive - a.n.alive) || a.rank - b.rank);      // who stands out: people first
  // What is drawn, and what pulls: the ties that made the regions
  const threads = D.links.map(([a, b, t, , , game]) => ({ a: N[a].spot, b: N[b].spot, t, game })).filter(l => l.a && l.b);
  // The roads between two regions, worked out by tools/graph-lanes.mjs: whom it joins, where it starts, and how far to each next point
  // The dots move, so the ends of a road go along with theirs: all the way at the dot, not at all once it's well on its lane (pull)
  const lanes = D.map.lanes.map(([i, j, ...way]) => {
    const a = N[i].spot, b = N[j].spot, n = way.length, run = [], pull = new Float32Array(n); let [x, y] = a.home, far = 0;
    for (let k = 0; k < n; k += 2) { way[k] = way[k] / 4 + (k ? way[k - 2] : 0); way[k + 1] = way[k + 1] / 4 + (k ? way[k - 1] : 0); far += Math.hypot(way[k] - x, way[k + 1] - y); x = way[k]; y = way[k + 1]; run.push(far); }
    far += Math.hypot(b.home[0] - x, b.home[1] - y); const reach = Math.min(far / 2, 340), fades = d => { const e = Math.max(0, 1 - d / reach); return e * e * (3 - 2 * e); };
    run.forEach((d, k) => { pull[k * 2] = fades(d); pull[k * 2 + 1] = fades(far - d); });
    const lane = { a, b, way, pull, now: Float32Array.from(way) }; a.lanes.set(b, lane); b.lanes.set(a, lane); return lane;
  });
  const leaves = (s, { a, now }) => (s === a ? [now[0], now[1]] : [now[now.length - 2], now[now.length - 1]]);      // where a road first goes from this end
  for (const l of threads) {
    if (l.a.rank > l.b.rank) [l.a, l.b] = [l.b, l.a];      // from the one with more ties, so all that hangs on it bends the same way
    const { a, b, t } = l; if (a.in !== b.in || ![PEOPLE, FLAVOUR, DROP, KEY, FORM, MEET].includes(t)) continue;
    const had = a.in.ties.find(x => x[0] === a && x[1] === b), w = t === PEOPLE ? 3 : t === FORM ? 6 : t === MEET ? 0.3 : 1; if (had) had[2] += w; else { a.in.ties.push([a, b, w]); a.ties++; b.ties++; }
  }
  /* Inside a region a tie leaves each of its dots at an angle from the straight way (e at a, f at b), so that lines pass through a dot and swing from side to side.
     Two that meet at a dot are one line through it, and where they lie on the same side it runs on past the dot and comes round, never back on itself */
  const drawn = new Set(threads.map(l => l.a.rank + " " + l.b.rank)), isDrawn = l => drawn.has(Math.min(l.a.rank, l.b.rank) + " " + Math.max(l.a.rank, l.b.rank));
  const branches = ends(threads.map(l => [l.a, l.b])), hangs = new Map(branches), bends = [], paired = new Set();      // the ones that run out hang on a dot; the others join two
  const turnsAt = new Map(), at = s => { if (!turnsAt.has(s)) turnsAt.set(s, { s, roads: [...s.lanes.values()].filter(isDrawn), joins: [], hung: [], on: null, axis: null, over: null }); return turnsAt.get(s); };
  const bent = (a, b, hung) => { const l = { a, b, hung, e: 0, f: 0, toE: 0, toF: 0, way: 0, bend: [0, 0, 0, 0] }, p = { l, a: true, s: a, o: b }, q = { l, a: false, s: b, o: a }; bends.push(l); if (hung) { at(a).hung.push(p); at(b).on = q; } else { at(a).joins.push(p); at(b).joins.push(q); p.back = q; q.back = p; } };
  for (const [s, on] of branches) if (!s.lanes.has(on)) bent(on, s, true);
  for (const { a, b } of threads) { const k = a.rank + " " + b.rank; if (a !== b && hangs.get(a) !== b && hangs.get(b) !== a && !a.lanes.has(b) && !paired.has(k)) { paired.add(k); bent(a, b, false); } }
  for (const l of lanes) if (isDrawn(l)) { at(l.a); at(l.b); }
  // The bigger dot sets the direction and the smaller ones take it over, from big to small: lead is the line that comes from the biggest neighbour, if that is bigger than the dot itself
  const order = [...turnsAt.values()].sort((a, b) => a.s.rank - b.s.rank); for (const c of order) c.lead = [...c.joins, ...(c.on ? [c.on] : [])].filter(p => p.o.rank < c.s.rank).sort((p, q) => p.o.rank - q.o.rank)[0] || null;
  const TURN = Math.PI * 2, wrap = e => e - TURN * Math.round(e / TURN), bearing = (s, o) => Math.atan2(o.y - s.y, o.x - s.x), nearer = (axis, e) => (Math.abs(wrap(axis - e)) <= Math.PI / 2 ? 0 : Math.PI);
  const angle = p => (p.a ? p.l.toE : p.l.toF), bow = (p, e) => { if (p.a) p.l.toE = e; else p.l.toF = e; };
  const roadsAt = c => { let x = 0, y = 0; for (const l of c.roads) { const [u, v] = leaves(c.s, l), e = 2 * Math.atan2(v - c.s.y, u - c.s.x); x += Math.cos(e); y += Math.sin(e); } return Math.atan2(y, x) / 2; };
  const onwards = (p, way) => { let e = wrap(way - bearing(p.s, p.o)); const was = angle(p); if (Math.abs(e) > 2.4 && was * e < 0) e -= Math.sign(e) * TURN; bow(p, Math.max(-2.8, Math.min(2.8, e))); };      // out along a given way, round the same side as before
  const ease = e => { const far = Math.abs(e); return far < 1 ? e : Math.sign(e) * (1 + (far - 1) * 0.4); }, tail = e => -0.8 * Math.max(-1.4, Math.min(1.4, e));      // tail: how a line comes in where nothing else asks for a direction
  const comes = p => bearing(p.s, p.o) + angle(p) + Math.PI, other = p => (p.a ? p.l.toF : p.l.toE);      // which way a line goes on past its dot
  // Which direction the joins of a dot take: a road that comes in sets it, or the line from a bigger dot. Else the one that lets each bend, neither along it nor square to it, with some on both sides, and best of all an S, bending at both ends the same way round.
  // Another has to be clearly better to take over; in between it turns along with the dots
  function choose(c) {
    const ways = c.joins.map(p => bearing(c.s, p.o)), off = (axis, e) => wrap(axis + nearer(axis, e) - e);
    if (c.roads.length) c.axis = roadsAt(c); else if (c.lead) c.axis = comes(c.lead); else {
      const good = axis => { let sum = 0, one = 0; ways.forEach((e, i) => { const x = off(axis, e), far = Math.abs(x) - 0.66, back = angle(c.joins[i].back); sum += 1 - (far / (far < 0 ? 0.66 : 0.91)) ** 2 + (back * x > 0 ? 0.35 : 0); if (nearer(axis, e)) one++; }); return sum + Math.min(one, ways.length - one) * 0.6; };
      let best = c.axis === null ? -Infinity : good(c.now) + 0.5, axis = c.now; for (let k = 0; k < 36; k++) { const g = good(k * Math.PI / 36); if (g > best) { best = g; axis = k * Math.PI / 36; } }
      c.axis = axis;
    }
    c.home = ways; c.side = ways.map(e => nearer(c.axis, e));
  }
  function aim(c) {
    const { s, roads, joins, hung, on, lead } = c, all = [...joins, ...hung]; if (on) all.push(on); const n = roads.length + all.length;
    if (!all.length) return;
    if (n === 1) { bow(all[0], on ? tail(on.l.toE) : 0.35); return; }
    if (lead) { const e = other(lead); bow(lead, room(e, lead === on ? tail(e) : Math.sign(e || 1) * Math.max(0.55, Math.min(1.2, Math.abs(e) * 0.9)))); }      // one that joins two dots makes an S
    if (n === 2) {
      if (roads.length) { const [x, y] = leaves(s, roads[0]); onwards(all[0], Math.atan2(s.y - y, s.x - x)); return; }
      const [p, q] = all, d = wrap(bearing(s, q.o) - bearing(s, p.o)), each = (Math.PI - Math.abs(d)) / 2 * (d < 0 ? -1 : 1); if (!lead) { bow(p, -each); bow(q, each); return; }
      bow(lead, mix(angle(lead), lead === p ? -each : each, 0.35)); onwards(lead === p ? q : p, comes(lead)); return;      // it gives way a little, the smaller one's line does the rest
    }
    if (roads.length || joins.length) {
      const agree = Math.max(0.25, Math.min(1, 1.3 - joins.length * 0.09)); let by = 0; const ways = joins.map((p, i) => { const e = bearing(s, p.o); by += wrap(e - c.home[i]); return e; });
      c.now = roads.length ? c.axis + wrap(2 * (roadsAt(c) - c.axis)) / 2 : lead ? comes(lead) : c.axis + by / (ways.length || 1);
      ways.forEach((e, i) => joins[i] !== lead && bow(joins[i], mix(0.35, ease(wrap(c.now + c.side[i] - e)), agree)));
      for (const p of hung) { let off = wrap(c.now - bearing(s, p.o)); if (off > Math.PI / 2) off -= Math.PI; else if (off < -Math.PI / 2) off += Math.PI; bow(p, mix(0.35, off * (1 - Math.pow(Math.abs(off) / (Math.PI / 2), 6)), agree)); }
    } else {
      if (on && on !== lead) bow(on, tail(on.l.toE));
      const way = on ? bearing(s, on.o) + on.l.toF + Math.PI : 0;
      for (const p of hung) { const off = on ? wrap(way - bearing(s, p.o)) : 0.35, far = Math.abs(off); bow(p, Math.sign(off) * (far < 1.1 ? far : 1.1 - (far - 1.1) * 0.35)); }      // in a fan, one that lies behind bends less
    }
    if (n > 4) return;
    // A few that all leave to the same side: the shortest runs on past the dot
    const out = roads.map(l => { const [x, y] = leaves(s, l); return Math.atan2(y - s.y, x - s.x); }).concat(all.map(p => bearing(s, p.o) + angle(p)));
    let x = 0, y = 0; for (const e of out) { x += Math.cos(e); y += Math.sin(e); } const way = Math.atan2(y, x), least = Math.min(...out.map(e => Math.cos(e - way)));
    if (least < (c.over ? 0.1 : 0.4)) { c.over = null; return; }
    c.over ||= all.filter(p => p !== on && p !== lead).sort((p, q) => Math.hypot(p.o.x - s.x, p.o.y - s.y) - Math.hypot(q.o.x - s.x, q.o.y - s.y))[0] || on || lead; onwards(c.over, way + Math.PI);
  }
  const reach = (e, far) => Math.max(0.36, Math.min(0.95, 0.36 / Math.cos(e / 2) ** 2, 50 / far));      // the more it turns the wider it swings, as an arc of a circle would, though a long one no wider than a short one
  const turned = (x, y, e) => { const r = reach(e, Math.hypot(x, y) || 1), c = Math.cos(e) * r, z = Math.sin(e) * r; return [x * c - y * z, x * z + y * c]; };
  // One that turns far at one end comes in from the side at the other, or it would close to a point
  function room(e, f) { const far = Math.min(1, Math.max(0, Math.abs(e) - 0.8) / 0.6), side = -Math.sign(e); return mix(f, side * Math.max(1.2, Math.min(1.5, side * f)), far); }
  let aimed = 0;
  function flow(now) {      // now: at once, not bit by bit
    for (const { a, b, way, pull, now } of lanes) { const ax = a.x - a.home[0], ay = a.y - a.home[1], bx = b.x - b.home[0], by = b.y - b.home[1]; for (let k = 0; k < way.length; k += 2) { now[k] = way[k] + ax * pull[k] + bx * pull[k + 1]; now[k + 1] = way[k + 1] + ay * pull[k] + by * pull[k + 1]; } }
    if (now || aimed++ % 20 === 0) for (let k = now ? 3 : 1; k--;) for (const c of order) { if (c.joins.length || c.roads.length) choose(c); if (k) aim(c); }
    for (const c of order) aim(c);
    for (const l of bends) {
      const { a, b, bend } = l, x = b.x - a.x, y = b.y - a.y, still = now ? 1 : 0.16; l.e += (l.toE - l.e) * still; l.f += (l.toF - l.f) * still; let { e, f } = l;
      l.way ||= e + (l.hung ? 0 : f) < 0 ? -1 : 1; const flat = Math.max(0, 1 - Math.abs(e) - Math.abs(f)) / 2 * l.way; e += flat; f += l.hung ? -flat : flat;      // never quite straight
      e = Math.max(-2.1, Math.min(2.1, e)); f = Math.max(-2.1, Math.min(2.1, f)); if (Math.abs(e) >= Math.abs(f)) f = room(e, f); else e = room(f, e);
      l.row.most = Math.min(l.hung ? 14 : 22, Math.hypot(x, y) * 0.3) * Math.min(1, Math.max(0, 2 - Math.max(Math.abs(e), Math.abs(f))));      // one that comes round doesn't join its neighbours: that would press it flat
      const [p, q] = turned(x, y, e), [u, v] = turned(-x, -y, f); bend[0] = a.x + p; bend[1] = a.y + q; bend[2] = b.x + u; bend[3] = b.y + v;
    }
  }
  /* Every tie as a row of points, so that neighbours can run together (see bundler in settle.js) */
  const strands = [], strand = (a, b, n, more) => { const s = { a, b, n, base: new Float32Array(n * 2), off: new Float32Array(n * 2), heft: Math.max(0.7, Math.min(2.5, Math.sqrt(Math.hypot(a.home[0] - b.home[0], a.home[1] - b.home[1]) / 80))), ...more }; strands.push(s); (a.strands ||= new Map()).set(b, s); (b.strands ||= new Map()).set(a, s); return s; };
  const pieces = (a, b) => Math.max(9, Math.min(18, Math.round(Math.hypot(a.home[0] - b.home[0], a.home[1] - b.home[1]) / 8)));
  for (const lane of lanes) {      // a road is a run of bends, each from the middle between two of its points to the next: where along them each point here lies
    const { a, b, way } = lane, bends = way.length / 2, n = Math.max(12, Math.min(48, bends * 3)), at = []; for (let i = 0; i < n; i++) { const e = i / (n - 1) * bends, j = Math.min(bends - 1, e | 0), t = e - j; at.push(j, t); }
    strand(a, b, n, { lane, at, most: 34, seen: isDrawn(lane) });
  }
  for (const l of bends) l.row = strand(l.a, l.b, pieces(l.a, l.b), { bend: l.bend, most: 0, seen: true });
  function curves() {
    for (const { a, b, n, base, lane, at, bend } of strands) {
      if (lane) {
        const w = lane.now, end = w.length / 2 - 1;
        for (let i = 0; i < n; i++) { const j = at[i * 2], t = at[i * 2 + 1], u = 1 - t, x = w[j * 2], y = w[j * 2 + 1], fx = j ? (w[j * 2 - 2] + x) / 2 : a.x, fy = j ? (w[j * 2 - 1] + y) / 2 : a.y, gx = j < end ? (x + w[j * 2 + 2]) / 2 : b.x, gy = j < end ? (y + w[j * 2 + 3]) / 2 : b.y; base[i * 2] = u * u * fx + 2 * u * t * x + t * t * gx; base[i * 2 + 1] = u * u * fy + 2 * u * t * y + t * t * gy; }
      } else for (let i = 0; i < n; i++) {
        const t = i / (n - 1), u = 1 - t;
        const p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t; base[i * 2] = p * a.x + q * bend[0] + r * bend[2] + s * b.x; base[i * 2 + 1] = p * a.y + q * bend[1] + r * bend[3] + s * b.y;
      }
    }
  }
  const bundle = bundler(strands), EASE = 40; let stirred = true, settled = false, loose = EASE;      // the dots moved, and how many steps until the curves have come to rest
  function follow() {
    const live = moves || heat > 0.006 || warm; if (stirred) loose = EASE; if (!loose) return;
    let n = live ? 1 : loose; flow(!live || !settled); settled = true; curves(); stirred = false; loose -= n; while (n--) bundle(); if (loose) draw();
  }
  const ink = (() => { const c = getComputedStyle(document.documentElement), v = k => c.getPropertyValue(k).trim(); return { text: v("--text"), gold: v("--gold"), bg: v("--panel-deep") }; })();
  const map = $("map"), g = map.getContext("2d"), view = { x: 0, y: 0, k: 1, least: 1 };
  let over = null, path = null, shade = 0, home = null, cast = null, flight = null, heat = 0, warm = 0, frame = 0, last = 0;
  const on = s => !game || !s.n.game || s.n.game === game, px = s => (s.x - view.x) * view.k + map.w / 2, py = s => (s.y - view.y) * view.k + map.h / 2;
  const mix = (a, b, e) => a + (b - a) * e, soft = t => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2);

  function size() {
    const dpr = Math.min(2, devicePixelRatio || 1); map.dpr = dpr; map.w = $("stage").clientWidth; map.h = $("stage").clientHeight; map.width = map.w * dpr; map.height = map.h * dpr; view.least = whole().k;
  }
  function around(points, margin, most) {
    const X = points.map(p => p[0]), Y = points.map(p => p[1]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y);
    return { x: (a + b) / 2, y: (c + d) / 2, k: Math.min(most || Infinity, map.w / (b - a + margin), map.h / (d - c + margin)) };
  }
  const whole = () => around(spots.map(s => s.home), 84);
  function fitMap() { const v = whole(); Object.assign(view, v); view.least = v.k; }

  // The system's wish for less motion holds until you choose for yourself here
  let moves = !matchMedia("(prefers-reduced-motion: reduce)").matches; try { const m = localStorage.getItem("noe-graph-motion"); if (m) moves = m === "on"; } catch {}
  const sayMotion = () => { $("motion").innerHTML = moves ? MOVING + "Motion On" : STILL + "Motion Off"; $("motion").setAttribute("aria-pressed", moves); };
  const bloom = () => { for (const s of spots) { s.x = mix(s.in.x, s.x, 0.45); s.y = mix(s.in.y, s.y, 0.45); } heat = 0.6; stirred = true; draw(); };      // the regions open like flowers
  $("motion").addEventListener("click", () => { moves = !moves; try { localStorage.setItem("noe-graph-motion", moves ? "on" : "off"); } catch {} sayMotion(); if (moves) bloom(); }); sayMotion(); saySpoilers();

  /* One clock for all that moves: the dots settling, the camera, the names swinging out */
  const draw = () => { if (!frame) frame = requestAnimationFrame(tick); };
  function tick(now) {
    frame = 0; const dt = Math.min(50, now - last || 16); last = now;
    if (heat > 0.006 || warm) { stirred = true; for (let n = Math.max(1, Math.round(dt / 16.7)); n--;) { for (const r of regions) step(r, heat); heat += (warm - heat) * 0.028; } }
    if (flight) { flight.start ??= now; flight.to(Math.min(1, (now - flight.start) / flight.ms)); if (now - flight.start >= flight.ms) { const f = flight; flight = null; if (f.done) f.done(); } }
    paint(); if (heat > 0.006 || warm || flight) draw();
  }
  // The camera zooms about one still point, so what you chose glides to the middle
  const clear = () => { cast = null; $("scene").innerHTML = ""; };
  const mine = () => { if (!me && cast) { clear(); shade = 0; } flight = null; };
  function fly(to, dark, ms, done) {
    const from = { x: view.x, y: view.y, k: view.k }, was = shade, same = Math.abs(Math.log(to.k / from.k)) < 0.05, moving = cast;
    const go = t => {
      const e = soft(t); view.k = from.k * Math.pow(to.k / from.k, e); const w = same ? e : (1 / from.k - 1 / view.k) / (1 / from.k - 1 / to.k);
      view.x = mix(from.x, to.x, w); view.y = mix(from.y, to.y, w); shade = mix(was, dark, e); if (moving) moving.place(t);
    };
    if (!moves || !ms) { flight = null; go(1); if (done) done(); paint(); return; }
    flight = { to: go, ms, done }; go(0); draw();
  }

  /* The names round the chosen one: each starts from where it is on the map, or where it stood a moment ago */
  function newCast(n, P, was) {
    const scene = $("scene"), near = [...scene.querySelectorAll(".near")], lines = [...scene.querySelectorAll("path")], title = scene.querySelector(".me"), sides = scene.querySelectorAll(".side"), mid = [map.w / 2, map.h / 2];
    const start = m => (was && was.get(m)) || null, at = new Map(), from = [n, ...P.map(p => p.o.to)].map(start);
    let out = false;
    return {
      hides: new Set([n, ...P.map(p => p.o.to)].map(m => m.spot).filter(Boolean)),
      now: () => at,
      leave() { out = true; },
      place(t) {
        const where = (m, from, x, y, e, or) => { const [a, b] = !out && from ? from : m.spot ? [px(m.spot), py(m.spot)] : or;      // not on the map: out of the chosen name
          return [mix(a, x, e), mix(b, y, e)]; };
        const q = out ? 1 - t : t, e0 = soft(q), [mx, my] = where(n, from[0], ...mid, e0, mid); at.set(n, [mx, my]);
        title.style.transform = `translate(-50%, -50%) translate(${mx - mid[0]}px, ${my - mid[1]}px) scale(${mix(0.45, 1, e0)})`; title.style.opacity = soft(q * 1.6 - 0.5);
        sides.forEach(s => { s.style.opacity = soft(q * 3 - 2); });
        P.forEach((p, i) => {
          const m = p.o.to, e = soft(q * 1.25 - 0.25 * (i % 10) / 10), [x, y] = where(m, from[i + 1], p.x, p.y, e, [mx, my]), s = p.s; at.set(m, [x, y]);
          near[i].style.transform = `translate(${x - p.x}px, ${y - p.y}px) translateY(-50%)`; near[i].style.setProperty("--e", soft(q * 2.6 - 1.6)); near[i].style.setProperty("--d", mix(m.spot ? Math.min(1.2, m.spot.r * dotSize() / 5.5) : 0.4, 1, e));
          lines[i].setAttribute("d", `M${mx + s * 80 * e} ${my} C${mix(mix(mx, x, 0.4), mid[0] + s * 175, e)} ${mix(mix(my, y, 0.1), mid[1], e)} ${mix(mix(mx, x, 0.7), x - s * 105, e)} ${mix(mix(my, y, 0.6), y, e)} ${x} ${y}`);
        });
      }
    };
  }

  /* ---------- drawing ---------- */
  const dotSize = () => Math.min(2.4, Math.sqrt(view.k));
  // Ties bend: inside a region from dot to dot, between two regions along the lanes in the gaps
  function trace({ a, b }) {
    const s = a.strands && a.strands.get(b), k = view.k, ox = map.w / 2 - view.x * k, oy = map.h / 2 - view.y * k; if (!s) { g.moveTo(px(a), py(a)); g.lineTo(px(b), py(b)); return; }
    const { n, base, off } = s, end = n * 2 - 2; let x = (base[2] + off[2]) * k + ox, y = (base[3] + off[3]) * k + oy; g.moveTo(base[0] * k + ox, base[1] * k + oy);
    for (let i = 4; i < end; i += 2) { const u = (base[i] + off[i]) * k + ox, v = (base[i + 1] + off[i + 1]) * k + oy; g.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); x = u; y = v; }
    g.quadraticCurveTo(x, y, base[end] * k + ox, base[end + 1] * k + oy);
  }
  function strokes(list, alpha, width, colour) {
    if (!list.length) return;
    g.globalAlpha = alpha; g.lineWidth = width; g.strokeStyle = colour; g.beginPath();
    for (const l of list) trace(l);
    g.stroke();
  }
  function paint() {
    const W = map.w, H = map.h, k = view.k, small = narrow.matches, chosen = over || (small && me && !end && me.spot) || null, light = 1 - shade * 0.84, big = dotSize(), wideOpen = shade * (small ? 9 : 14);
    map.style.filter = shade > 0.01 ? `blur(${(shade * 5).toFixed(2)}px)` : "";      // out of focus as it dims, at the pace of the zoom
    const near = chosen ? new Set(chosen.n.out.filter(inGame).map(o => o.to.spot).filter(Boolean)) : null, hidden = !small && cast ? cast.hides : null, hush = near ? 0.25 : 1;
    follow(); g.setTransform(map.dpr, 0, 0, map.dpr, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = "round";
    // a faint light under each region
    for (const r of regions) {
      let reach = 0, x = 0; for (const d of r.dots) { x += d.x; reach = Math.max(reach, Math.hypot(d.x - r.x, d.y - r.y)); }
      const ys = r.dots.map(d => d.y).sort((a, b) => a - b), edge = Math.floor(ys.length / 9); r.top = ys[edge]; r.low = ys[ys.length - 1 - edge]; r.cx = x / r.dots.length; r.reach = reach;
      const X = px(r), Y = py(r), R = (reach + 26) * k; if (X + R < 0 || Y + R < 0 || X - R > W || Y - R > H) continue;
      const glow = g.createRadialGradient(X, Y, 0, X, Y, R); glow.addColorStop(0, "rgba(226, 189, 116, 0.085)"); glow.addColorStop(0.6, "rgba(226, 189, 116, 0.04)"); glow.addColorStop(1, "rgba(226, 189, 116, 0)");
      g.globalAlpha = light * (near ? 0.5 : 1); g.fillStyle = glow; g.fillRect(X - R, Y - R, R * 2, R * 2);
    }
    const lit = threads.filter(l => on(l.a) && on(l.b) && (!game || !l.game || l.game === game)), inside = lit.filter(l => l.a.in === l.b.in), by = new Map();
    for (const l of inside) { const c = l.t === PEOPLE ? ink.gold : l.b.n.colour; if (!by.has(c)) by.set(c, []); by.get(c).push(l); }
    for (const [c, l] of by) strokes(l, (c === ink.gold ? 0.42 : 0.26) * light * hush, 1, c);
    // roads: bright where they leave, faint on the way
    for (const l of lit) if (l.a.in !== l.b.in) {
      const fade = g.createLinearGradient(px(l.a), py(l.a), px(l.b), py(l.b)), t = l.t === PEOPLE ? ink.gold : l.b.n.colour; fade.addColorStop(0, t); fade.addColorStop(0.18, t + "2c"); fade.addColorStop(0.82, t + "2c"); fade.addColorStop(1, t);
      g.globalAlpha = (l.t === PEOPLE ? 0.42 : l.t === MEET ? 0.09 : 0.2) * light * hush; g.lineWidth = 1; g.strokeStyle = fade; g.beginPath(); trace(l); g.stroke();
    }
    // from one dot's colour to the other's, meeting in the middle
    if (near) for (const l of lit) if (l.a === chosen || l.b === chosen) {
      const ramp = g.createLinearGradient(px(l.a), py(l.a), px(l.b), py(l.b)); ramp.addColorStop(0.15, l.a.n.colour); ramp.addColorStop(0.85, l.b.n.colour);
      strokes([l], 0.95, 1.6, ramp);
    }
    if (path) for (let i = 1; i < path.length; i++) if (path[i - 1].spot && path[i].spot) strokes([{ a: path[i - 1].spot, b: path[i].spot }], 0.3 * shade, 2, ink.gold);
    const inView = wideOpen > 0.1 ? spots.filter(s => { const x = px(s), y = py(s); return x > 0 && y > 0 && x < W && y < H; }).length : 0, thin = Math.min(1, Math.sqrt(70 / (inView || 1)));      // where many discs lie on one another, each is fainter
    for (const s of spots) {
      if (hidden && hidden.has(s)) continue;
      const x = px(s), y = py(s); if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue;
      const a = (!on(s) ? 0.1 : near && s !== chosen && !near.has(s) ? 0.25 : 1) * (path && path.includes(s.n) ? mix(1, 0.6, shade) : light), r = s.r * big + (s === chosen ? 2 : 0); g.fillStyle = s.n.colour;
      // Out of focus, a dot opens into a disc of light, as in a photo
      if (wideOpen > 0.1) { const R = r + wideOpen * (0.5 + (s.rank * 7 % 10) / 10), f = a / light * thin; g.globalAlpha = f * 0.1 * shade; g.beginPath(); g.arc(x, y, R, 0, 6.3); g.fill(); g.globalAlpha = f * 0.15 * shade; g.lineWidth = 2; g.strokeStyle = s.n.colour; g.stroke(); }
      if (s.rank < 90 || s === chosen) { g.globalAlpha = a * 0.14; g.beginPath(); g.arc(x, y, r * 2.1, 0, 6.3); g.fill(); }
      g.globalAlpha = a; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill();
    }
    const say = Math.max(0, 1 - shade * 1.8); if (say <= 0) { g.globalAlpha = 1; return; }
    // Names, the loudest first, never on top of one another
    const taken = [], put = (text, x, y, font, colour, alpha, px, back) => {
      g.font = font; const w = g.measureText(text).width; if (x + w > W - 8) x = back === undefined ? W - 8 - w : back - w;      // no room: on the other side of its dot
      const box = [x - 5, y - px * 0.7, x + w + 5, y + px * 0.7]; if (box[2] < 0 || box[1] < 0 || box[3] > H || taken.some(t => t[0] < box[2] && t[2] > box[0] && t[1] < box[3] && t[3] > box[1])) return false;
      taken.push(box); g.globalAlpha = alpha * say; g.lineJoin = "round"; g.lineWidth = 5; g.strokeStyle = ink.bg; g.strokeText(text, x, y); g.fillStyle = colour; g.fillText(text, x, y); return true;
    };
    g.textBaseline = "middle";
    const name = (s, px0, alpha, text = s.n.short) => put(text, px(s) + s.r * big + 6, py(s), `500 ${px0}px Spectral, Georgia, serif`, ink.text, alpha, px0, px(s) - s.r * big - 6);
    if (small && me) taken.push([0, 0, W, 110]);      // the title is there
    if (chosen) { name(chosen, 20, 1); [...near].sort((a, b) => a.rank - b.rank).slice(0, 40).forEach(s => name(s, 15, 1)); }
    const wide = k / view.least;
    if (wide < 3.2) for (const r of regions) if (r.text) { const px0 = Math.round(Math.max(15, Math.min(23, r.reach * k * 0.17))); g.font = `italic 400 ${px0}px Spectral, Georgia, serif`; const wd = g.measureText(r.text).width, X = (r.cx - view.x) * k + W / 2, say = y => put(r.text, X > 0 ? Math.max(8, X - wd / 2) : X - wd, y, g.font, ink.gold, near ? 0.35 : 1, px0); say(Math.max((r.top - view.y) * k + H / 2 - px0 * 1.1, r.cx && py(r) > 0 ? px0 : -99)) || W >= 700 && say((r.low - view.y) * k + H / 2 + px0 * 1.1); }      // over its dots, or under them if another region's name is there and the screen has room
    if (!chosen) { const said = new Set(); let room = Math.round((W < 700 ? 16 : 42) * wide * wide); for (const s of loud) { if (room <= 0) break; const x = px(s), y = py(s); if (x < 0 || y < 0 || x > W || y > H || !on(s)) continue; const again = said.has(s.n.short); if (again && wide < 2) continue; said.add(s.n.short); name(s, s.rank < 40 ? 17 : 14, s.rank < 40 ? 1 : 0.85, again ? s.n.name : undefined); room--; } }
    g.globalAlpha = 1;
  }

  /* ---------- hands on the map ---------- */
  const zoomed = (x, y, f) => { const k = Math.max(view.least * 0.8, Math.min(view.least * 14, view.k * f)); return { k, x: view.x + (x - map.w / 2) * (1 / view.k - 1 / k), y: view.y + (y - map.h / 2) * (1 / view.k - 1 / k) }; };
  const zoomAt = (x, y, f) => { mine(); Object.assign(view, zoomed(x, y, f)); draw(); };
  const hit = (x, y, reach) => { let best = null, d = reach; for (const s of spots) if (on(s)) { const e = Math.hypot(px(s) - x, py(s) - y) - s.r; if (e < d) { d = e; best = s; } } return best; };
  const world = (x, y) => [(x - map.w / 2) / view.k + view.x, (y - map.h / 2) / view.k + view.y];
  {
    const m = map, down = new Map(); let moved = 0, gap = 0, held = null;
    const drop = () => { if (held) { held.hold = null; held = null; warm = 0; } };
    m.addEventListener("pointerdown", e => { m.setPointerCapture(e.pointerId); down.set(e.pointerId, [e.offsetX, e.offsetY]); moved = down.size > 1 ? 99 : 0; gap = 0; held = !me && e.pointerType === "mouse" ? hit(e.offsetX, e.offsetY, 9) : null; });
    m.addEventListener("pointermove", e => {
      const was = down.get(e.pointerId);
      if (!was) { if (e.pointerType === "mouse" && !me) { const s = hit(e.offsetX, e.offsetY, 9); if (s !== over) { over = s; m.classList.toggle("over", !!s); draw(); } } return; }
      const dx = e.offsetX - was[0], dy = e.offsetY - was[1]; moved += Math.abs(dx) + Math.abs(dy); down.set(e.pointerId, [e.offsetX, e.offsetY]); if (me) return;
      if (down.size === 2) { const [p, q] = [...down.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (gap) zoomAt((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, d / gap); gap = d; }
      if (moved <= 5) return;
      m.classList.add("drag"); mine();
      if (held) { held.hold = world(e.offsetX, e.offsetY); warm = 0.3; heat = Math.max(heat, 0.2); }      // pull a dot and what is tied to it follows
      else { over = null; view.x -= dx / view.k / down.size; view.y -= dy / view.k / down.size; }
      draw();
    });
    const up = e => {
      const mine = down.delete(e.pointerId); drop();
      if (mine && e.type === "pointerup" && moved <= 5) { const s = hit(e.offsetX, e.offsetY, e.pointerType === "mouse" ? 9 : 22); if (s && (!me || narrow.matches)) go(s.n.slug); else if (me && !narrow.matches) go(""); }
      if (!down.size) m.classList.remove("drag"); gap = 0;
    };
    m.addEventListener("pointerup", up); m.addEventListener("pointercancel", up);
    m.addEventListener("pointerleave", () => { if (over && !down.size) { over = null; draw(); } });
    m.addEventListener("wheel", e => { if (me) return; e.preventDefault(); zoomAt(e.offsetX, e.offsetY, Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0016))); }, { passive: false });
    m.addEventListener("keydown", e => { if (me) return; const by = { ArrowLeft: [-60, 0], ArrowRight: [60, 0], ArrowUp: [0, -60], ArrowDown: [0, 60] }[e.key]; if (by) { view.x += by[0] / view.k; view.y += by[1] / view.k; draw(); } else if (e.key === "+" || e.key === "=") zoomAt(m.w / 2, m.h / 2, 1.4); else if (e.key === "-") zoomAt(m.w / 2, m.h / 2, 1 / 1.4); else return; e.preventDefault(); });
  }
  // What the colours mean, from the data itself; the gold line is for kin, friends and foes
  $("key").innerHTML = [["Character", "Characters"], ["God", "Gods"], ["Group", "Groups"], ["Unique", "Unique Items"], ["Place", "Places And Keys"]].map(([k, text]) => `<li><i class="dot" style="--c:${D.cats.find(c => c[0] === k)[1]}"></i>${text}</li>`).join("") + '<li><i class="tie"></i>Kin, Friends And Foes</li>';
  $("stage").addEventListener("click", e => { const b = e.target.closest("[data-zoom]"); if (!b) return; mine(); fly(+b.dataset.zoom ? zoomed(map.w / 2, map.h / 2, +b.dataset.zoom) : whole(), 0, 320); });
  $("told").addEventListener("click", e => { const b = e.target.closest("[data-region]"); if (b) { mine(); const r = regions[b.dataset.region]; fly(around(r.dots.map(d => d.home), 70), 0, 800); } });

  function showMap() {
    const pills = l => `<div class="names">${l.map(n => `<button type="button" data-go="${n.slug}">${esc(n.short)}</button>`).join("")}</div>`, once = l => { const had = new Set(); return l.filter(n => !had.has(n.short) && had.add(n.short)); };
    $("told").innerHTML = `<h1 class="big">Who's Who In Wraeclast</h1><p class="about">Pick a name to see who and what it's connected to, or enter two names to see how they link up.</p><h2 class="label">Start Here</h2>${pills(once(loud.filter(on).map(s => s.n)).slice(0, 14))}<h2 class="label">Classes</h2>${pills(N.filter(n => n.kind === "Class" && !D.links.some(l => l[2] === ASC && N[l[1]] === n) && ties(n).length))}${[1, 2].filter(g => !game || g === game).map(g => `<h2 class="label">Acts In ${GAMES[g]}</h2>${pills(N.filter(n => n.kind === "Act" && n.game === g).sort((a, b) => (+a.short.slice(4) || 99) - (+b.short.slice(4) || 99)))}`).join("")}<h2 class="label">Regions</h2><div class="names">${D.map.labels.map(i => `<button type="button" data-region="${i}">${esc(regions[i].text)}</button>`).join("")}</div><p class="about">The regions are our own grouping: names tied to each other the most.</p>`;
    $("told").scrollTop = 0; document.title = "Name Graph: Name of Exile";
  }

  /* ---------- where we are: the address says it, so Back works and links can be shared ---------- */
  let shown = false;
  function show(still) {
    const stage = $("stage"), before = stage.classList.contains("whole") && shown; if (before && me) home = { x: view.x, y: view.y, k: view.k };
    stage.classList.toggle("whole", !me); stage.classList.toggle("close", !!(me && !end && me.spot)); map.classList.remove("over"); over = null; path = null;
    map.tabIndex = me ? -1 : 0; if (me) map.setAttribute("aria-hidden", "true"); else map.removeAttribute("aria-hidden");
    $("from").value = me ? me.short : ""; $("to").value = end ? end.short : "";
    const ms = still || !shown ? 0 : 950, first = !shown; shown = true;
    if (!me) {
      showMap(); if (map.w !== stage.clientWidth || map.h !== stage.clientHeight) { size(); home = null; }
      const v = whole(); view.least = v.k; if (cast) cast.leave();
      if (!cast) clear();
      if (first) { Object.assign(view, v); if (moves) bloom(); draw(); }
      else fly(home || v, 0, ms, clear);
      return;
    }
    if (end) { path = showWay(me, end); seePath(ms); return; }
    sized(stage); showName(me); sized(stage);
    const s = me.spot, mates = s ? [s, ...me.out.map(o => o.to.spot).filter(t => t && t.in === s.in)] : [], far = s ? Math.max(20, ...mates.map(t => Math.hypot(t.x - s.x, t.y - s.y))) : 0;
    if (!s) { const l = me.out.map(o => o.to.spot).filter(Boolean).map(t => t.home); fly(l.length ? around(l, 160, view.least * 2.5) : whole(), narrow.matches ? 0.7 : 1, ms); }
    else if (narrow.matches) { const k = Math.min(view.least * 9, Math.min(map.w - 60, map.h - 130) / (far * 2 + 24)); fly({ x: s.x, y: s.y - 44 / k, k }, 0, ms); }
    else fly({ x: s.x, y: s.y, k: Math.max(view.least * 2.4, Math.min(view.least * 6, Math.min(map.w, map.h) * 0.46 / far)) }, 1, ms);
  }
  const seePath = ms => { sized($("stage")); const l = path.filter(n => n.spot).map(n => n.spot.home); fly(l.length ? around(l, 160, view.least * 4) : whole(), 1, ms); };
  const sized = stage => { if (map.w !== stage.clientWidth || map.h !== stage.clientHeight) { size(); home = null; } };
  let tried = false;
  // The generator links by kind, name and game: unique:mageblood:1
  const keyed = place => { const [cat, name, g] = place.split(":"), l = N.filter(n => n.key === cat + ":" + name); return l.find(n => n.game === +g) || l.find(n => !n.game) || l[0]; };
  function open(place) {
    if (/^[a-z]+:/.test(place)) {
      const n = keyed(place); if (!n && !tried) { tried = true; others().then(() => open(place)); return; }
      place = n ? n.slug : ""; history.replaceState(null, "", place ? "#" + place : location.pathname);
    }
    const [from, to, nth] = place.split("/"), a = slugs.get(from), b = slugs.get(to); turn = Math.max(0, (parseInt(nth, 10) || 1) - 1);
    if (place && (!a || place.includes("/") && !b) && !tried) { tried = true; others().then(() => open(location.hash.slice(1))); }      // one of the many others
    me = a || null; end = a && b && b !== a ? b : null;
    if (me && !end) { trail = trail.filter(t => t !== me); trail.push(me); trail = trail.slice(-6); }
    show();
  }
  const go = place => { if (location.hash.slice(1) === place) open(place); else location.hash = place; };
  addEventListener("hashchange", () => open(location.hash.slice(1)));

  /* ---------- search ---------- */
  // Nothing by that name: what is a letter or two off. "unfolding dawn" finds Enfolding Dawn. Every word typed has to be close to a word of the name
  function offBy(a, b, most) {      // letters to change, add or leave out, no more than most
    if (Math.abs(a.length - b.length) > most) return 9;
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; }
    return row[b.length] <= most ? row[b.length] : 9;
  }
  function nearMiss(name, q) {      // how far off, or 9 and more
    const words = name.toLowerCase().split(/[^a-z]+/).filter(Boolean); let n = 0;
    for (const x of q.split(/[^a-z]+/).filter(Boolean)) {
      const most = x.length > 6 ? 2 : x.length > 3 ? 1 : 0; let off = 9;
      for (const y of words) if (y.startsWith(x)) { off = 0; break; } else if (most && Math.abs(x.length - y.length) <= most) off = Math.min(off, offBy(x, y, most));
      n += off; if (n > 8) return 9;
    }
    return n;
  }
  function find(q) {
    q = q.toLowerCase().trim(); if (!q) return [];
    const tier = /^(?:lesser|greater|perfect|rusted|polished|gilded|winged|runeforged|runemastered|shaped|contract:|blueprint:) (.{3,})$/.exec(q); if (tier && !N.some(n => n.name.toLowerCase().includes(q))) q = tier[1];      // "Lesser Storm Rune": listed once, as Storm Rune
    if (/ (support|map)$/.test(q) && !N.some(n => n.name.toLowerCase().includes(q))) q = q.replace(/ \w+$/, "");      // "Dunes Map", as the game writes it
    const hits = N.map(n => { const t = (n.name + (n.also ? " / " + n.also : "") + (n.old ? " / " + n.old : "")).toLowerCase(), i = t.indexOf(q), said = n.shorts && n.shorts.toLowerCase().split(", ").includes(q); return [n, said ? 38 + Math.min(15, n.out.length / 2) : i < 0 ? 0 : (n.short.toLowerCase() === q ? 40 : i === 0 ? 16 : /\W/.test(t[i - 1]) ? 9 : 2) + Math.min(15, n.out.length / 2) + (n.alive ? 2 : 0)]; })
      .filter(x => x[1]).sort((x, y) => y[1] - x[1]).slice(0, 7).map(x => x[0]);
    return hits.length || q.length < 4 ? hits : N.map(n => [nearMiss(n.name, q), n]).filter(x => x[0] < 5).sort((a, b) => a[0] - b[0] || b[1].out.length - a[1].out.length).slice(0, 7).map(x => x[1]);
  }
  for (const [id, pick] of [["from", n => go(n.slug)], ["to", n => go(me ? me.slug + "/" + n.slug : n.slug)]]) {
    const box = $(id), list = $(id + "List"); let hits = [], at = 0, typed = false;
    const draw = () => {
      list.innerHTML = hits.map((n, i) => `<div role="option" id="${id}${i}" aria-selected="${i === at}" data-i="${i}"><i class="dot" style="--c:${n.colour}"></i>${esc(n.name)}<small>${esc(n.kind)}</small></div>`).join("");
      box.setAttribute("aria-expanded", !!hits.length); if (hits.length) box.setAttribute("aria-activedescendant", id + at); else box.removeAttribute("aria-activedescendant");
    };
    const close = () => { typed = false; hits = []; draw(); };
    const take = n => { close(); if (n) pick(n); };
    box.addEventListener("focus", () => { box.select(); others().then(() => { if (box.value && document.activeElement === box && typed) { hits = find(box.value); at = 0; draw(); } }); });
    box.addEventListener("input", () => { typed = true; hits = find(box.value); at = 0; draw(); });
    box.addEventListener("blur", () => { close(); box.value = id === "from" ? (me ? me.short : "") : end ? end.short : ""; });
    box.addEventListener("keydown", e => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { if (hits.length) { e.preventDefault(); at = (at + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length; draw(); } }
      else if (e.key === "Enter") { e.preventDefault(); take(hits[at]); }
      else if (e.key === "Escape") close();
    });
    list.addEventListener("pointerdown", e => { e.preventDefault(); });      // the box keeps the cursor until the choice is made
    list.addEventListener("click", e => { const d = e.target.closest("[data-i]"); if (d) take(hits[d.dataset.i]); });
  }
  $("ask").addEventListener("submit", e => e.preventDefault());

  /* ---------- buttons ---------- */
  let toastTimer;
  const toast = text => { const t = $("toast"); t.textContent = text; t.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 1400); };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-go], [data-share], [data-game]"); if (!b) return;
    if (b.dataset.go !== undefined) go(b.dataset.go);
    else if (b.dataset.game) { game = +b.dataset.game; for (const x of $("games").children) x.setAttribute("aria-pressed", x === b); show(); }
    else {
      const url = location.origin + location.pathname + "#" + (end ? wayTo(me, end, turn) : me.slug);
      if (navigator.share && matchMedia("(hover: none)").matches) navigator.share({ title: document.title, url }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast("Link copied"), () => toast("Could not copy"));
      else toast("Could not copy");
    }
  });
  // Somebody at random, or how two of them are connected: a path with a stop or more on the way, but not a long one, told by the game all along
  const anyone = few => { const l = N.filter(n => n.alive && n.kind !== "Monster" && n !== me && ties(n).length > few); return l[Math.floor(Math.random() * l.length)]; };
  function anyWay() {
    for (let i = 0; i < 8; i++) { const a = anyone(4), b = anyone(4), steps = a !== b && way(a, b); if (steps && steps.length > 1 && steps.length < 7 && !outside(steps) && !steps.some(o => o.type === OURS)) return wayTo(a, b); }
    return null;
  }
  $("luck").addEventListener("click", () => go(Math.random() < 0.5 && anyWay() || anyone(3).slug));
  // Pointing at a name lights its line and its row
  const light = e => {
    const b = e.target.closest ? e.target.closest(".near") : null, stage = $("stage");
    stage.querySelectorAll("path.on").forEach(p => p.classList.remove("on")); $("told").querySelectorAll("li.on").forEach(l => l.classList.remove("on"));
    if (!b) return;
    stage.querySelector(`path[data-p="${b.dataset.p}"]`)?.classList.add("on");
    const rows = [...$("told").querySelectorAll("li")].filter(l => l.dataset.to === b.dataset.go), t = $("told"); rows.forEach(l => l.classList.add("on"));
    if (rows[0]) { const r = rows[0].getBoundingClientRect(), v = t.getBoundingClientRect(); if (r.top < v.top || r.bottom > v.bottom) t.scrollTop += r.top - v.top - 60; }
  };
  $("stage").addEventListener("pointerover", light); $("stage").addEventListener("focusin", light);

  size(); fitMap(); open(location.hash.slice(1));
  new ResizeObserver(() => { if (map.w !== $("stage").clientWidth || map.h !== $("stage").clientHeight) { if (end) { seePath(0); return; } size(); home = null; if (me) show(true); else { fitMap(); draw(); } } }).observe($("stage"));
  if (document.fonts) document.fonts.ready.then(draw);
  window.NOE_GRAPH_PAGE = { names: N, way, ways, open, freeze: t => { if (flight) { flight.to(t); flight = null; paint(); } } };      // for trying it out
})();
