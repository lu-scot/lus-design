export function uncovered(diff, report) {
  const missing = [];
  let file, line;
  for (const row of diff.split('\n')) {
    if (row.startsWith('+++ b/')) file = row.slice(6);
    else if (row.startsWith('@@ ')) line = Number(row.match(/\+(\d+)/)[1]);
    else if (row.startsWith('+')) {
      if (report[file]?.[line] === 0) missing.push(file + ':' + line);
      line++;
    }
  }
  return missing;
}

export function growth(previous, current, factor) {
  return current > previous * factor;
}

export function removed(previous, current) {
  return Object.keys(previous).filter(key => previous[key] !== current[key]);
}

export function countsByLine({ statementMap, s, fnMap, f, branchMap, b }) {
  const counts = {};
  function record({start}, hits) {
    counts[start.line] = Math.min(counts[start.line] ?? Infinity, hits);
  }
  for (const [id, loc] of Object.entries(statementMap)) record(loc, s[id]);
  for (const [id, fn] of Object.entries(fnMap)) record(fn.decl, f[id]);
  for (const [id, branch] of Object.entries(branchMap)) {
    branch.locations.forEach((loc, i) => record(loc, b[id][i]));
  }
  return counts;
}

export function draftTag(previous, version, change, approval) {
  const match = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(previous);
  if (!match) throw new Error('Expected the previous stable release tag, vMAJOR.MINOR.PATCH');
  const [, major, minor, patch] = match.map(Number);
  const next = {
    patch: [major, minor, patch + 1],
    minor: [major, minor + 1, 0],
    major: [major + 1, 0, 0]
  }[change];
  if (!Array.isArray(next) || next.join('.') !== version)
    throw new Error('The package version must match the next release for the selected change');
  if (change === 'major' && approval !== 'v' + version)
    throw new Error('Confirm the major release by entering its exact tag');
  return 'v' + version;
}
