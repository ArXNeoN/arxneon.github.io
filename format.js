export function parseCSV(text) {
  const normalized = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  let closed = false;

  for (let index = 0; index < normalized.length; index += 1) {
    const character = normalized[index];
    if (quoted) {
      if (character === '"' && normalized[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
        closed = true;
      } else {
        cell += character;
      }
      continue;
    }
    if (character === "," || character === "\n") {
      row.push(cell.trim());
      cell = "";
      closed = false;
      if (character === "\n") {
        rows.push(row);
        row = [];
      }
    } else if (character === '"' && !closed && !cell.trim()) {
      quoted = true;
      cell = "";
    } else if (character === '"' || (closed && !/\s/.test(character))) {
      throw new Error("Found an unexpected character in a quoted field.");
    } else if (!closed) {
      cell += character;
    }
  }
  if (quoted) throw new Error("A quoted field is missing its closing quote.");
  if (row.length || cell || closed) rows.push([...row, cell.trim()]);
  return rows;
}

export function cleanCSV(text) {
  const seen = new Set();
  let blank = 0;
  let duplicate = 0;
  const rows = parseCSV(text).filter((row) => {
    if (row.every((cell) => cell === "")) {
      blank += 1;
      return false;
    }
    const key = JSON.stringify(row);
    if (seen.has(key)) {
      duplicate += 1;
      return false;
    }
    seen.add(key);
    return true;
  });
  return { rows, blank, duplicate };
}

export function encodeCSV(rows) {
  return rows.map((row) => row.map((value) => {
    const cell = /^[=+\-@]/.test(value) && !/^[+-]?\d+(?:\.\d+)?$/.test(value) ? "'" + value : value;
    return /[",\n\r]/.test(cell) ? '"' + cell.replaceAll('"', '""') + '"' : cell;
  }).join(",")).join("\r\n");
}
