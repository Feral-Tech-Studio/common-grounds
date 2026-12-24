// Reads the domain documents and examples in docs/domain/ (ADR-003) and renders
// their tables. Shared by domain:check and domain:render.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse, stringify } from "yaml";

const DOC_FILE = /^\d{4}-\d{2}-\d{2}-(\d{3})-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
const EXAMPLES_FILE = /^(\d{3})-[a-z0-9]+(?:-[a-z0-9]+)*\.yml$/;
const RULE_ID = /^(\d{3})-\d{3}$/;
const RULE_HEADING = /^### (\d{3}-\d{3}) — \S/;
const HEADING = /^(#{1,6})\s/;
const FENCE = /^\s*(```|~~~)/;
const START = /^<!-- examples:start rule=(\S+).*-->$/;
const END = /^<!-- examples:end -->$/;
const FORMATS = ["cents", "kg", "order"];
const EMPTY_CELL = "—";

export interface Column {
  label: string;
  path: string;
  format?: string;
}

export interface Example {
  description?: string;
  input: Record<string, unknown>;
  result: Record<string, unknown>;
}

export interface RuleExamples {
  columns?: Column[];
  examples: Example[];
}

export interface DomainDoc {
  /** File name, relative to the domain directory. */
  file: string;
  number: string;
  text: string;
}

export interface ExamplesFile {
  /** Path relative to the domain directory: examples/NNN-short-title.yml. */
  file: string;
  /** From the file name; null when the file name does not match. */
  number: string | null;
  /** Every rule ID key in the file, valid or not. */
  keys: string[];
  /** The rules whose examples are valid. */
  rules: Map<string, RuleExamples>;
  errors: string[];
}

export interface Domain {
  docs: DomainDoc[];
  examples: ExamplesFile[];
  /** Markdown files that are neither working notes nor named like a domain document. */
  misnamed: string[];
}

/** Capitalized files (Glossary.md, Planned.md, Notes.md) are working notes, ignored. */
export function isWorkingNote(name: string): boolean {
  return /^[A-Z]/.test(name);
}

export function ruleDocNumber(rule: string): string | null {
  return RULE_ID.exec(rule)?.[1] ?? null;
}

function isMapping(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function unknownFields(value: Record<string, unknown>, allowed: string[]): string[] {
  return Object.keys(value)
    .filter((key) => !allowed.includes(key))
    .map((key) => `unknown field ${key}`);
}

function validateColumn(column: unknown, index: number): string[] {
  const at = `column ${index + 1}`;
  if (!isMapping(column)) return [`${at} must be a mapping with label, path and, optionally, format`];
  const errors = unknownFields(column, ["label", "path", "format"]).map((error) => `${at}: ${error}`);
  if (typeof column.label !== "string" || column.label.trim() === "") errors.push(`${at}: label must be a non-empty string`);
  if (typeof column.path !== "string" || column.path.trim() === "") errors.push(`${at}: path must be a non-empty string`);
  if ("format" in column && !FORMATS.includes(column.format as string)) {
    errors.push(`${at}: format must be one of ${FORMATS.join(", ")}, got ${JSON.stringify(column.format)}`);
  }
  return errors;
}

function validateExample(example: unknown, index: number): string[] {
  const at = `example ${index + 1}`;
  if (!isMapping(example)) return [`${at} must be a mapping with input and result`];
  const errors = unknownFields(example, ["description", "input", "result"]).map((error) => `${at}: ${error}`);
  if ("description" in example && typeof example.description !== "string") errors.push(`${at}: description must be a string`);
  if (!isMapping(example.input)) errors.push(`${at}: input must be a mapping`);
  if (!isMapping(example.result)) errors.push(`${at}: result must be a mapping`);
  return errors;
}

function validateRule(value: unknown): string[] {
  if (!isMapping(value)) return ["must be a mapping with examples and, optionally, columns"];
  const errors = unknownFields(value, ["columns", "examples"]);
  if (!Array.isArray(value.examples) || value.examples.length === 0) {
    errors.push("examples must be a non-empty list");
  } else {
    value.examples.forEach((example, index) => errors.push(...validateExample(example, index)));
  }
  if ("columns" in value) {
    if (!Array.isArray(value.columns) || value.columns.length === 0) {
      errors.push("columns must be a non-empty list");
    } else {
      value.columns.forEach((column, index) => errors.push(...validateColumn(column, index)));
    }
  }
  return errors;
}

function readExamplesFile(dir: string, name: string): ExamplesFile {
  const number = EXAMPLES_FILE.exec(name)?.[1] ?? null;
  const result: ExamplesFile = { file: `examples/${name}`, number, keys: [], rules: new Map(), errors: [] };
  if (number === null) {
    result.errors.push("file name does not match NNN-short-title.yml");
    return result;
  }
  let data: unknown;
  try {
    data = parse(readFileSync(join(dir, name), "utf8"));
  } catch (error) {
    result.errors.push(`not valid YAML: ${(error as Error).message.split("\n")[0]}`);
    return result;
  }
  if (!isMapping(data)) {
    result.errors.push("must be a mapping of rule IDs to their examples");
    return result;
  }
  for (const [key, value] of Object.entries(data)) {
    if (!RULE_ID.test(key)) {
      result.errors.push(`key ${key} is not a rule ID (NNN-RRR)`);
      continue;
    }
    result.keys.push(key);
    const errors = validateRule(value);
    if (errors.length > 0) result.errors.push(...errors.map((error) => `${key}: ${error}`));
    else result.rules.set(key, value as unknown as RuleExamples);
  }
  return result;
}

/** Reads every domain document and examples file in dir, skipping working notes. */
export function loadDomain(dir: string): Domain {
  const domain: Domain = { docs: [], examples: [], misnamed: [] };
  const names = readdirSync(dir)
    .filter((name) => name.endsWith(".md") && !isWorkingNote(name))
    .sort();
  for (const name of names) {
    const match = DOC_FILE.exec(name);
    if (match) domain.docs.push({ file: name, number: match[1], text: readFileSync(join(dir, name), "utf8") });
    else domain.misnamed.push(name);
  }
  const examplesDir = join(dir, "examples");
  if (existsSync(examplesDir)) {
    const files = readdirSync(examplesDir)
      .filter((name) => /\.ya?ml$/.test(name) && !isWorkingNote(name))
      .sort();
    for (const name of files) domain.examples.push(readExamplesFile(examplesDir, name));
  }
  return domain;
}

/** The valid examples of every rule of document number, by rule ID; the first file wins. */
export function examplesFor(domain: Domain, number: string): Map<string, RuleExamples> {
  const rules = new Map<string, RuleExamples>();
  for (const file of domain.examples) {
    for (const [rule, set] of file.rules) {
      if (ruleDocNumber(rule) === number && !rules.has(rule)) rules.set(rule, set);
    }
  }
  return rules;
}

// ── Document structure ──────────────────────────────────────────────────────

interface Block {
  rule: string;
  /** Line index of the start marker. */
  start: number;
  /** Line index of the end marker. */
  end: number;
}

interface Section {
  /** The heading line; null for the text before the first heading. */
  heading: string | null;
  /** Rule ID from a ### NNN-RRR — Title heading. */
  rule: string | null;
  /** Line index of the heading; the section runs to the next #, ## or ### heading. */
  start: number;
  end: number;
  blocks: Block[];
}

export interface ParsedDoc {
  lines: string[];
  finalNewline: boolean;
  sections: Section[];
  /** Rule IDs in heading order, with their line numbers. */
  rules: { id: string; line: number }[];
  headingErrors: string[];
  markerErrors: string[];
}

export function parseDoc(text: string): ParsedDoc {
  const finalNewline = text.endsWith("\n");
  const lines = (finalNewline ? text.slice(0, -1) : text).split("\n");
  const doc: ParsedDoc = { lines, finalNewline, sections: [], rules: [], headingErrors: [], markerErrors: [] };
  let section: Section = { heading: null, rule: null, start: 0, end: lines.length, blocks: [] };
  doc.sections.push(section);
  let fence: string | null = null;
  let open: { rule: string; start: number } | null = null;
  const unclosed = () => {
    if (open) doc.markerErrors.push(`line ${open.start + 1}: table for ${open.rule} has no end marker`);
    open = null;
  };

  lines.forEach((line, index) => {
    const fenceMatch = FENCE.exec(line);
    if (fenceMatch) {
      if (fence === null) fence = fenceMatch[1];
      else if (fenceMatch[1] === fence) fence = null;
      return;
    }
    if (fence !== null) return;

    const heading = HEADING.exec(line);
    if (heading && heading[1].length <= 3) {
      unclosed();
      section.end = index;
      let rule: string | null = null;
      if (heading[1].length === 3) {
        const match = RULE_HEADING.exec(line);
        if (match) {
          rule = match[1];
          doc.rules.push({ id: rule, line: index + 1 });
        } else {
          doc.headingErrors.push(`line ${index + 1}: heading "${line}" is not in the form ### NNN-RRR — Title`);
        }
      }
      section = { heading: line, rule, start: index, end: lines.length, blocks: [] };
      doc.sections.push(section);
      return;
    }

    const start = START.exec(line);
    if (start) {
      unclosed();
      open = { rule: start[1], start: index };
    } else if (END.test(line)) {
      if (open) section.blocks.push({ rule: open.rule, start: open.start, end: index });
      else doc.markerErrors.push(`line ${index + 1}: end marker without a start marker`);
      open = null;
    }
  });
  unclosed();
  return doc;
}

// ── Tables ──────────────────────────────────────────────────────────────────

function valueAt(example: Example, path: string): unknown {
  let value: unknown = example;
  for (const key of path.split(".")) {
    if (value === null || typeof value !== "object") return undefined;
    value = (value as Record<string, unknown>)[key];
  }
  return value;
}

/** Whether path names a field in at least one example. */
export function pathMatches(set: RuleExamples, path: string): boolean {
  return set.examples.some((example) => valueAt(example, path) !== undefined);
}

function inlineYaml(value: unknown): string {
  return stringify(value, { collectionStyle: "flow", lineWidth: 0 }).trim();
}

function isOrder(value: unknown): value is { grams: number; bags: number }[] {
  return (
    Array.isArray(value) &&
    value.every((line) => isMapping(line) && typeof line.grams === "number" && typeof line.bags === "number")
  );
}

/** One cell: a formatted number, a string as written, or inline YAML. */
export function formatValue(value: unknown, format?: string): string {
  if (value === undefined || value === null) return EMPTY_CELL;
  if (format === "cents" && typeof value === "number") return `R$ ${(value / 100).toFixed(2)}`;
  if (format === "kg" && typeof value === "number") return `${value / 1000} kg`;
  if (format === "order" && isOrder(value)) return value.map((line) => `${line.bags} × ${line.grams} g`).join(" + ");
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return inlineYaml(value);
}

function cell(text: string): string {
  return text.replace(/\r?\n/g, " ").replace(/\|/g, "\\|");
}

/** The table of a rule: its columns, or input and result as inline YAML. */
export function tableLines(set: RuleExamples): string[] {
  const header = set.columns ? set.columns.map((column) => column.label) : ["Input", "Result"];
  const rows = set.examples.map((example) =>
    set.columns
      ? set.columns.map((column) => formatValue(valueAt(example, column.path), column.format))
      : [`\`${inlineYaml(example.input)}\``, `\`${inlineYaml(example.result)}\``],
  );
  return [
    `| ${header.map(cell).join(" | ")} |`,
    `|${header.map(() => "---").join("|")}|`,
    ...rows.map((row) => `| ${row.map(cell).join(" | ")} |`),
  ];
}

function blockLines(rule: string, set: RuleExamples): string[] {
  return [`<!-- examples:start rule=${rule} — generated, do not edit -->`, ...tableLines(set), "<!-- examples:end -->"];
}

export interface Rendered {
  text: string;
  /** What render changed, one line per table; empty when the tables are up to date. */
  stale: string[];
  /** Markers render cannot pair up; text is unchanged when there are any. */
  errors: string[];
}

/** Puts one generated table under each rule with examples and removes every other table. */
export function renderDoc(text: string, examples: Map<string, RuleExamples>): Rendered {
  const doc = parseDoc(text);
  if (doc.markerErrors.length > 0) return { text, stale: [], errors: doc.markerErrors };
  const out: string[] = [];
  const stale: string[] = [];

  doc.sections.forEach((section, index) => {
    const set = section.rule === null ? undefined : examples.get(section.rule);
    const expected = set && section.rule ? blockLines(section.rule, set) : null;
    const kept: string[] = [];
    let placed = false;
    let cursor = section.start;

    for (const block of section.blocks) {
      kept.push(...doc.lines.slice(cursor, block.start));
      const actual = doc.lines.slice(block.start, block.end + 1);
      cursor = block.end + 1;
      if (expected && !placed && block.rule === section.rule) {
        placed = true;
        if (actual.join("\n") !== expected.join("\n")) stale.push(`table of ${section.rule} is out of date`);
        kept.push(...expected);
        continue;
      }
      if (section.rule === null) stale.push(`table of ${block.rule} is not under its rule's heading`);
      else if (block.rule !== section.rule) stale.push(`table of ${block.rule} is under ${section.rule}`);
      else if (expected) stale.push(`${section.rule} has more than one table`);
      else stale.push(`${section.rule} has a table but no examples`);
      const previous = kept.at(-1);
      if (cursor < section.end && doc.lines[cursor].trim() === "" && (previous === undefined || previous.trim() === "")) {
        cursor++;
      }
    }
    kept.push(...doc.lines.slice(cursor, section.end));

    if (expected && !placed) {
      stale.push(`table of ${section.rule} is missing`);
      let trailing = 0;
      while (kept.length > 1 && kept.at(-1)?.trim() === "") {
        kept.pop();
        trailing++;
      }
      const last = index === doc.sections.length - 1;
      kept.push("", ...expected, ...Array<string>(Math.max(trailing, last ? 0 : 1)).fill(""));
    }
    out.push(...kept);
  });

  return { text: out.join("\n") + (doc.finalNewline ? "\n" : ""), stale, errors: [] };
}
