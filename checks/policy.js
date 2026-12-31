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
