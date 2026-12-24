// Writes the generated example tables into the domain documents in docs/domain/
// (ADR-003): one table per rule with examples, between markers, under its heading.
// Usage: node scripts/domain-render.ts [directory]

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { examplesFor, loadDomain, renderDoc } from "./domain.ts";

export interface RenderResult {
  /** Documents whose tables changed, with what changed. */
  updated: { file: string; changes: string[] }[];
  /** Problems that stop the render: "file: message". Nothing is written when there are any. */
  errors: string[];
}

/** Renders the tables of every domain document in dir; writes only when write is true. */
export function renderDomain(dir: string, write = true): RenderResult {
  const domain = loadDomain(dir);
  const errors = domain.examples.flatMap((file) => file.errors.map((error) => `${file.file}: ${error}`));
  const outputs: { file: string; text: string; changes: string[] }[] = [];
  for (const doc of domain.docs) {
    const rendered = renderDoc(doc.text, examplesFor(domain, doc.number));
    errors.push(...rendered.errors.map((error) => `${doc.file}: ${error}`));
    if (rendered.text !== doc.text) outputs.push({ file: doc.file, text: rendered.text, changes: rendered.stale });
  }
  if (errors.length > 0) return { updated: [], errors };
  if (write) for (const output of outputs) writeFileSync(join(dir, output.file), output.text);
  return { updated: outputs.map(({ file, changes }) => ({ file, changes })), errors: [] };
}

if (import.meta.main) {
  const dir = process.argv[2] ?? "docs/domain";
  const { updated, errors } = renderDomain(dir);
  if (errors.length > 0) {
    for (const error of errors) console.log(`  ${error}`);
    console.log("");
    console.log(`  Nothing written: fix the problems above first (pnpm domain:check).`);
    process.exit(1);
  }
  for (const { file, changes } of updated) {
    console.log(`  updated ${file}`);
    for (const change of changes) console.log(`    ${change}`);
  }
  if (updated.length > 0) console.log("");
  console.log(updated.length === 0 ? `  All tables in ${dir} are up to date.` : `  Updated ${updated.length} document${updated.length === 1 ? "" : "s"} in ${dir}.`);
}
