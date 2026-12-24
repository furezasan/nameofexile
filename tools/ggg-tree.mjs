// GGG's PoE2 passive tree in the shape of the PoE1 one: ascendancies by name, only the ones that are out,
// and the passives you get by choice (a warband of the Master at Arms, a banner of the Knight) next to the ones on the tree
const DULL = new Set(["Attack Damage", "Minion Life"]);      // flagged as notables, but not names
export function readTree2(tree) {
  const title = new Map(tree.classes.flatMap(c => c.ascendancies.filter(a => a.name).map(a => [a.id, a.name]))), nodes = {};
  const tidy = s => s.replace(/<[a-z]+>\{([^}]*)\}/g, "$1").replace(/\[(?:[^\]|]*\|)?([^\]]*)\]/g, "$1");
  for (const [key, n] of [...Object.entries(tree.nodes), ...Object.entries(tree.skillOverrides).map(([k, n]) => ["choice" + k, { ...n, choice: true }])]) {
    if (n.ascendancyId && !title.has(n.ascendancyId) || n.choice && DULL.has(n.name)) continue;
    const { connections, ascendancyId, unlockConstraint, ...rest } = n;
    nodes[key] = { ...rest, skill: n.choice ? key : n.skill, stats: (n.stats || []).map(tidy) };
    if (typeof n.name === "string") nodes[key].name = n.name.trim().replace(/^\.{2,}\s*|\s*\.{2,}$|!$/g, "").replace(/^[a-z]/, c => c.toUpperCase());
    if (ascendancyId) nodes[key].ascendancyName = title.get(ascendancyId);
    if (unlockConstraint) nodes[key].unlockConstraint = { ...unlockConstraint, ascendancy: title.get(unlockConstraint.ascendancy) };
    if (n.classStartIndex !== undefined) nodes[key].classesStart = [n.classStartIndex].flat().map(i => tree.classes[i].name);
  }
  // Marauder and Templar are in the file, but not in the game yet
  return { groups: tree.groups, nodes, classes: tree.classes.map(c => ({ ...c, ascendancies: c.ascendancies.filter(a => a.name).map(a => ({ id: a.name, name: a.name })) })).filter(c => c.ascendancies.length) };
}
