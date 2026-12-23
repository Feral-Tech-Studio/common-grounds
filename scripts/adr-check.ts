// Checks the ADRs in docs/adr/ against the rules of ADR-002. Changes nothing.
// Usage: node scripts/adr-check.ts [directory]

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { styleText } from "node:util";
import { parse } from "yaml";

const ADR_FILE = /^(\d{4}-\d{2}-\d{2})-(\d{3})-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
const ADR_ID = /^ADR-\d{3}$/;
const REQUIRED = ["id", "title", "status", "date", "supersedes", "superseded_by", "tags"];
const STATUSES = ["draft", "proposed", "accepted", "rejected", "deprecated", "superseded"];
/** Statuses of an ADR that cannot have replaced another one. */
const NOT_IN_EFFECT = ["draft", "proposed", "rejected"];

interface Adr {
  file: string;
  id: string;
  status: string;
  supersedes: string[];
  supersededBy: string | null;
}

/** The outcome for one ADR file: what to show for it and what is wrong with it. */
export interface AdrResult {
  file: string;
  /** From the file name; null when the file name does not match. */
  date: string | null;
  /** ADR-NNN from the file name, else the id in the front matter. */
  number: string;
  /** From the front matter; the file name when there is no usable title. */
  title: string;
  errors: string[];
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

function titleOf(fm: FrontMatter | string, file: string): string {
  if (typeof fm !== "string" && typeof fm.title === "string" && fm.title.trim() !== "") return fm.title.trim();
  return file;
}

/** Checks every ADR in dir and returns one result per ADR file, sorted by file name. */
export function checkAdrResults(dir: string): AdrResult[] {
  const results: AdrResult[] = [];
  const resultOf = new Map<string, AdrResult>();
  const adrs: Adr[] = [];
  const files = readdirSync(dir).filter((name) => name.endsWith(".md")).sort();

  for (const file of files) {
    const text = readFileSync(join(dir, file), "utf8");
    const nameMatch = ADR_FILE.exec(file);
    const fm = readFrontMatter(text);

    if (!nameMatch) {
      if (typeof fm !== "string" && typeof fm.id === "string" && ADR_ID.test(fm.id)) {
        results.push({
          file,
          date: null,
          number: fm.id,
          title: titleOf(fm, file),
          errors: [`has id ${fm.id} but the file name does not match YYYY-MM-DD-NNN-short-title.md`],
        });
      }
      continue;
    }

    const result: AdrResult = {
      file,
      date: nameMatch[1],
      number: `ADR-${nameMatch[2]}`,
      title: titleOf(fm, file),
      errors: [],
    };
    results.push(result);
    resultOf.set(file, result);

    if (typeof fm === "string") {
      result.errors.push(fm);
      continue;
    }

    const fail = (message: string) => result.errors.push(message);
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
    if (other) resultOf.get(adr.file)?.errors.push(`number ${adr.id} is also used by ${other.file}`);
    else byId.set(adr.id, adr);
  }

  for (const adr of adrs) {
    const fail = (message: string) => resultOf.get(adr.file)?.errors.push(message);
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
    if (adr.supersedes.includes(adr.id) || adr.supersededBy === adr.id) {
      fail("lists its own ID in supersedes or superseded_by");
    }
    const replacement = adr.supersededBy === null ? undefined : byId.get(adr.supersededBy);
    if (replacement && !replacement.supersedes.includes(adr.id)) {
      fail(`superseded_by ${replacement.id}, but ${replacement.id} does not list ${adr.id} in supersedes`);
    }
    if (replacement && NOT_IN_EFFECT.includes(replacement.status)) {
      fail(`superseded_by ${replacement.id}, which is ${replacement.status}`);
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

  return results;
}

/** Every problem found in dir as one "file: message" line. */
export function checkAdrs(dir: string): string[] {
  return checkAdrResults(dir).flatMap((result) => result.errors.map((error) => `${result.file}: ${error}`));
}

const PAD = "  ";
const GAP = "    ";

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

/** One line per ADR (date, number, title), with the file and its problems under a failing one. */
export function formatResults(results: AdrResult[]): string[] {
  const lines: string[] = [];
  for (const result of results) {
    const mark = result.errors.length === 0 ? styleText(["bold", "green"], "✓") : styleText(["bold", "red"], "✗");
    const date = result.date ?? "?".padEnd(10);
    lines.push(`${PAD}${mark} ${date}${GAP}${result.number}${GAP}${result.title}`);
    if (result.errors.length > 0) {
      lines.push(`${PAD}    ${styleText("dim", result.file)}`);
      for (const error of result.errors) lines.push(`${PAD}    ${error}`);
    }
  }
  return lines;
}

/** The closing sentence: how many ADRs pass, or how many have problems. */
export function summarize(results: AdrResult[], dir: string): string {
  const failing = results.filter((result) => result.errors.length > 0);
  if (results.length === 0) return `${PAD}No ADRs found in ${dir}.`;
  if (failing.length === 0) {
    return results.length === 1
      ? `${PAD}The only ADR in ${dir} passes every check.`
      : `${PAD}All ${results.length} ADRs in ${dir} pass every check.`;
  }
  const problems = failing.reduce((sum, result) => sum + result.errors.length, 0);
  const verb = failing.length === 1 ? "has" : "have";
  return `${PAD}${failing.length} of ${plural(results.length, "ADR")} in ${dir} ${verb} problems (${plural(problems, "problem")} in total).`;
}

if (import.meta.main) {
  const dir = process.argv[2] ?? "docs/adr";
  const results = checkAdrResults(dir);
  for (const line of formatResults(results)) console.log(line);
  console.log("");
  console.log(summarize(results, dir));
  if (results.some((result) => result.errors.length > 0)) process.exit(1);
}
