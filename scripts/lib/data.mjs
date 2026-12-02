// Read and write the site's data files (events.js, internships.js, wellness.js, talks.js).
// Each file is a comment header followed by `window.NAME = [ ... ];`.
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

export const FILES = {
  events: { path: "events.js", global: "EVENTS" },
  internships: { path: "internships.js", global: "INTERNSHIPS" },
  wellness: { path: "wellness.js", global: "WELLNESS" },
  talks: { path: "talks.js", global: "TALKS" },
};

export function readData(key, root = ".") {
  const { path, global } = FILES[key];
  const src = readFileSync(`${root}/data/${path}`, "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(src, sandbox, { filename: path });
  const header = src.slice(0, src.indexOf(`window.${global}`));
  return { header, items: sandbox.window[global] || [] };
}

export function writeData(key, header, items, root = ".") {
  const { path, global } = FILES[key];
  // Plain JSON keeps the file valid JavaScript and easy for scripts to edit.
  writeFileSync(`${root}/data/${path}`, `${header}window.${global} = ${JSON.stringify(items, null, 2)};\n`);
}

// Today's date in Bengaluru, as YYYY-MM-DD.
export function todayIST() {
  return new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
}
