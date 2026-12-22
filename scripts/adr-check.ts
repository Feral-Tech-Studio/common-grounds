// Checks the ADRs in docs/adr/ against the rules of ADR-002. Changes nothing.
// Usage: node scripts/adr-check.ts [directory]

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

const ADR_FILE = /^(\d{4}-\d{2}-\d{2})-(\d{3})-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
const ADR_ID = /^ADR-\d{3}$/;
const REQUIRED = ["id", "title", "status", "date", "supersedes", "superseded_by", "tags"];
const STATUSES = ["draft", "proposed", "accepted", "rejected", "deprecated", "superseded"];

interface Adr {
  file: string;
  id: string;
  status: string;
  supersedes: string[];
  supersededBy: string | null;
}

type FrontMatter = Record<string, unknown>;

function readFrontMatter(text: string): FrontMatter | string {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text);
  if (!match) return "front matter is missing";
  try {
    const data: unknown = parse(match[1]);
    if (data === null || typeof data !== "object" || Array.isArray(data)) {
      return "front matter is not a YAML mapping";
    }
    return data as FrontMatter;
  } catch (error) {
    return `front matter is not valid YAML: ${(error as Error).message.split("\n")[0]}`;
  }
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function checkAdrs(dir: string): string[] {
  const errors: string[] = [];
  const adrs: Adr[] = [];
  const files = readdirSync(dir).filter((name) => name.endsWith(".md")).sort();

  for (const file of files) {
    const text = readFileSync(join(dir, file), "utf8");
    const nameMatch = ADR_FILE.exec(file);
    const fm = readFrontMatter(text);

    if (!nameMatch) {
      if (typeof fm !== "string" && typeof fm.id === "string" && ADR_ID.test(fm.id)) {
        errors.push(`${file}: has id ${fm.id} but the file name does not match YYYY-MM-DD-NNN-short-title.md`);
      }
      continue;
    }

    if (typeof fm === "string") {
      errors.push(`${file}: ${fm}`);
      continue;
    }

    const fail = (message: string) => errors.push(`${file}: ${message}`);
    const missing = REQUIRED.filter((field) => !(field in fm));
    if (missing.length > 0) {
      fail(`missing field(s): ${missing.join(", ")}`);
      continue;
    }

    const [, fileDate, fileNumber] = nameMatch;
    const { id, title, status, date, supersedes, superseded_by: supersededBy, tags } = fm;

    if (typeof id !== "string" || !ADR_ID.test(id)) {
      fail(`id must look like ADR-NNN, got ${JSON.stringify(id)}`);
    } else if (id !== `ADR-${fileNumber}`) {
      fail(`id ${id} does not match the number ${fileNumber} in the file name`);
    }
    if (typeof title !== "string" || title.trim() === "") fail("title must be a non-empty string");
    if (typeof status !== "string" || !STATUSES.includes(status)) {
      fail(`status must be one of ${STATUSES.join(", ")}, got ${JSON.stringify(status)}`);
    }
    const dateText = date instanceof Date ? date.toISOString().slice(0, 10) : date;
    if (typeof dateText !== "string" || !isValidDate(dateText)) {
      fail(`date must be a valid YYYY-MM-DD date, got ${JSON.stringify(date)}`);
    } else if (dateText !== fileDate) {
      fail(`date ${dateText} differs from the date ${fileDate} in the file name`);
    }
    if (!Array.isArray(supersedes) || !supersedes.every((x) => typeof x === "string")) {
      fail("supersedes must be a list of ADR IDs");
    }
    if (supersededBy !== null && typeof supersededBy !== "string") {
      fail("superseded_by must be an ADR ID or null");
    }
    if (!Array.isArray(tags)) fail("tags must be a list");

    adrs.push({
      file,
      id: `ADR-${fileNumber}`,
      status: typeof status === "string" ? status : "",
      supersedes: Array.isArray(supersedes) ? supersedes.filter((x) => typeof x === "string") : [],
      supersededBy: typeof supersededBy === "string" ? supersededBy : null,
    });
  }

  const byId = new Map<string, Adr>();
  for (const adr of adrs) {
    const other = byId.get(adr.id);
    if (other) errors.push(`${adr.file}: number ${adr.id} is also used by ${other.file}`);
    else byId.set(adr.id, adr);
  }

  for (const adr of adrs) {
    const fail = (message: string) => errors.push(`${adr.file}: ${message}`);
    for (const ref of adr.supersedes) {
      if (!byId.has(ref)) fail(`supersedes ${ref}, which does not exist`);
    }
    if (adr.supersededBy !== null && !byId.has(adr.supersededBy)) {
      fail(`superseded_by ${adr.supersededBy}, which does not exist`);
    }
    if (adr.status === "superseded" && adr.supersededBy === null) {
      fail("status is superseded but superseded_by is empty");
    }
    if (adr.supersededBy !== null && adr.status !== "superseded") {
      fail(`superseded_by is set but status is ${adr.status}, not superseded`);
    }
    const replacement = adr.supersededBy === null ? undefined : byId.get(adr.supersededBy);
    if (replacement && !replacement.supersedes.includes(adr.id)) {
      fail(`superseded_by ${replacement.id}, but ${replacement.id} does not list ${adr.id} in supersedes`);
    }
    if (adr.status === "accepted") {
      for (const ref of adr.supersedes) {
        const old = byId.get(ref);
        if (old && (old.status !== "superseded" || old.supersededBy !== adr.id)) {
          fail(`is accepted and supersedes ${ref}, but ${ref} is not marked superseded by ${adr.id}`);
        }
      }
    }
  }

  return errors;
}

if (import.meta.main) {
  const dir = process.argv[2] ?? "docs/adr";
  const errors = checkAdrs(dir);
  if (errors.length > 0) {
    for (const error of errors) console.error(error);
    console.error(`adr:check: ${errors.length} problem(s) in ${dir}`);
    process.exit(1);
  }
  console.log(`adr:check: ${dir} OK`);
}
