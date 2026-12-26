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
  // Every kind of name has a page too, to start from: #all-mechanics. It's no name itself, so nothing leads through it and the generator doesn't know it
  const PLURAL = { Unique: "Unique Items", Key: "Keys", Class: "Classes", Currency: "Currency", Viscera: "Viscera", "Rune & Tattoo": "Runes And Tattoos", "Letter & Journal": "Letters And Journals", "Ailment & Curse": "Ailments And Curses", "Item Prefix": "Item Prefixes", "Item Suffix": "Item Suffixes", "Event Ascendancy": "Event Ascendancies" };
  const kinds = new Map(D.cats.map(([kind, colour]) => { const name = PLURAL[kind] || kind + "s"; return [kind, { name, short: name, title: "", kind, colour, all: true, game: 0, out: [], slug: "all-" + name.toLowerCase().replace(/ /g, "-") }]; }));
  for (const k of kinds.values()) slugs.set(k.slug, k);
  let lead = null;      // what the panel leads you through beside the map, when no name is open: a region, a story or a search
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
  // Ties a name is not part of: the ones they tell of, and the ones whose line names them
  const aside = (n, title, list) => (list.length ? `<h2 class="label">${title}</h2><ul>${list.map(o => `<li><button type="button" data-go="${o.from.slug}"><b>${esc(o.from.short)}</b> <span>${esc(joined(o.does, o.to))}</span></button>${quote(o, n)}</li>`).join("")}</ul>` : "");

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
  // How many names fit beside the one in the middle, and where each goes
  const roomFor = () => Math.max(3, Math.min(10, Math.floor((map.h - 130) / 56)));
  function side(l, s) {
    const W = map.w, H = map.h, gap = Math.min(76, (H - 150) / Math.max(1, l.length));
    return l.map((o, i) => { const y = H / 2 + (i - (l.length - 1) / 2) * gap, v = (y - H / 2) / (H * 0.62 || 1); return { o, s, y, x: W / 2 + s * (Math.sqrt(Math.max(0, 1 - v * v)) * W * 0.25 + 24) }; });
  }
  function picture(n, P, over, heads, below) {      // over: what stands above the name, heads: above either side, below: under each name around it
    const W = map.w, was = cast && cast.now();
    $("scene").innerHTML =
      `<svg aria-hidden="true">${P.map((p, i) => `<path data-p="${i}" class="${p.o.type === OURS ? "ours" : ""}" style="--c:${p.o.to.colour}" />`).join("")}</svg>` + heads +
      P.map((p, i) => `<button type="button" class="near ${p.s < 0 ? "left" : ""} ${p.o.type === OURS ? "ours" : ""}" data-go="${p.o.to.slug}" data-p="${i}" style="--c:${p.o.to.colour};top:${p.y}px;${p.s < 0 ? `right:${W - p.x + 17}px;max-width:${p.x - 37}px` : `left:${p.x + 17}px;max-width:${W - p.x - 37}px`}"><b>${esc(label(p.o) + from(p.o, n))}</b><small>${esc(below(p.o))}</small></button>`).join("") +
      `<div class="me" style="--c:${n.colour}">${over}<h1>${esc(n.short)}</h1>${n.title ? `<p>${esc(n.title)}</p>` : ""}</div>` +
      (trail.length > 1 ? `<nav class="trail" aria-label="Names you came by">${trail.map(t => (t === n ? `<span aria-current="page">${esc(t.short)}</span>` : `<button type="button" data-go="${t.slug}">${esc(t.short)}</button>`)).join("<span aria-hidden=\"true\">›</span>")}</nav>` : "");
    cast = newCast(n, P, was);
  }
  function showName(n) {
    const all = ties(n), once = [...new Map(all.slice().reverse().map(o => [o.to, o])).values()].reverse();      // the picture has each name once, by its best tie
    const fit = roomFor(), left = once.filter(o => !o.to.alive), right = once.filter(o => o.to.alive), more = l => (l.length > fit ? `, ${fit} of ${l.length}` : ""), kin = kinds.get(n.kind);
    picture(n, [...side(pickFew(left, fit), -1), ...side(pickFew(right, fit), 1)], `<button type="button" class="label" data-go="${kin.slug}" title="All ${esc(kin.name)}">${esc(n.kind)}</button>`,
      (left.length ? `<span class="label side" style="left:26px">${n.kind === "Act" ? "Places and quests" : "Items and places"}${more(left)}</span>` : "") + (right.length ? `<span class="label side" style="right:26px">People and classes${more(right)}</span>` : ""), o => caption(o, n));
    $("told").innerHTML = tools(n) + (n.shorts ? `<p class="about">Players Say ${esc(n.shorts)}</p>` : "") + `<dl id="facts" class="facts" hidden></dl>` + (n.says || []).map(([act, text]) => `<p class="about">${act}</p>${text ? `<blockquote>${esc(text)}</blockquote>` : ""}`).join("") + (all.length || n.words || isMastery(n) ? "" : `<p class="about" id="alone">${n.out.length ? "Nothing in this game. Try Both." : "Not connected to anything yet."}</p>`) + (isLetter(n) ? `<div id="talk"></div>` : "") +
      words(n) + GROUPS.map(([t, title]) => { const l = all.filter(o => o.type === t && !(n.words && (t === CLOSE || t === AGAINST))); return l.length ? `<h2 class="label">${title.call ? title(n) : title}</h2>${t === OURS ? '<p class="about">Grouped by this site, not by a line from the game.</p>' : ""}<ul>${l.map(o => `<li data-to="${o.to.slug}"><button type="button" data-go="${o.to.slug}"><b>${esc(label(o) + from(o, n))}</b> ${/^(Act|Quest|League)$/.test(n.kind) && o.type !== AFTER && o.type !== ABOUT ? "" : `<span>${esc(caption(o, n))}</span>`}</button>${isLetter(n) ? "" : quote(o, n)}</li>`).join("")}</ul>` : ""; }).join("") +
      groupsOf(n) + aside(n, "Tells Of", n.tells.filter(inGame)) + aside(n, "Mentioned In", n.heard.filter(inGame)) + `<div id="back"></div>` + (isLetter(n) ? "" : `<div id="talk"></div>`) + (n.pick ? `<details class="used" id="used"><summary>${FOLD}Words It Uses</summary></details>` : "");
    $("told").scrollTop = 0; facts(n); talk(n); if ($("used")) $("used").addEventListener("toggle", () => used(n), { once: true });
    document.title = n.short + ": Name Graph";
  }
  // A kind of name: those with the most connections to start from, then all of them by the alphabet
  function showKind(k) {
    const count = n => new Set(n.out.filter(inGame).map(o => o.to)).size, num = x => x.toLocaleString("en-GB"), said = l => { const had = new Set(); return l.filter(n => !had.has(n.short) && had.add(n.short)); };
    const l = N.filter(n => n.kind === k.kind && (!game || !n.game || n.game === game)), top = said(l.map(n => [n, count(n)]).filter(x => x[1]).sort((a, b) => b[1] - a[1] || (a[0].name < b[0].name ? -1 : 1)).map(x => x[0])), fit = roomFor(), first = top.slice(0, fit * 2).map(to => ({ to, type: IN, game: 0, line: null }));
    picture(k, [...side(first.filter((o, i) => i % 2 === 0), -1), ...side(first.filter((o, i) => i % 2), 1)], `<span class="label">${num(l.length)} Name${l.length === 1 ? "" : "s"}</span>`, "", o => { const c = count(o.to); return num(c) + " connection" + (c === 1 ? "" : "s"); });
    const every = l.length > 24, names = () => l.slice().sort((a, b) => a.name.localeCompare(b.name, "en")).map(n => link(n, label({ to: n }) === n.short ? n.name : label({ to: n }))).join("&#8288;, "), all = `<button type="button" class="all" data-all>All ${num(l.length)}</button>`, less = `<button type="button" class="all" data-few>Show Fewer</button>`;
    $("told").innerHTML = `${row()}${l.length ? "" : '<p class="about">Nothing in this game. Try Both.</p>'}` +
      (top.length ? `<h2 class="label">Most Connected</h2><div class="names">${top.slice(0, 24).map(n => `<button type="button" data-go="${n.slug}">${esc(label({ to: n }))}</button>`).join("")}</div>` : "") +
      (l.length ? `<h2 class="label">From A To Z</h2><p class="about words" id="every">${every ? all : names()}</p>` : "") +
      `<h2 class="label">Other Groups</h2>${kindPills(k)}`;
    if (every) $("every").onclick = e => { const b = e.target.closest("[data-all], [data-few]"), at = $("every"); if (!b) return; at.innerHTML = b.dataset.all !== undefined ? less + "<br>" + names() + "<br>" + less : all; at.tabIndex = -1; at.focus({ preventScroll: true }); if (b.dataset.few !== undefined) at.scrollIntoView({ block: "nearest" }); };
    $("told").scrollTop = 0; document.title = k.name + ": Name Graph";
    if (!hasRest) others().then(() => { if (hasRest && me === k && !end) { showKind(k); if (!flight) cast.place(1); } });      // the names with nothing joined to them count as well
  }
  const kindPills = not => `<div class="names">${[...kinds.values()].filter(k => k !== not).sort((a, b) => (a.name < b.name ? -1 : 1)).map(k => `<button type="button" data-go="${k.slug}">${esc(k.name)}</button>`).join("")}</div>`;
  // What the people in the towns say of a name. There is a lot of it, so it comes when the first name is opened
  const files = {}, file = name => files[name] ||= new Promise((done, fail) => { const s = document.createElement("script"); s.src = name; s.onload = done; s.onerror = () => { files[name] = null; fail(); }; document.head.append(s); });
  // Every other name in our data, with nothing joined to it and no dot on the map. Many, so they come after the page is up
  let all = null, hasRest = false;
  const others = () => all ||= file("rest.js").then(() => {
    const R = window.NOE_REST; for (const [cat, game, names] of R.groups) for (const name of names.split("|")) N.push(make(name, [...R.cats[cat], cat], game));
    called(R.called); bringsUp(R.words); for (const [i, l] of R.places) N[i].says = l; for (const [i, p] of R.picks) if (p !== undefined) N[i].pick = p;
    Object.assign(D.ids, R.ids); for (let i = D.nodes.length; i < N.length; i++) address(N[i], i);
    hasRest = true;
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
    if (me !== n || !$("back") || $("back").firstChild) return;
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
      $("talk").innerHTML = (f.length ? `<h2 class="label">${isLetter(n) ? "What It Says" : isMastery(n) ? "What You Can Choose" : "Flavour Text"}</h2>` + f.map(([text]) => `<blockquote>${esc(text)}</blockquote>`).join("") : "") + (!l.length ? "" : `<h2 class="label">What They Say</h2><ul>` + l.map(([who, by, text]) => `<li><blockquote>${esc(text)}<cite>${link(N[who], by, n)}</cite></blockquote></li>`).join("") + "</ul>");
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
  const FOLD = icon('<path d="M5 12h14"/><path class="plus" d="M12 5v14"/>');      // + when closed, - when open
  const WIND = '<path d="M3 8.5h10.5a2.7 2.7 0 1 0-2.7-2.7M3 12.5h15.3a2.7 2.7 0 1 1-2.7 2.7M3 16.5h6.5a2.3 2.3 0 1 1-2.3 2.3"/>', MOVING = icon(WIND), STILL = icon(WIND + '<path d="M4 3.5 20.5 21"/>');
  const BACK_ICON = icon('<path d="m5 17 4-9 6 4 4.5-7M15 12l1.5 7"/><circle cx="5" cy="17" r="1.6"/><circle cx="9" cy="8" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="19.5" cy="5" r="1.6"/><circle cx="16.5" cy="19" r="1.6"/>');
  // Beside everything but the whole map: the way back to it, what only some pages can do, and the link
  const row = (more = "") => `<div class="does lead"><button type="button" class="out" title="Whole Map (Esc)" data-go="">${BACK_ICON}Whole Map</button>${more}<button type="button" class="only" data-share aria-label="Copy Link" title="Copy Link">${LINK}</button></div>`;
  const tools = n => `${row(!n.pick ? "" : `<a href="../#?with=${n.pick}${n.game === 2 ? "&game=2" : ""}">${SPARKLE}Make A Name</a>`)}<p class="about">${["In both games", "Path of Exile", "Path of Exile 2"][n.game]}</p>`;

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
  const wayTo = (a, b, i) => a.slug + "/" + b.slug + (i ? "/" + (i + 1) : "");      // the second path: kaom/izaro/2. A line on the map leads to kaom/akoya/tie
  function showWay(a, b) {
    const all = ways(a, b), tie = a.out.filter(o => o.to === b && inGame(o)).sort((p, q) => COST[p.type] - COST[q.type])[0]; if (tie && !all.some(s => s.length === 1)) all.push([tie]);      // tied to each other, though a way round tells more
    const at = turn < 0 ? Math.max(0, all.findIndex(s => s.length === 1)) : turn < all.length ? turn : 0, steps = all[at], n = steps && steps.length, again = document.activeElement?.hasAttribute("data-next"); turn = at;
    cast = null;
    $("scene").innerHTML = steps
      ? `<div class="thread"><button type="button" data-go="${a.slug}">${esc(a.short)}</button>${steps.map((o, i) => `<div class="step ${o.type === OURS ? "ours" : ""}" style="animation-delay:${i * 180 + 80}ms"><p>${esc(o.does)}</p>${quote(o)}</div><button type="button" data-go="${o.to.slug}" style="animation-delay:${i * 180 + 160}ms">${esc(label(o))}</button>`).join("")}</div>`
      : `<div class="thread"><div class="none"><h1>No connection found</h1><p>${game ? "Not in this game alone. Try Both." : "No line found in the game that connects them yet."}</p></div></div>`;
    $("told").innerHTML = `${row(all.length > 1 ? `<button type="button" data-next data-go="${wayTo(a, b, (at + 1) % all.length)}">${OTHER}Another Path</button>` : "")}<p class="about">${steps ? `${n} step${n === 1 ? "" : "s"} from ${esc(a.short)} to ${esc(b.short)}${all.length > 1 ? `. Path ${at + 1} of ${all.length}` : ""}` : ""}</p><h2 class="label">Try Another</h2><ul>${TRY.filter(([x, y]) => slugs.has(x) && slugs.has(y)).map(([x, y]) => `<li><button type="button" data-go="${x}/${y}"><b>${esc(slugs.get(x).short)}</b> <span>to</span> <b>${esc(slugs.get(y).short)}</b></button></li>`).join("")}</ul>`;
    document.title = `${a.short} to ${b.short}: Name Graph`; $("scene").querySelector(".thread").scrollTop = 0; if (again) $("told").querySelector("[data-next]")?.focus();
    return steps ? [a, ...steps.map(o => o.to)] : [a, b];
  }
  const TRY = [["kitava", "headhunter"], ["zana", "faustus"], ["lilly-roth", "daresso"], ["kaom", "izaro"], ["shakari", "innocence"], ["sirus", "piety"], ["merveil", "atziri"]];

  /* ---------- the map: always there, behind everything ---------- */
  const { step, radius } = window.NOE_SETTLE, narrow = matchMedia("(max-width: 1000px)");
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
  for (const l of threads) {
    if (l.a.rank > l.b.rank) [l.a, l.b] = [l.b, l.a];      // from the one with more ties, so all that hangs on it bends the same way
    const { a, b, t } = l; if (a.in !== b.in || ![PEOPLE, FLAVOUR, DROP, KEY, FORM, MEET].includes(t)) continue;
    const had = a.in.ties.find(x => x[0] === a && x[1] === b), w = t === PEOPLE ? 3 : t === FORM ? 6 : t === MEET ? 0.3 : 1; if (had) had[2] += w; else { a.in.ties.push([a, b, w]); a.ties++; b.ties++; }
  }
  /* Inside a region the lines lie as they do around a magnet. A dot with many ties sends them out in a few streams, and each peels off to its own dot in one curve.
     The ties of small groups bow around the middle of their region. The faint light behind a region is how far its field goes: strong in the middle, weak at the edge. bend: how far a line turns away from the straight way, at either end; one sign at both makes one curve.
     Where just two lines meet at a dot, they bend more or less than that, just enough to run through the dot without a corner. Not if both come out of streams: those just end there */
  const MANY = 5, MOST = 1.05, EDGE = 26, TURN = Math.PI * 2, wrap = e => e - TURN * Math.round(e / TURN), arcs = [], joints = [], fans = [];
  for (const { a, b } of threads) { (a.meets ||= new Set()).add(b); (b.meets ||= new Set()).add(a); if (a.in === b.in && a !== b && !(a.arcs ||= new Map()).has(b)) { const arc = { a, b, fan: null, rest: [0, 0], goal: [0, 0], bend: [0, 0] }; arcs.push(arc); a.arcs.set(b, arc); (b.arcs ||= new Map()).set(a, arc); } }
  for (const s of spots) if (s.arcs) {
    const own = [...s.arcs.values()].filter(arc => arc.a === s);      // a tie belongs to the bigger of its two dots
    if (own.length >= MANY) { const fan = { s, own: own.map(arc => ({ arc, way: 0, to: -1 })), streams: null }; fans.push(fan); for (const arc of own) arc.fan = fan; }
  }
  for (const s of spots) if (s.meets && s.meets.size === 2 && s.arcs && [...s.meets].some(o => !s.arcs.get(o)?.fan)) joints.push({ s, off: 0, ends: [...s.meets].map(o => { const arc = s.arcs.get(o); return { o, arc, end: arc && arc.b === s ? 1 : 0, side: !arc ? 0 : arc.a === s ? 1 : -1, lane: s.lanes.get(o) }; }) });
  const runs = new Set(joints.map(j => j.s)), bearing = (s, { o, lane }) => { const [x, y] = !lane ? [o.x, o.y] : lane.a === s ? lane.now : lane.now.slice(-2); return Math.atan2(y - s.y, x - s.x); };
  const field = ({ a, b }) => { const r = a.in, d = Math.hypot((a.x + b.x) / 2 - r.x, (a.y + b.y) / 2 - r.y) / (r.reach + EDGE); return 1 - 0.6 * Math.min(1, d * d); };
  // The streams of a dot: the directions its ties go in, gathered into three, or four if there are very many. They follow the dots bit by bit
  function gather(fan) {
    const { s, own } = fan, first = !fan.streams; for (const o of own) o.way = Math.atan2(o.arc.b.y - s.y, o.arc.b.x - s.x);
    if (first) {
      const n = own.length < 30 ? 3 : 4, spread = off => Array.from({ length: n }, (_, k) => off + TURN * k / n), miss = l => own.reduce((sum, o) => sum + Math.min(...l.map(p => wrap(o.way - p) ** 2)), 0);
      fan.streams = Array.from({ length: 12 }, (_, k) => spread(TURN * k / n / 12)).sort((a, b) => miss(a) - miss(b))[0];
    }
    for (let round = first ? 10 : 1; round--;) {
      const x = fan.streams.map(() => 0), y = fan.streams.map(() => 0);
      for (const o of own) { let best = -1, least = Infinity; fan.streams.forEach((p, k) => { const d = Math.abs(wrap(o.way - p)) - (k === o.to ? 0.2 : 0); if (d < least) { least = d; best = k; } }); o.to = best; x[best] += Math.cos(o.way); y[best] += Math.sin(o.way); }
      fan.streams = fan.streams.map((p, k) => (x[k] || y[k] ? Math.atan2(y[k], x[k]) : p));
    }
    for (const { arc, way, to } of own) {      // a line that runs on through its dot follows the stream less: there the line has to run on
      const e = Math.max(-MOST, Math.min(MOST, wrap(fan.streams[to] - way) * 1.25 * field(arc))), free = runs.has(arc.b); arc.rest[0] = free ? e * 0.7 : e; arc.rest[1] = e * (free ? 0.7 : 0.8);
    }
  }
  // What is left of a corner when both lines have bent as far as they may. The way round it has now counts for a little, so that it doesn't jump to and fro
  const room = ({ arc, end }, up) => (!up || !arc ? 0 : MOST - up * arc.rest[end]);
  const corner = ({ off, ends: [p, q] }, now) => Math.max(0, Math.abs(now) - room(p, -p.side * Math.sign(now)) - room(q, q.side * Math.sign(now))) + Math.abs(now) * 0.2 - (now * off > 0 ? 0.3 : 0);
  const turnBy = ({ arc, end }, d) => { if (arc) arc.goal[0] = arc.goal[1] = Math.max(-MOST, Math.min(MOST, arc.goal[end] + d)); };
  /* A dot in the middle of things, where a line to another such dot would turn back sharply: no other line there carries it on. That line runs on past the dot and comes round, which makes an S of it.
     The line to the biggest neighbour sets the direction and the others give way */
  const SHARP = 0.8, ROUND = 2, middles = [];
  for (const s of spots) if (s.arcs && s.meets.size > 1 && !fans.some(f => f.s === s) && [...s.meets].some(o => !s.arcs.get(o)?.fan)) {
    const ends = [...s.meets].sort((a, b) => a.rank - b.rank).map(o => { const arc = s.arcs.get(o); return { o, arc, end: arc && arc.b === s ? 1 : 0, side: !arc ? 0 : arc.a === s ? 1 : -1, lane: s.lanes.get(o), gives: !!arc && o.meets.size > 1, on: null, off: 0 }; });
    if (ends.some(e => e.gives)) middles.push({ s, ends: [...ends.slice(1), ends[0]] });
  }
  const leaves = (s, e) => bearing(s, e) + (e.arc ? e.side * e.arc.goal[e.end] : 0);
  function overshoot({ s, ends }) {
    for (const e of ends) if (e.gives) {
      let best = null, least = Infinity, off = 0; const out = leaves(s, e) + Math.PI;
      for (const p of ends) if (p !== e) { let d = wrap(out - leaves(s, p)); if (p === e.on && Math.abs(d) > 2.6 && d * e.off < 0) d -= Math.sign(d) * TURN; const far = Math.abs(d) - (p === e.on ? 0.25 : 0); if (far < least) { least = far; best = p; off = d; } }
      e.on = best; e.off = off; const how = Math.min(1, Math.max(0, (Math.abs(off) - SHARP) / 0.6)); if (!how) continue;
      const goal = e.arc.goal; goal[e.end] = Math.max(-ROUND, Math.min(ROUND, goal[e.end] - e.side * off * how * how * (3 - 2 * how) * 0.85));
    }
  }
  let bent = false, calm = false;      // calm: no dot has moved since the lines were last worked out
  function follow() {      // the lines go along with their dots. Gives whether some arc still has a way to go
    for (const { a, b, way, pull, now } of lanes) { const ax = a.x - a.home[0], ay = a.y - a.home[1], bx = b.x - b.home[0], by = b.y - b.home[1]; for (let k = 0; k < way.length; k += 2) { now[k] = way[k] + ax * pull[k] + bx * pull[k + 1]; now[k + 1] = way[k + 1] + ay * pull[k] + by * pull[k + 1]; } }
    for (const r of regions) { r.reach = 0; for (const d of r.dots) r.reach = Math.max(r.reach, Math.hypot(d.x - r.x, d.y - r.y)); }
    for (const fan of fans) gather(fan);
    for (const arc of arcs) if (!arc.fan) { const { a, b, rest } = arc, x = b.x - a.x, y = b.y - a.y, u = (a.x + b.x) / 2 - a.in.x, v = (a.y + b.y) / 2 - a.in.y; rest[0] = rest[1] = 0.75 * field(arc) * (x * v - y * u) / ((Math.hypot(x, y) || 1) * (Math.hypot(u, v) + 12)); }
    for (const { rest, goal } of arcs) { goal[0] = rest[0]; goal[1] = rest[1]; }
    for (const j of joints) {
      const { s, ends: [p, q] } = j;
      const rest = e => (e.arc ? e.side * e.arc.rest[e.end] : 0), off = wrap(bearing(s, p) + Math.PI - bearing(s, q) + rest(p) - rest(q)), back = off - Math.sign(off) * TURN;      // the corner they would make here, by the nearer way round or the other
      j.off = [off, back].sort((a, b) => corner(j, a) - corner(j, b))[0];
    }
    for (let n = 12; n--;) for (const { off, ends: [p, q] } of joints) {
      const turned = e => (e.arc ? e.side * (e.arc.goal[e.end] - e.arc.rest[e.end]) : 0), each = (off + turned(p) - turned(q)) / (p.arc && q.arc ? 2 : 1);
      turnBy(p, -p.side * each); turnBy(q, q.side * each);
    }
    for (const m of middles) overshoot(m);
    const ease = moves && bent ? 0.16 : 1; let more = false; bent = true;
    for (const { goal, bend } of arcs) for (let k = 0; k < 2; k++) { const d = goal[k] - bend[k]; if (Math.abs(d) < 0.004) bend[k] = goal[k]; else { bend[k] += d * ease; more ||= ease < 1; } }
    return more;
  }
  const ink = (() => { const c = getComputedStyle(document.documentElement), v = k => c.getPropertyValue(k).trim(); return { text: v("--text"), gold: v("--gold"), bg: v("--panel-deep") }; })();
  const map = $("map"), far = $("far"), sharp = map.getContext("2d"), behind = far.getContext("2d"), view = { x: 0, y: 0, k: 1, least: 1 };
  let over = null, wire = null, area = null, path = null, shade = 0, home = null, cast = null, flight = null, heat = 0, warm = 0, frame = 0, last = 0;
  let g = sharp, zone = null, soften = 0, dim = 0;      // where the pen is; the region that is open, and how far the rest has gone out of focus; and how far all has, for a region out of view
  let held = null, haze = 0;      // the region whose button is pointed at, or was until now; and how far all the others have gone out of focus
  const on = s => !game || !s.n.game || s.n.game === game, px = s => (s.x - view.x) * view.k + map.w / 2, py = s => (s.y - view.y) * view.k + map.h / 2;
  const peopled = r => r.dots.some(on);      // some regions are all in one game: with the other chosen, nothing is left of them
  const inSight = s => on(s) && px(s) > 0 && py(s) > 0 && px(s) < map.w && py(s) < map.h;
  const mix = (a, b, e) => a + (b - a) * e, soft = t => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2);

  const grain = dpr => { if (far.dpr !== dpr) { far.dpr = dpr; far.width = map.w * dpr; far.height = map.h * dpr; } };      // how fine the sheet behind is
  function size() {
    const dpr = Math.min(lite ? 1.5 : 2, devicePixelRatio || 1); map.dpr = dpr; map.w = $("stage").clientWidth; map.h = $("stage").clientHeight; map.width = map.w * dpr; map.height = map.h * dpr; far.dpr = 0; grain(dpr); view.least = whole().k;
  }
  function around(points, margin, most) {
    const X = points.map(p => p[0]), Y = points.map(p => p[1]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y);
    return { x: (a + b) / 2, y: (c + d) / 2, k: Math.min(most || Infinity, map.w / (b - a + margin), map.h / (d - c + margin)) };
  }
  const whole = () => around(spots.map(s => s.home), 84);
  function fitMap() { const v = whole(); Object.assign(view, v); view.least = v.k; }

  /* Light: for older phones and tablets, where painting is what takes the time. The lines are on the sheet behind, at a lower resolution; out of focus is that sheet, smaller still and stretched, without a filter;
     and while the map is dragged or pinched, the finished picture slides along and is only painted anew at rest. Nothing moves unless asked to. For a touch screen on little memory or few cores, and for one that turns out to be slow */
  const touch = matchMedia("(pointer: coarse)").matches, kept0 = k => { try { return localStorage.getItem(k); } catch { return null; } };
  let lite = kept0("noe-graph-light") === "on" || touch && !!navigator.deviceMemory && (navigator.deviceMemory <= 4 || navigator.hardwareConcurrency <= 4);
  // The system's wish for less motion holds until you choose for yourself here
  const asked0 = kept0("noe-graph-motion"); let moves = asked0 ? asked0 === "on" : !lite && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sayMotion = () => { $("motion").innerHTML = moves ? MOVING + "Motion On" : STILL + "Motion Off"; $("motion").setAttribute("aria-pressed", moves); };
  const bloom = () => { for (const s of spots) { s.x = mix(s.in.x, s.x, 0.45); s.y = mix(s.in.y, s.y, 0.45); } heat = 0.6; draw(); };      // the regions open like flowers
  $("motion").addEventListener("click", () => { moves = !moves; try { localStorage.setItem("noe-graph-motion", moves ? "on" : "off"); } catch {} sayMotion(); if (moves) bloom(); }); sayMotion();

  // How long the frames take on a touch screen while something moves: when most of a dozen take over 45 ms, it's the light map from here on. Not while the page is still loading, nor in a tab that is behind another and gets a frame a second
  const gaps = [], began = performance.now(); let ran = 0;
  function timed(now) {
    if (lite || !touch || !ran || now - began < 1200) return; if (now - ran > 500) { gaps.length = 0; return; }
    gaps.push(now - ran); if (gaps.length > 11) { if (gaps.sort((a, b) => a - b)[6] > 45) lighten(); gaps.length = 0; }
  }
  function lighten() {
    lite = true; try { localStorage.setItem("noe-graph-light", "on"); } catch {}
    if (kept0("noe-graph-motion") !== "on") { moves = false; sayMotion(); heat = 0; for (const s of spots) [s.x, s.y] = s.home; calm = false; }
    size();
  }
  // The painted picture goes along with a drag or a pinch, until that has gone far or comes to rest
  let seen = { ...view }, pause = 0;
  function slide() {
    if (!lite || flight || heat > 0.006) { draw(); return; }
    const x = (seen.x - view.x) * view.k, y = (seen.y - view.y) * view.k, by = view.k / seen.k; clearTimeout(pause);
    if (Math.abs(x) > map.w * 0.35 || Math.abs(y) > map.h * 0.35 || by > 1.8 || by < 0.6) { draw(); return; }
    map.style.transform = far.style.transform = `translate(${x}px, ${y}px) scale(${by})`; pause = setTimeout(draw, 140);
  }
  /* One clock for all that moves: the dots settling, the camera, the names swinging out */
  const draw = () => { if (!frame) frame = requestAnimationFrame(tick); };
  // The region's name a way in from the edge, and a dashed line that runs from it towards the region and out of view
  function pointTo(r) {
    const b = $("beyond"), [name, line] = b.children; name.textContent = r.text; const W = map.w, H = map.h, w = name.offsetWidth, h = name.offsetHeight, away = s => Math.hypot(px(s) - W / 2, py(s) - H / 2), to = r.dots.filter(on).reduce((a, b) => (away(b) < away(a) ? b : a)), X = px(to), Y = py(to), keep = [$("key"), $("motion").parentNode].filter(o => o.offsetWidth).map(o => [o.offsetLeft - 12, o.offsetTop - 12, o.offsetLeft + o.offsetWidth + 12]);
    const over0 = (s, u) => s / (Math.abs(u) || 1e-6), dirOf = (x, y) => { const d = Math.hypot(X - x, Y - y) || 1; return [(X - x) / d, (Y - y) / d]; }, gapOf = (ux, uy) => Math.min(over0(w / 2, ux), over0(h / 2, uy)) + 12;
    let [ux, uy] = dirOf(W / 2, H / 2); const far = Math.min(over0(W / 2, ux), over0(H / 2, uy)) - gapOf(ux, uy) - 100, x = Math.max(w / 2 + 40, Math.min(W - w / 2 - 40, W / 2 + ux * far)); let y = H / 2 + uy * far, gap = 0, long = 0;
    for (let tries = 0; tries < 40; tries++, y -= 10) {      // higher, until the name is well clear of the legend and the buttons; the line runs on behind them
      [ux, uy] = dirOf(x, y); gap = gapOf(ux, uy); long = Math.min(over0(ux < 0 ? x : W - x, ux), over0(uy < 0 ? y : H - y, uy)) - gap;
      if (!keep.some(k => x - w / 2 < k[2] && x + w / 2 > k[0] && y + h / 2 > k[1] - 48)) break;
    }
    name.style.transform = `translate(${Math.round(x - w / 2)}px, ${Math.round(y - h / 2)}px)`; line.style.width = long.toFixed(1) + "px"; line.style.transform = `translate(${(x + ux * gap).toFixed(1)}px, ${(y + uy * gap - 1).toFixed(1)}px) rotate(${Math.atan2(uy, ux).toFixed(3)}rad)`;
  }
  function tick(now) {
    frame = 0; const dt = Math.min(50, now - last || 16); last = now; timed(now);
    if (heat > 0.006 || warm) { calm = false; for (let n = Math.max(1, Math.round(dt / 16.7)); n--;) { for (const r of regions) step(r, heat); heat += (warm - heat) * 0.028; } }
    if (flight) { flight.start ??= now; flight.to(Math.min(1, (now - flight.start) / flight.ms)); if (now - flight.start >= flight.ms) { const f = flight; flight = null; if (f.done) f.done(); } }
    // what lies outside an open region goes out of focus, as long as some of the region is in view
    const open = !me && lead && lead.region || null, aim = open && open.dots.some(inSight) ? 1 : 0; if (aim) zone = open;
    if (soften !== aim) { soften = moves ? (aim ? Math.min(1, soften + dt / 600) : Math.max(0, soften - dt / 400)) : aim; draw(); }
    // The region whose button is pointed at is out of view: all that is in view goes out of focus, and its name stands at the edge on the side where it lies
    const beyond = !me && !over && area && area.text && peopled(area) && !area.dots.some(inSight) ? area : null; if (beyond) pointTo(beyond); $("beyond").classList.toggle("runs", !!beyond && moves);
    if (dim !== +!!beyond) { dim = moves ? (beyond ? Math.min(1, dim + dt / 260) : Math.max(0, dim - dt / 260)) : +!!beyond; $("beyond").style.opacity = dim; draw(); }
    paint(); const lit = held && held.now ? 1 : 0; if (haze !== lit) { haze = moves ? (lit ? Math.min(1, haze + dt / 220) : Math.max(0, haze - dt / 160)) : lit; draw(); }
    if (heat > 0.006 || warm || flight) draw(); ran = frame ? now : 0;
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
    if (!moves || !ms) { flight = null; go(1); if (done) done(); paint(); draw(); return; }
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
  // Ties bend: inside a region as one arc, between two regions along the lanes in the gaps
  function curve(a, b) {
    const ax = px(a), ay = py(a), bx = px(b), by = py(b);
    const arc = a.arcs && a.arcs.get(b), e = !arc ? 0.38 : arc.a === a ? arc.bend[0] : -arc.bend[1], f = !arc ? 0.38 : arc.a === a ? arc.bend[1] : -arc.bend[0], x = bx - ax, y = by - ay, most = Math.max(0.45, 40 * view.k / (Math.hypot(x, y) || 1));      // most: one that comes round stays close to its dot
    const p = Math.min(most, 1 / (3 * Math.cos(e / 2) ** 2)), q = Math.min(most, 1 / (3 * Math.cos(f / 2) ** 2)), c = Math.cos(e) * p, z = Math.sin(e) * p, u = Math.cos(f) * q, v = Math.sin(f) * q;      // with e and f alike, as near to part of a circle as one curve gets
    return [ax, ay, ax + x * c - y * z, ay + x * z + y * c, bx - x * u - y * v, by + x * v - y * u, bx, by];
  }
  const spotOn = ([ax, ay, cx, cy, dx, dy, bx, by], t) => { const s = 1 - t, p = s * s * s, q = 3 * s * s * t, r = 3 * s * t * t, u = t * t * t; return [p * ax + q * cx + r * dx + u * bx, p * ay + q * cy + r * dy + u * by]; };
  /* Inside a region a long tie goes along shorter ones, where that's no great detour (edge-path bundling), so there are a few roads and not a web of arcs.
     It doesn't lie on them: LOOSE is how far it leans to the way it would go by itself, up to STRAY, which sets the strands of a road apart. Less than on the lanes between regions, whose tracks lie up to 3.4 from the middle */
  const DETOUR = 1.7, LOOSE = 0.12, STRAY = 2.4, shared = new Map();
  for (const r of regions) {
    const all = arcs.filter(arc => arc.a.in === r).map(arc => ({ arc, long: Math.hypot(arc.a.x - arc.b.x, arc.a.y - arc.b.y), road: false, gone: false })).sort((p, q) => q.long - p.long), from = new Map(r.dots.map(d => [d, []]));
    for (const e of all) { from.get(e.arc.a).push([e.arc.b, e]); from.get(e.arc.b).push([e.arc.a, e]); }
    for (const e of all) if (!e.road) {
      const { a, b } = e.arc, far = new Map([[a, 0]]), by = new Map(), done = new Set();
      for (;;) {
        let at = null, least = Infinity; for (const [d, w] of far) if (w < least && !done.has(d)) { least = w; at = d; } if (!at || at === b) break; done.add(at);
        for (const [d, f] of from.get(at)) if (f !== e && !f.gone) { const w = least + f.long * f.long; if (w < (far.get(d) ?? Infinity)) { far.set(d, w); by.set(d, [at, f]); } }
      }
      if (!by.has(b)) continue;
      const way = []; for (let d = b; d !== a; d = by.get(d)[0]) way.unshift([by.get(d)[0], d, by.get(d)[1]]);
      if (way.reduce((s, w) => s + w[2].long, 0) > e.long * DETOUR) continue;
      for (const w of way) w[2].road = true; e.gone = true; shared.set(e.arc, way);
    }
  }
  function strand(arc, way) {      // the points a shared line is drawn along, from arc.a to arc.b
    const own = curve(arc.a, arc.b), out = [], stray = STRAY * view.k; let long = 0, gone = 0; for (const w of way) long += w[2].long;
    for (const [a, b, { long: l }] of way) { const c = curve(a, b); for (const t of [0.2, 0.4, 0.6, 0.8]) { const p = spotOn(c, t), q = spotOn(own, (gone + t * l) / long), x = (q[0] - p[0]) * LOOSE, y = (q[1] - p[1]) * LOOSE, f = Math.min(1, stray / (Math.hypot(x, y) || 1)); out.push([p[0] + x * f, p[1] + y * f]); } gone += l; }
    return out;
  }
  function trace({ a, b }) {
    const lane = a.lanes.get(b); g.moveTo(px(a), py(a));
    if (!lane) {
      const arc = a.arcs && a.arcs.get(b), way = arc && shared.get(arc); if (!way) { const c = curve(a, b); g.bezierCurveTo(c[2], c[3], c[4], c[5], c[6], c[7]); return; }
      const l = strand(arc, way); if (arc.a !== a) l.reverse(); l.push([px(b), py(b)]);
      for (let i = 0; i < l.length - 1; i++) { const [x, y] = l[i], [u, v] = l[i + 1], end = i === l.length - 2; g.quadraticCurveTo(x, y, end ? u : (x + u) / 2, end ? v : (y + v) / 2); } return;
    }
    const way = lane.now, n = way.length, k = view.k, ox = map.w / 2 - view.x * k, oy = map.h / 2 - view.y * k, at = i => (lane.a === a ? i : n - 2 - i); let x = way[at(0)] * k + ox, y = way[at(0) + 1] * k + oy;
    for (let i = 2; i < n; i += 2) { const u = way[at(i)] * k + ox, v = way[at(i) + 1] * k + oy; g.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); x = u; y = v; }
    g.quadraticCurveTo(x, y, px(b), py(b));
  }
  // From one dot's colour to the other's, meeting in the middle
  const ramp = ({ a, b }) => { const c = g.createLinearGradient(px(a), py(a), px(b), py(b)); c.addColorStop(0.15, a.n.colour); c.addColorStop(0.85, b.n.colour); return c; };
  function strokes(list, alpha, width, colour) {
    if (!list.length) return;
    g.globalAlpha = alpha; g.lineWidth = width; g.strokeStyle = colour; g.beginPath();
    for (const l of list) trace(l);
    g.stroke();
  }
  // The blur of the light map: the small sheet shrunk to half and stretched back, twice
  const tiny = document.createElement("canvas");
  function smear() {
    const w = far.width, h = far.height, t = tiny.getContext("2d"); tiny.width = Math.ceil(w / 2); tiny.height = Math.ceil(h / 2);
    for (let n = 2; n--;) { t.clearRect(0, 0, tiny.width, tiny.height); t.drawImage(far, 0, 0, tiny.width, tiny.height); behind.setTransform(1, 0, 0, 1, 0, 0); behind.globalAlpha = 1; behind.clearRect(0, 0, w, h); behind.drawImage(tiny, 0, 0, w, h); }
  }
  function paint() {
    const W = map.w, H = map.h, k = view.k, small = narrow.matches, chosen = over || (small && me && !end && me.spot) || null, light = 1 - shade * 0.84, big = dotSize(), wideOpen = shade * (small ? 9 : 14);
    const focus = zone ? soft(soften) : 0, blur = n => (n > 0.05 && !lite ? `blur(${n.toFixed(2)}px)` : ""), all = shade * 5 + dim * 4, rest = shade * 5 + Math.max(focus * 3.5, dim * 4, soft(haze) * 2.5); map.style.filter = blur(all); far.style.filter = blur(rest); map.style.opacity = 1 - dim * 0.4; far.style.opacity = 1 - Math.max(focus, dim) * 0.4;      // out of focus as it dims, at the pace of the zoom
    const veiled = lite && all > 1, flat = lite && rest <= 1; if (lite) grain(flat ? Math.min(1, map.dpr) : 0.3); else grain(map.dpr);      // light: all of it out of focus; none of it, with the lines on the sheet behind
    if (lite) { clearTimeout(pause); map.style.transform = far.style.transform = ""; seen = { ...view }; }
    const whose = !chosen && area && area.dots.some(inSight) ? area : null;      // the region whose button is pointed at, if it's in view
    const step = !chosen && !area && !wire && lead && lead.lit || null, near = chosen ? new Set(chosen.n.out.filter(inGame).map(o => o.to.spot).filter(Boolean)) : whose ? new Set(whose.dots) : step ? new Set(step.flat()) : null, hidden = !small && cast ? cast.hides : null, hush = whose ? 0.4 : near ? 0.25 : 1;
    held = whose ? { now: true, dots: near } : haze > 0 && !near && !focus && held ? { now: false, dots: held.dots } : null;
    if (!calm) { calm = !follow(); if (!calm) draw(); } for (const p of [behind, sharp]) { const d = p.canvas.dpr; p.setTransform(d, 0, 0, d, 0, 0); p.clearRect(0, 0, W, H); p.lineCap = "round"; }
    // two sheets: the one behind has all that is outside the open region, or the one whose button is pointed at, but for what is lit
    const away = s => veiled || (held ? !held.dots.has(s) : focus > 0 && s.in !== zone && s !== chosen && !(near && near.has(s))), pen = back => { g = back ? behind : sharp; };
    // a faint light under each region
    for (const r of regions) {
      let x = 0; for (const d of r.dots) x += d.x;
      const ys = r.dots.map(d => d.y).sort((a, b) => a - b), edge = Math.floor(ys.length / 9); r.top = ys[edge]; r.low = ys[ys.length - 1 - edge]; r.cx = x / r.dots.length;
      const X = px(r), Y = py(r), R = (r.reach + EDGE) * k; if (X + R < 0 || Y + R < 0 || X - R > W || Y - R > H) continue;
      pen(flat || veiled || r !== whose && (held || focus > 0 && r !== zone)); const glow = g.createRadialGradient(X, Y, 0, X, Y, R); glow.addColorStop(0, "rgba(226, 189, 116, 0.085)"); glow.addColorStop(0.6, "rgba(226, 189, 116, 0.04)"); glow.addColorStop(1, "rgba(226, 189, 116, 0)");
      g.globalAlpha = light * (near && r !== whose ? 0.5 : 1); g.fillStyle = glow; if (r === whose) g.fillRect(X - R, Y - R, R * 2, R * 2); g.fillRect(X - R, Y - R, R * 2, R * 2);
    }
    const lit = threads.filter(l => on(l.a) && on(l.b) && (!game || !l.game || l.game === game)), inside = lit.filter(l => l.a.in === l.b.in);
    // every line goes from the colour of the one to that of the other; kin, friends and foes a little brighter. Those of one colour are drawn in one go
    const seenAt = ({ a, b }) => { const ax = px(a), ay = py(a), bx = px(b), by = py(b), m = 50 + Math.hypot(ax - bx, ay - by) * 0.7; return Math.max(ax, bx) > -m && Math.min(ax, bx) < W + m && Math.max(ay, by) > -m && Math.min(ay, by) < H + m; };
    const sheets = [new Map(), new Map()]; for (const l of inside) if (seenAt(l)) { const c = l.a.n.colour + l.b.n.colour + (l.t === PEOPLE ? "!" : ""), by = sheets[flat || away(l.a) || away(l.b) ? 1 : 0]; if (!by.has(c)) by.set(c, []); by.get(c).push(l); }
    for (const i of [0, 1]) for (const [c, l] of (pen(i), sheets[i])) { const alpha = (c.endsWith("!") ? 0.42 : 0.26) * light * hush, { a, b } = l[0]; if (a.n.colour === b.n.colour) strokes(l, alpha, 1, a.n.colour); else for (const x of l) strokes([x], alpha, 1, ramp(x)); }
    // roads: bright where they leave, faint on the way
    for (const l of lit) if (l.a.in !== l.b.in) {
      pen(flat || away(l.a) || away(l.b)); const fade = g.createLinearGradient(px(l.a), py(l.a), px(l.b), py(l.b)), s = l.a.n.colour, t = l.b.n.colour; fade.addColorStop(0, s); fade.addColorStop(0.18, s + "2c"); fade.addColorStop(0.82, t + "2c"); fade.addColorStop(1, t);
      g.globalAlpha = (l.t === PEOPLE ? 0.42 : l.t === MEET ? 0.09 : 0.2) * light * hush; g.lineWidth = 1; g.strokeStyle = fade; g.beginPath(); trace(l); g.stroke();
    }
    pen(false);
    if (near && !step) for (const l of lit) if (whose ? near.has(l.a) && near.has(l.b) : l.a === chosen || l.b === chosen) {
      strokes([l], whose ? 0.65 : 0.95, whose ? 1.1 : 1.6, ramp(l));
    }
    // a story so far, the step it is at the brightest
    if (step) step.forEach(([a, b], i) => { const now = i === step.length - 1; strokes([{ a, b }], now ? 1 : 0.4, now ? 2.4 : 1.2, ramp({ a, b })); });
    // the line the mouse is on
    if (wire && !chosen) strokes([wire], 1, 2.4, ramp(wire));
    pen(veiled); if (path) for (let i = 1; i < path.length; i++) if (path[i - 1].spot && path[i].spot) strokes([{ a: path[i - 1].spot, b: path[i].spot }], 0.3 * shade, 2, ink.gold);
    const inView = wideOpen > 0.1 ? spots.filter(s => { const x = px(s), y = py(s); return x > 0 && y > 0 && x < W && y < H; }).length : 0, thin = Math.min(1, Math.sqrt(70 / (inView || 1)));      // where many discs lie on one another, each is fainter
    for (const s of spots) {
      if (hidden && hidden.has(s)) continue;
      const x = px(s), y = py(s); if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue; pen(away(s));
      const a = (!on(s) ? 0.1 : near && s !== chosen && !near.has(s) ? hush : 1) * (path && path.includes(s.n) ? mix(1, 0.6, shade) : light), r = s.r * big + (s === chosen || step && step[step.length - 1].includes(s) ? 2 : 0); g.fillStyle = s.n.colour;
      // Out of focus, a dot opens into a disc of light, as in a photo
      if (wideOpen > 0.1) { const R = r + wideOpen * (0.5 + (s.rank * 7 % 10) / 10), f = a / light * thin; g.globalAlpha = f * 0.1 * shade; g.beginPath(); g.arc(x, y, R, 0, 6.3); g.fill(); g.globalAlpha = f * 0.15 * shade; g.lineWidth = 2; g.strokeStyle = s.n.colour; g.stroke(); }
      if (s.rank < 90 || s === chosen) { g.globalAlpha = a * 0.14; g.beginPath(); g.arc(x, y, r * 2.1, 0, 6.3); g.fill(); }
      g.globalAlpha = a; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill();
    }
    pen(false);
    const say = Math.max(0, 1 - shade * 1.8); if (say <= 0) { if (lite && !flat) smear(); g.globalAlpha = 1; return; }
    // Names, the loudest first, never on top of one another
    const taken = [], put = (text, x, y, font, colour, alpha, px, back) => {
      g.font = font; const w = g.measureText(text).width; if (x + w > W - 8) x = back === undefined ? W - 8 - w : back - w;      // no room: on the other side of its dot
      const box = [x - 5, y - px * 0.7, x + w + 5, y + px * 0.7]; if (box[2] < 0 || box[1] < 0 || box[3] > H || taken.some(t => t[0] < box[2] && t[2] > box[0] && t[1] < box[3] && t[3] > box[1])) return false;
      taken.push(box); g.globalAlpha = alpha * say; g.lineJoin = "round"; g.lineWidth = 5; g.strokeStyle = ink.bg; g.strokeText(text, x, y); g.fillStyle = colour; g.fillText(text, x, y); return true;
    };
    sharp.textBaseline = behind.textBaseline = "middle";
    const name = (s, px0, alpha, text = s.n.short) => put(text, px(s) + s.r * big + 6, py(s), `500 ${px0}px Spectral, Georgia, serif`, ink.text, alpha, px0, px(s) - s.r * big - 6);
    const wide = k / view.least, title = r => { const px0 = Math.round(Math.max(15, Math.min(23, r.reach * k * 0.17))); g.font = `italic 400 ${px0}px Spectral, Georgia, serif`; const wd = g.measureText(r.text).width, X = (r.cx - view.x) * k + W / 2, say = y => put(r.text, X > 0 ? Math.max(8, X - wd / 2) : X - wd, y, g.font, ink.gold, (near && r !== whose ? 0.35 : 1) * (r === whose ? 1 : 1 - focus), px0); say(Math.max((r.top - view.y) * k + H / 2 - px0 * 1.1, r.cx && py(r) > 0 ? px0 : -99)) || W >= 700 && say((r.low - view.y) * k + H / 2 + px0 * 1.1); };      // over its dots, or under them if another region's name is there and the screen has room
    if (small && me) taken.push([0, 0, W, 110]);      // the title is there
    if (wire && !chosen) for (const s of [wire.a, wire.b]) name(s, 17, 1);
    if (near) { if (chosen) name(chosen, 20, 1); else if (whose && whose.text) title(whose); else if (step) step[step.length - 1].slice().sort((a, b) => px(a) - px(b)).forEach((s, i) => { g.font = "500 20px Spectral, Georgia, serif"; const wd = g.measureText(s.n.short).width; if (i || px(s) - s.r * big - 14 - wd < 0) name(s, 20, 1); else put(s.n.short, px(s) - s.r * big - 8 - wd, py(s), g.font, ink.text, 1, 20); });      // one to the left and one to the right, so neither hides the other
      [...near].filter(s => on(s) && !(step && step[step.length - 1].includes(s))).sort((a, b) => a.rank - b.rank).slice(0, 40).forEach(s => name(s, 15, 1)); }
    pen(!!whose); if (wide < 3.2 && focus < 0.95) for (const r of regions) if (r.text && r !== whose && peopled(r)) title(r);
    pen(false);
    if (!near) { const said = new Set(); let room = Math.round((W < 700 ? 16 : 42) * wide * wide); for (const s of loud) { if (room <= 0) break; const x = px(s), y = py(s); if (x < 0 || y < 0 || x > W || y > H || !on(s) || focus > 0.95 && away(s)) continue; const again = said.has(s.n.short); if (again && wide < 2) continue; said.add(s.n.short); name(s, s.rank < 40 ? 17 : 14, (s.rank < 40 ? 1 : 0.85) * (away(s) ? 1 - focus : 1), again ? s.n.name : undefined); room--; } }
    if (lite && !flat) smear(); g.globalAlpha = 1;
  }

  /* ---------- hands on the map ---------- */
  const zoomed = (x, y, f) => { const k = Math.max(view.least * 0.8, Math.min(view.least * 14, view.k * f)); return { k, x: view.x + (x - map.w / 2) * (1 / view.k - 1 / k), y: view.y + (y - map.h / 2) * (1 / view.k - 1 / k) }; };
  const zoomAt = (x, y, f) => { mine(); Object.assign(view, zoomed(x, y, f)); slide(); };
  const hit = (x, y, reach) => { let best = null, d = reach; for (const s of spots) if (on(s)) { const e = Math.hypot(px(s) - x, py(s) - y) - s.r; if (e < d) { d = e; best = s; } } return best; };
  // The line at a point: the one right under it, or else one a little to the side. Of several in one lane, the one that says most
  const wireAt = (x, y, reach) => {
    if (soften > 0 && soften < 1) return null; const inside = s => !soften || s.in === zone, cx = x * map.dpr, cy = y * map.dpr, l = []; g = sharp;
    for (const t of threads) {
      if (!on(t.a) || !on(t.b) || game && t.game && t.game !== game || !inside(t.a) || !inside(t.b)) continue;
      if (!t.a.lanes.get(t.b)) { const ax = px(t.a), ay = py(t.a), bx = px(t.b), by = py(t.b), m = Math.max(50, Math.hypot(ax - bx, ay - by) * 0.7); if (x < Math.min(ax, bx) - m || x > Math.max(ax, bx) + m || y < Math.min(ay, by) - m || y > Math.max(ay, by) + m) continue; }
      g.beginPath(); trace(t); g.lineWidth = reach * 2; if (!g.isPointInStroke(cx, cy)) continue;
      g.lineWidth = 4; l.push([g.isPointInStroke(cx, cy) ? 0 : 1, COST[t.t], t]);
    }
    return l.length ? l.sort((p, q) => p[0] - q[0] || p[1] - q[1])[0][2] : null;
  };
  const world = (x, y) => [(x - map.w / 2) / view.k + view.x, (y - map.h / 2) / view.k + view.y];
  {
    const X = e => e.clientX - $("stage").getBoundingClientRect().left - $("stage").clientLeft, Y = e => e.clientY - $("stage").getBoundingClientRect().top - $("stage").clientTop;      // on the stage: the picture itself may have slid
    const m = map, down = new Map(); let moved = 0, gap = 0, held = null;
    const drop = () => { if (held) { held.hold = null; held = null; warm = 0; } };
    m.addEventListener("pointerdown", e => { hush(); m.setPointerCapture(e.pointerId); down.set(e.pointerId, [X(e), Y(e)]); moved = down.size > 1 ? 99 : 0; gap = 0; held = !me && e.pointerType === "mouse" ? hit(X(e), Y(e), 9) : null; });
    m.addEventListener("pointermove", e => {
      const was = down.get(e.pointerId);
      if (!was) { if (e.pointerType === "mouse" && !me) { const s = hit(X(e), Y(e), 9), l = s ? null : wireAt(X(e), Y(e), 5); if (s !== over) { over = s; rest(s); draw(); } if (l !== wire) { wire = l; draw(); } m.classList.toggle("over", !!(s || l)); } return; }
      const dx = X(e) - was[0], dy = Y(e) - was[1]; moved += Math.abs(dx) + Math.abs(dy); down.set(e.pointerId, [X(e), Y(e)]); if (me) return;
      if (down.size === 2) { const [p, q] = [...down.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (gap) zoomAt((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, d / gap); gap = d; }
      if (moved <= 5) return;
      m.classList.add("drag"); mine();
      if (held) { held.hold = world(X(e), Y(e)); warm = 0.3; heat = Math.max(heat, 0.2); draw(); }      // pull a dot and what is tied to it follows
      else { over = wire = null; view.x -= dx / view.k / down.size; view.y -= dy / view.k / down.size; slide(); }
    });
    const up = e => {
      const mine = down.delete(e.pointerId); drop();
      if (mine && e.type === "pointerup" && moved <= 5) { const s = hit(X(e), Y(e), e.pointerType === "mouse" ? 9 : 22); if (s && (!me || narrow.matches)) go(s.n.slug); else if (me && !narrow.matches) go(""); else if (!s) { const l = wireAt(X(e), Y(e), e.pointerType === "mouse" ? 5 : 11); if (l) go(l.a.n.slug + "/" + l.b.n.slug + "/tie"); } }
      if (!down.size) m.classList.remove("drag"); gap = 0;
    };
    m.addEventListener("pointerup", up); m.addEventListener("pointercancel", up);
    m.addEventListener("pointerleave", () => { hush(); if ((over || wire) && !down.size) { over = wire = null; draw(); } });
    m.addEventListener("wheel", e => { if (me) return; e.preventDefault(); hush(); wire = null; zoomAt(X(e), Y(e), Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0016))); }, { passive: false });
    m.addEventListener("keydown", e => { if (me) return; const by = { ArrowLeft: [-60, 0], ArrowRight: [60, 0], ArrowUp: [0, -60], ArrowDown: [0, 60] }[e.key]; if (by) { view.x += by[0] / view.k; view.y += by[1] / view.k; draw(); } else if (e.key === "+" || e.key === "=") zoomAt(m.w / 2, m.h / 2, 1.4); else if (e.key === "-") zoomAt(m.w / 2, m.h / 2, 1 / 1.4); else return; e.preventDefault(); });
  }
  // What the colours mean, from the data itself
  $("key").innerHTML = [["Character", "Characters"], ["God", "Gods"], ["Group", "Groups"], ["Unique", "Unique Items"], ["Place", "Places"], ["Key", "Keys"]].map(([k, text]) => `<li><button type="button" data-go="${kinds.get(k).slug}"><i class="dot" style="--c:${kinds.get(k).colour}"></i>${text}</button></li>`).join("");
  $("stage").addEventListener("click", e => { const b = e.target.closest("[data-zoom]"); if (!b) return; mine(); fly(+b.dataset.zoom ? zoomed(map.w / 2, map.h / 2, +b.dataset.zoom) : whole(), 0, 320); });
  // Pointing at the button of a region, of a kind of name or of one name lights what it stands for, as pointing at a dot does for the dot
  const kindDots = new Map(), dotsOf = kind => { if (!kindDots.has(kind)) kindDots.set(kind, { dots: spots.filter(s => s.n.kind === kind) }); return kindDots.get(kind); };
  const point = e => {
    const b = !me && e.type !== "pointerout" && e.type !== "focusout" && (e.type === "focusin" ? e.target.matches(":focus-visible") : e.pointerType === "mouse") && e.target.closest("[data-go]"), n = b && (lands.get(b.dataset.go) || slugs.get(b.dataset.go)), s = n && n.spot && on(n.spot) ? n.spot : null, r = !n || n.out && !n.all ? null : n.all ? dotsOf(n.kind) : n;
    if (r !== area || s !== over) { hush(); area = r; over = s; wire = null; draw(); }
  };
  for (const what of ["pointerover", "pointerout", "focusin", "focusout"]) for (const id of ["told", "key"]) $(id).addEventListener(what, point);

  /* A dot the mouse rests on tells one thing of its name: what it did to somebody, with the line if it's short, else a text of its own */
  const SHORT = 190; let resting = 0;
  const oneThing = n => {
    const l = ties(n), told = l.filter(o => o.line && o.type <= VOICE && o.line[0].length <= SHORT), o = told.find(o => o.type === PEOPLE) || told[0];
    if (o) return `<b>${esc(joined(o.does, o.to))}</b><blockquote>${esc(o.line[0])}<cite>${esc(o.line[1])}</cite></blockquote>`;
    const own = isMastery(n) ? null : ((window.NOE_FLAVOUR || {})[N.indexOf(n)] || []).find(x => (!game || !x[1] || x[1] === game) && x[0].length <= SHORT);
    return own ? `<blockquote>${esc(own[0])}</blockquote>` : l[0] ? `<b>${esc(joined(l[0].does, l[0].to))}</b>` : "";
  };
  function hush() { clearTimeout(resting); $("tip").hidden = true; }
  function rest(s) {
    hush(); if (!s) return; file("talk.js").catch(() => {});
    resting = setTimeout(() => {
      if (over !== s || me) return; const tip = $("tip"), says = oneThing(s.n); if (!says) return;
      tip.innerHTML = `<span class="label" style="color:${s.n.colour}">${esc(s.n.kind)}</span>${says}`; tip.hidden = false;
      // under or over the dot, to the side where it hides the fewest of the names it lit
      const w = tip.offsetWidth, h = tip.offsetHeight, x = px(s), y = py(s), mates = s.n.out.map(o => o.to.spot).filter(Boolean), at = [[x - 10, y + 22], [x - w + 10, y + 22], [x - 10, y - h - 22], [x - w + 10, y - h - 22]].map(([a, b]) => [Math.max(8, Math.min(map.w - w - 8, a)), b, b < 8 || b + h > map.h - 8 ? 99 : 0]).map(([a, b, bad]) => [a, b, bad + mates.filter(m => px(m) + 60 > a && px(m) < a + w && py(m) > b && py(m) < b + h).length]).sort((p, q) => p[2] - q[2])[0];
      tip.style.transform = `translate(${Math.round(at[0])}px, ${Math.round(Math.max(8, Math.min(map.h - h - 8, at[1])))}px)`;
    }, 350);
  }

  /* ---------- beside the map: a region, a story, a search ---------- */
  const pill = (to, text) => `<button type="button" data-go="${to}">${esc(text)}</button>`, pillRow = l => `<div class="names">${l.join("")}</div>`;
  // A list with the rest behind a button
  const foldList = (id, l, few) => `<ul id="${id}">${l.slice(0, few).join("")}</ul>${l.length > few ? `<p class="about words"><button type="button" class="all" data-more="${id}">All ${l.length.toLocaleString("en-GB")}</button></p>` : ""}`, rests = new Map();
  $("told").addEventListener("click", e => { const b = e.target.closest("[data-more]"); if (!b) return; const ul = $(b.dataset.more), was = ul.children.length; ul.insertAdjacentHTML("beforeend", rests.get(b.dataset.more).slice(was).join("")); b.parentNode.remove(); const next = ul.children[was]; next.tabIndex = -1; next.focus({ preventScroll: true }); });

  const lands = new Map(D.map.labels.map(i => { const r = regions[i]; r.slug = "region-" + r.text.toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-"); return [r.slug, r]; }));
  function regionPage(r) {
    const here = new Set(r.dots.map(d => d.n)), l = r.dots.filter(on).map(d => d.n), one = l => { const had = new Set(); return l.filter(n => !had.has(n.short) && had.add(n.short)); }, folk = one(l.filter(n => n.alive)), things = one(l.filter(n => !n.alive));
    const done = l.flatMap(n => n.out.filter(o => o.first && o.type === PEOPLE && inGame(o) && here.has(o.to)).map(o => [n, o])).sort((a, b) => a[0].spot.rank + a[1].to.spot.rank - b[0].spot.rank - b[1].to.spot.rank).map(([n, o]) => `<li><button type="button" data-go="${n.slug}"><b>${esc(n.short)}</b> <span>${esc(joined(o.does, o.to))}</span></button>${quote(o)}</li>`);
    const count = (map, k) => map.set(k, (map.get(k) || 0) + 1), papers = new Map(), beside = new Map();
    for (const n of l) for (const o of n.out) if (inGame(o)) { if (isLetter(o.to)) count(papers, o.to); if (o.to.spot && o.to.spot.in !== r && o.to.spot.in.slug) count(beside, o.to.spot.in); }
    const most = m => [...m].sort((a, b) => b[1] - a[1]).map(x => x[0]); rests.set("deeds", done);
    return `<h1 class="big">${esc(r.text)}</h1><p class="about">${l.length ? `${l.length} names${game ? " in " + GAMES[game] : ""}, grouped by this site because they're tied to each other the most.` : `All of its names are in ${GAMES[3 - game]}.`}</p>` +
      (folk.length ? `<h2 class="label">Who Matters</h2>${pillRow(folk.slice(0, 14).map(n => pill(n.slug, n.short)))}` : "") + (done.length ? `<h2 class="label">What They Did</h2>${foldList("deeds", done, 8)}` : "") +
      (things.length ? `<h2 class="label">Items And Places</h2>${pillRow(things.slice(0, 14).map(n => pill(n.slug, n.short)))}` : "") + (papers.size ? `<h2 class="label">Letters And Journals</h2>${pillRow(most(papers).slice(0, 12).map(n => pill(n.slug, n.short)))}` : "") +
      (beside.size ? `<h2 class="label">Tied To These Regions</h2>${pillRow(most(beside).slice(0, 6).map(x => pill(x.slug, x.text)))}` : "");
  }

  // Stories: ties the map has, in an order somebody chose (data/stories.txt), a step at a time
  const STORIES = new Map(window.NOE_STORIES.map(([title, steps]) => { const s = { title, slug: "story-" + title.toLowerCase().replace(/[^a-z0-9]+/g, "-"), steps: steps.map(([a, does, b]) => [N[a], N[a].out.find(o => o.to === N[b] && o.does === does && o.line)]) }; return [s.slug, s]; }));
  const storyPills = not => pillRow([...STORIES.values()].filter(s => s !== not).map(s => pill(s.slug, s.title)));
  function storyPage(s, at) {
    const [n, o] = s.steps[at], all = [...STORIES.values()], next = all[(all.indexOf(s) + 1) % all.length], last = at === s.steps.length - 1;
    return `<h1 class="big">${esc(s.title)}</h1><p class="about">${at + 1} of ${s.steps.length}</p><div class="tale"><p>${link(n, n.short)} ${esc(o.does)} ${link(o.to, o.to.short)}</p>${quote(o)}</div>` +
      `<div class="does turn"><button type="button" data-turn="back" data-go="${s.slug}/${at}"${at ? "" : " disabled"}>Back</button><button type="button" data-turn="next" data-go="${last ? next.slug : s.slug + "/" + (at + 2)}">${last ? "Next Story" : "Next"}</button></div>` +
      `<h2 class="label">Other Stories</h2>${storyPills(s)}`;
  }

  // Everything that is said: the lines that tie names together, the talk in the towns, letters, flavour text. Read when somebody first looks for words
  let said = null;
  const everySaying = () => Promise.all([others(), file("talk.js")]).then(() => {
    if (said) return said; const by = new Map(), put = (text, x) => { const k = text.replace(/\s+/g, " ").trim(), had = by.get(k); if (had) { for (const n of x.on) if (!had.on.includes(n)) had.on.push(n); } else by.set(k, { text, low: plain(text), ...x }); };
    const letters = new Set(N.filter(isLetter).filter(n => (window.NOE_FLAVOUR[N.indexOf(n)] || []).length));      // whole on their own pages, so no part of one is listed again
    for (const n of N) for (const o of n.out) if (o.first && o.line && !letters.has(N[o.line[2]])) put(o.line[0], { who: N[o.line[2]], by: o.line[1], on: [n, o.to], game: o.game });
    for (const [i, l] of Object.entries(window.NOE_TALK)) for (const [w, name, text, g] of l) put(text, { who: N[w], by: name, on: [N[i]], game: g });
    for (const [i, l] of Object.entries(window.NOE_FLAVOUR)) if (!isMastery(N[i])) for (const [text, g] of l) put(text, { who: N[i], by: N[i].name, on: [], game: g || N[i].game });
    for (const n of N) for (const [act, text] of n.says || []) if (text) put(text, { who: n, by: n.name, on: [], game: n.game });
    return said = [...by.values()];
  });
  const plain = s => s.toLowerCase().replace(/['’‘]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  function sayings(q) {      // the words as typed first, then those with every word in any order; the shortest first
    const words = plain(q).split(" ").filter(Boolean); if (!words.length) return []; const whole = words.join(" ");
    return said.filter(x => !game || !x.game || x.game === game).map(x => { const l = " " + x.low; return [x, l.includes(" " + whole) ? 0 : words.every(w => l.includes(" " + w)) ? 1 : 9]; }).filter(x => x[1] < 9).sort((a, b) => a[1] - b[1] || a[0].text.length - b[0].text.length).map(x => x[0]);
  }
  function lorePage(q) {
    const words = plain(q).split(" ").filter(Boolean).map(w => [...w].join("['’‘]?")), cut = new RegExp("(\\b(?:" + words.join("|") + "))", "i"), mark = text => (words.length ? text.split(cut).map((x, i) => (i % 2 ? `<mark>${esc(x)}</mark>` : esc(x))).join("") : esc(text));
    const l = said ? sayings(q).map(x => { const on = x.on.filter(n => n !== x.who); return `<li><blockquote>${mark(x.text)}<cite>${link(x.who, x.by)}${on.length ? ", about " + on.slice(0, 3).map(n => link(n, n.short)).join(" and ") : ""}</cite></blockquote></li>`; }) : []; rests.set("sayings", l);
    return `<h1 class="big">“${esc(q)}”</h1><p class="about">${!said ? "Looking through what they say..." : l.length ? `${l.length.toLocaleString("en-GB")} line${l.length === 1 ? "" : "s"} from the lore` : "Nobody says that. Try fewer words, or one of them."}</p>${foldList("sayings", l, 20)}`;
  }
  function openLead(place) {
    const [head, rest] = [place.split("/")[0], place.slice(place.indexOf("/") + 1)], r = lands.get(head), s = STORIES.get(head);
    if (r) return { slug: r.slug, title: r.text, region: r, html: () => regionPage(r), see: () => around(r.dots.map(d => d.home), 70) };
    if (s) { const at = Math.max(0, Math.min(s.steps.length, parseInt(rest, 10) || 1) - 1), spot = s.steps.slice(0, at + 1).map(([n, o]) => [n.spot, o.to.spot]).filter(p => p[0] && p[1]), now = [s.steps[at][0].spot, s.steps[at][1].to.spot].filter(Boolean); return { slug: s.slug + (at ? "/" + (at + 1) : ""), title: s.title, html: () => storyPage(s, at), lit: spot.length ? spot : null, see: () => (now.length ? around(now.map(d => d.home), 260, view.least * 4) : whole()) }; }
    if (head === "lore" && rest !== place) { let q = rest; try { q = decodeURIComponent(rest); } catch {} q = q.trim().slice(0, 80); if (!q) return null; return { slug: "lore/" + encodeURIComponent(q), title: q, asked: q, html: () => lorePage(q) }; }
    return null;
  }
  function showLead() {
    const mine = lead, turned = document.activeElement?.dataset?.turn; $("told").innerHTML = row() + lead.html(); $("told").scrollTop = 0; document.title = lead.title + ": Name Graph";
    if (turned) ($("told").querySelector(`[data-turn="${turned}"]:not(:disabled)`) || $("told").querySelector('[data-turn="next"]'))?.focus({ preventScroll: true });
    if (lead.asked && !said) everySaying().then(() => { if (lead === mine && !me) showLead(); }, () => { if (lead === mine && !me) $("told").querySelector(".about").textContent = "Couldn't load. Try again."; });
  }

  function showMap() {
    const pills = l => `<div class="names">${l.map(n => `<button type="button" data-go="${n.slug}">${esc(n.short)}</button>`).join("")}</div>`, once = l => { const had = new Set(); return l.filter(n => !had.has(n.short) && had.add(n.short)); };
    $("told").innerHTML = `<h1 class="big">Who's Who In <em>Wraeclast.</em></h1><p class="about">Pick a name to see who and what it's connected to, or enter two names to see how they link up.</p><h2 class="label">Start Here</h2>${pills(once(loud.filter(on).map(s => s.n)).slice(0, 14))}<h2 class="label">Stories</h2>${storyPills()}<h2 class="label">Classes</h2>${pills(N.filter(n => n.kind === "Class" && !D.links.some(l => l[2] === ASC && N[l[1]] === n) && ties(n).length))}${[1, 2].filter(g => !game || g === game).map(g => `<h2 class="label">Acts In ${GAMES[g]}</h2>${pills(N.filter(n => n.kind === "Act" && n.game === g).sort((a, b) => (+a.short.slice(4) || 99) - (+b.short.slice(4) || 99)))}`).join("")}<h2 class="label">Regions</h2><div class="names">${D.map.labels.map(i => regions[i]).filter(peopled).map(r => pill(r.slug, r.text)).join("")}</div><p class="about">The regions are our own grouping: names tied to each other the most.</p><h2 class="label">Groups Of Names</h2>${kindPills()}`;
    $("told").scrollTop = 0; document.title = "Interactive Knowledge Graph of Wraeclast - Name of Exile";
  }

  /* ---------- where we are: the address says it, so Back works and links can be shared ---------- */
  let shown = false, plainMap = false;
  const asked = () => (me ? me.short : lead && lead.asked || "");
  function show(still) {
    const stage = $("stage"), before = stage.classList.contains("whole") && shown; if (before && plainMap && (me || lead)) home = { x: view.x, y: view.y, k: view.k };
    stage.classList.toggle("whole", !me); stage.classList.toggle("close", !!(me && !end && me.spot)); map.classList.remove("over"); over = wire = area = null; path = null; hush(); plainMap = !me && !lead;
    stage.classList.toggle("telling", !!(lead && lead.lit));
    if (shown && narrow.matches && stage.getBoundingClientRect().bottom < 60) stage.scrollIntoView({ block: "start" });      // chosen far down a list on a phone: back up to where it shows
    map.tabIndex = me ? -1 : 0; if (me) map.setAttribute("aria-hidden", "true"); else map.removeAttribute("aria-hidden");
    $("from").value = asked(); $("to").value = end ? end.short : "";
    const ms = still || !shown ? 0 : 950, first = !shown; shown = true;
    if (!me) {
      if (lead) showLead(); else showMap(); if (map.w !== stage.clientWidth || map.h !== stage.clientHeight) { size(); home = null; }
      const v = whole(); view.least = v.k; if (cast) cast.leave();
      if (!cast) clear();
      const to = lead ? (lead.see ? lead.see() : first ? v : { x: view.x, y: view.y, k: view.k }) : home || v;
      if (first) { Object.assign(view, to); if (moves) bloom(); draw(); }
      else fly(to, 0, ms, clear);
      return;
    }
    if (end) { path = showWay(me, end); seePath(ms); return; }
    sized(stage); (me.all ? showKind : showName)(me); sized(stage);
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
    lead = openLead(place); if (lead) { me = end = null; show(); return; }
    if (/^[a-z]+:/.test(place)) {
      const n = keyed(place); if (!n && !tried) { tried = true; others().then(() => open(place)); return; }
      place = n ? n.slug : ""; history.replaceState(null, "", place ? "#" + place : location.pathname);
    }
    const [from, to, nth] = place.split("/"), a = slugs.get(from), b = slugs.get(to); turn = nth === "tie" ? -1 : Math.max(0, (parseInt(nth, 10) || 1) - 1);
    if (place && (!a || place.includes("/") && !b) && !tried) { tried = true; others().then(() => open(location.hash.slice(1))); }      // one of the many others
    me = a || null; end = a && b && b !== a && !a.all && !b.all ? b : null;
    if (me && !end) { trail = trail.filter(t => t !== me); trail.push(me); trail = trail.slice(-6); }
    show();
  }
  // The page beside the map is kept as it was left, how far down and with the lists you opened, for when you come back to it: to the whole map in any way, to another by the browser's own buttons.
  // A name you choose anew starts at its top
  const kept = new Map(); let here = "", chose = false;
  function keep() {
    const told = $("told"), at = document.activeElement; kept.delete(here); kept.set(here, { all: [...told.childNodes], top: told.scrollTop, down: scrollY, game, at: told.contains(at) && at.matches(":focus-visible") ? at : null });
    if (kept.size > 12) kept.delete([...kept.keys()].find(k => k));      // the whole map stays
  }
  function comeBack() {
    const was = kept.get(here), told = $("told"); if (!was || was.game !== game) return;
    told.replaceChildren(...was.all); for (const x of told.querySelectorAll("li.on")) x.classList.remove("on");
    told.scrollTop = was.top; if (narrow.matches) scrollTo({ top: was.down, behavior: "instant" }); if (was.at) was.at.focus({ preventScroll: true });
  }
  const go = place => { if (location.hash.slice(1) === place) open(place); else { chose = true; location.hash = place; } };
  addEventListener("hashchange", () => { const again = !chose; chose = false; keep(); open(location.hash.slice(1)); here = location.hash.slice(1); if (again || !here) comeBack(); });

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
  function find(q, withKinds) {
    q = q.toLowerCase().trim(); if (!q) return [];
    const tier = /^(?:lesser|greater|perfect|rusted|polished|gilded|winged|runeforged|runemastered|shaped|contract:|blueprint:) (.{3,})$/.exec(q); if (tier && !N.some(n => n.name.toLowerCase().includes(q))) q = tier[1];      // "Lesser Storm Rune": listed once, as Storm Rune
    if (/ (support|map)$/.test(q) && !N.some(n => n.name.toLowerCase().includes(q))) q = q.replace(/ \w+$/, "");      // "Dunes Map", as the game writes it
    const names = withKinds ? [...kinds.values(), ...N] : N;
    const hits = names.map(n => { if (n.all) { const a = n.name.toLowerCase(), b = n.kind.toLowerCase(); return [n, q === a || q === b ? 70 : q.length > 2 && (a.startsWith(q) || b.startsWith(q)) ? 34 : q.length > 2 && a.includes(" " + q) ? 20 : 0]; }
      const t = (n.name + (n.also ? " / " + n.also : "") + (n.old ? " / " + n.old : "")).toLowerCase(), i = t.indexOf(q), said = n.shorts && n.shorts.toLowerCase().split(", ").includes(q); return [n, said ? 38 + Math.min(15, n.out.length / 2) : i < 0 ? 0 : (n.short.toLowerCase() === q ? 40 : i === 0 ? 16 : /\W/.test(t[i - 1]) ? 9 : 2) + Math.min(15, n.out.length / 2) + (n.alive ? 2 : 0)]; })
      .filter(x => x[1]).sort((x, y) => y[1] - x[1]).slice(0, 7).map(x => x[0]);
    return hits.length || q.length < 4 ? hits : names.map(n => [nearMiss(n.name, q), n]).filter(x => x[0] < 5).sort((a, b) => a[0] - b[0] || b[1].out.length - a[1].out.length).slice(0, 7).map(x => x[1]);
  }
  for (const [id, pick] of [["from", n => go(n.say ? "lore/" + encodeURIComponent(n.say) : n.slug)], ["to", n => go(me && !me.all ? me.slug + "/" + n.slug : n.slug)]]) {
    const box = $(id), list = $(id + "List"); let hits = [], at = 0, typed = false;
    // After the names, the way to who says those words. First, when it's a line rather than a name
    const offered = v => { const q = v.trim(), l = find(v, id === "from"); if (id !== "from" || q.length < 3) return l; const say = { say: q, colour: "transparent", name: `Lines With “${q}”`, kind: "Lore" }, sure = l.some(n => (n.name + " " + (n.also || "")).toLowerCase().includes(q.toLowerCase())); return !sure && q.split(/\s+/).length > 2 ? [say, ...l.slice(0, 6)] : [...l.slice(0, 7), say]; };
    const draw = () => {
      list.innerHTML = hits.map((n, i) => `<div role="option" id="${id}${i}" aria-selected="${i === at}" data-i="${i}"><i class="dot" style="--c:${n.colour}"></i>${esc(n.name)}<small>${n.all ? "Everything" : esc(n.kind)}</small></div>`).join("");
      box.setAttribute("aria-expanded", !!hits.length); if (hits.length) box.setAttribute("aria-activedescendant", id + at); else box.removeAttribute("aria-activedescendant");
    };
    const close = () => { typed = false; hits = []; draw(); };
    const take = n => { close(); if (n) pick(n); };
    box.addEventListener("focus", () => { box.select(); others().then(() => { if (box.value && document.activeElement === box && typed) { hits = offered(box.value); at = 0; draw(); } }); });
    box.addEventListener("input", () => { typed = true; hits = offered(box.value); at = 0; draw(); });
    box.addEventListener("blur", () => { close(); box.value = id === "from" ? asked() : end ? end.short : ""; });
    box.addEventListener("keydown", e => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { if (hits.length) { e.preventDefault(); at = (at + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length; draw(); } }
      else if (e.key === "Enter") { e.preventDefault(); take(hits[at]); }
      else if (e.key === "Escape") { if (hits.length) e.preventDefault(); close(); }
    });
    const wipe = document.querySelector(`[data-wipe="${id}"]`);
    wipe.addEventListener("pointerdown", e => { e.preventDefault(); });
    wipe.addEventListener("click", () => { box.focus(); box.value = ""; close(); });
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
      const url = location.origin + location.pathname + "#" + (end ? wayTo(me, end, turn) : (me || lead).slug);
      if (navigator.share && matchMedia("(hover: none)").matches) navigator.share({ title: document.title, url }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast("Link copied"), () => toast("Could not copy"));
      else toast("Could not copy");
    }
  });
  // Esc does what Whole Map does, wherever that is. With a list open under a search box, it only closes the list
  // The empty space around a trace leads back too, as it does around a name. A click that ends a selection doesn't
  $("scene").addEventListener("click", e => { if (e.target.matches(".thread, .step") && !narrow.matches && getSelection().isCollapsed) go(""); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !e.defaultPrevented && !e.isComposing && (me || lead)) go(""); });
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

  size(); fitMap(); open(location.hash.slice(1)); here = location.hash.slice(1);
  new ResizeObserver(() => { if (map.w !== $("stage").clientWidth || map.h !== $("stage").clientHeight) { if (end) { seePath(0); return; } size(); home = null; if (me) show(true); else { fitMap(); draw(); } } }).observe($("stage"));
  if (document.fonts) document.fonts.ready.then(draw);
  window.NOE_GRAPH_PAGE = { names: N, way, ways, open, freeze: t => { if (flight) { flight.to(t); flight = null; paint(); } } };      // for trying it out
})();
