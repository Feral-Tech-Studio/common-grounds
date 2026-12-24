// Checks the domain documents and examples in docs/domain/ against the rules of
// ADR-003. Changes nothing.
// Usage: node scripts/domain-check.ts [directory]

import { styleText } from "node:util";
import { examplesFor, loadDomain, parseDoc, pathMatches, renderDoc, ruleDocNumber } from "./domain.ts";

/** The outcome for one file: its path relative to the domain directory and what is wrong with it. */
export interface FileResult {
  file: string;
  errors: string[];
}

/** Checks every domain document and examples file in dir; documents first, then examples. */
export function checkDomainResults(dir: string): FileResult[] {
  const domain = loadDomain(dir);
  const results: FileResult[] = [];
  const resultOf = new Map<string, FileResult>();
  const add = (file: string, errors: string[] = []) => {
    const result = { file, errors };
    results.push(result);
    resultOf.set(file, result);
    return result;
  };

  for (const file of domain.misnamed) {
    add(file, ["file name does not match YYYY-MM-DD-NNN-short-title.md (capitalize working notes)"]);
  }

  const docByNumber = new Map<string, string>();
  const rulesByDoc = new Map<string, Set<string>>();
  const ruleFile = new Map<string, string>();
  for (const doc of domain.docs) {
    const result = add(doc.file);
    const other = docByNumber.get(doc.number);
    if (other) result.errors.push(`number ${doc.number} is also used by ${other}`);
    else docByNumber.set(doc.number, doc.file);

    const parsed = parseDoc(doc.text);
    result.errors.push(...parsed.headingErrors);
    const rules = rulesByDoc.get(doc.number) ?? new Set<string>();
    rulesByDoc.set(doc.number, rules);
    for (const rule of parsed.rules) {
      if (ruleDocNumber(rule.id) !== doc.number) {
        result.errors.push(`line ${rule.line}: rule ${rule.id} does not start with the document number ${doc.number}`);
      }
      const seen = ruleFile.get(rule.id);
      if (seen) result.errors.push(`line ${rule.line}: rule ${rule.id} is also used in ${seen}`);
      else ruleFile.set(rule.id, doc.file);
      rules.add(rule.id);
    }
  }

  const examplesOf = new Map<string, string>();
  for (const file of domain.examples) {
    const result = add(file.file, [...file.errors]);
    if (file.number === null) continue;
    const docFile = docByNumber.get(file.number);
    if (!docFile) {
      result.errors.push(`no domain document numbered ${file.number}`);
      continue;
    }
    for (const rule of file.keys) {
      const number = ruleDocNumber(rule);
      if (number !== file.number) {
        result.errors.push(`${rule} belongs to document ${number}, not ${file.number}`);
        continue;
      }
      if (!rulesByDoc.get(file.number)?.has(rule)) result.errors.push(`${rule} is not a rule in ${docFile}`);
      const other = examplesOf.get(rule);
      if (other) result.errors.push(`${rule} already has examples in ${other}`);
      else examplesOf.set(rule, file.file);
    }
    for (const [rule, set] of file.rules) {
      for (const column of set.columns ?? []) {
        if (!pathMatches(set, column.path)) {
          result.errors.push(`${rule}: column ${column.label} (${column.path}) matches no field in its examples`);
        }
      }
    }
  }

  for (const doc of domain.docs) {
    const result = resultOf.get(doc.file);
    if (!result || docByNumber.get(doc.number) !== doc.file) continue;
    const files = domain.examples.filter((file) => file.number === doc.number);
    if (files.length === 0) continue;
    // Coverage and tables are judged only against valid examples files.
    if (files.some((file) => file.errors.length > 0)) continue;
    for (const rule of rulesByDoc.get(doc.number) ?? []) {
      if (!examplesOf.has(rule)) result.errors.push(`rule ${rule} has no examples`);
    }
    const rendered = renderDoc(doc.text, examplesFor(domain, doc.number));
    result.errors.push(...rendered.errors);
    result.errors.push(...rendered.stale.map((line) => `${line}; run pnpm domain:render`));
  }

  return results;
}

/** Every problem found in dir as one "file: message" line. */
export function checkDomain(dir: string): string[] {
  return checkDomainResults(dir).flatMap((result) => result.errors.map((error) => `${result.file}: ${error}`));
}

const PAD = "  ";

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

/** One line per file, with its problems under a failing one. */
export function formatResults(results: FileResult[]): string[] {
  const lines: string[] = [];
  for (const result of results) {
    const mark = result.errors.length === 0 ? styleText(["bold", "green"], "✓") : styleText(["bold", "red"], "✗");
    lines.push(`${PAD}${mark} ${result.file}`);
    for (const error of result.errors) lines.push(`${PAD}    ${error}`);
  }
  return lines;
}

/** The closing sentence: how many files pass, or how many have problems. */
export function summarize(results: FileResult[], dir: string): string {
  if (results.length === 0) return `${PAD}No domain documents found in ${dir}.`;
  const failing = results.filter((result) => result.errors.length > 0);
  if (failing.length === 0) {
    return results.length === 1
      ? `${PAD}The only file in ${dir} passes every check.`
      : `${PAD}All ${results.length} files in ${dir} pass every check.`;
  }
  const problems = failing.reduce((sum, result) => sum + result.errors.length, 0);
  const verb = failing.length === 1 ? "has" : "have";
  return `${PAD}${failing.length} of ${plural(results.length, "file")} in ${dir} ${verb} problems (${plural(problems, "problem")} in total).`;
}

if (import.meta.main) {
  const dir = process.argv[2] ?? "docs/domain";
  const results = checkDomainResults(dir);
  for (const line of formatResults(results)) console.log(line);
  console.log("");
  console.log(summarize(results, dir));
  if (results.some((result) => result.errors.length > 0)) process.exit(1);
}
