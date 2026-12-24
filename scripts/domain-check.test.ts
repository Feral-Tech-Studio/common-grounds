import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, test } from "node:test";
import { checkDomain } from "./domain-check.ts";
import { renderDomain } from "./domain-render.ts";
import { formatValue, tableLines } from "./domain.ts";

const dirs: string[] = [];
after(() => {
  for (const dir of dirs) rmSync(dir, { recursive: true, force: true });
});

function write(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), "domain-check-"));
  dirs.push(dir);
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), content);
  }
  return dir;
}

function expectOne(files: Record<string, string>, fragment: string) {
  const errors = checkDomain(write(files));
  assert.equal(errors.length, 1, `expected one error, got: ${JSON.stringify(errors)}`);
  assert.match(errors[0], new RegExp(fragment));
}

const DOC = "2026-12-23-001-pricing.md";
const YML = "examples/001-pricing.yml";
const TABLE_1 = [
  "<!-- examples:start rule=001-001 — generated, do not edit -->",
  "| Total |",
  "|---|",
  "| R$ 1.00 |",
  "<!-- examples:end -->",
].join("\n");

function doc(rules: Record<string, string> = { "001-001": TABLE_1 }): string {
  const sections = Object.entries(rules).map(([id, table]) => `### ${id} — A rule\n\nProse.\n${table ? `\n${table}\n` : ""}`);
  return `# Pricing\n\n${sections.join("\n")}`;
}

const EXAMPLES = `001-001:
  columns:
    - { label: Total, path: result.total, format: cents }
  examples:
    - { input: { order: 1 }, result: { total: 100 } }
`;

describe("domain:check", () => {
  test("passes on a valid document and ignores working notes", () => {
    const dir = write({ [DOC]: doc(), [YML]: EXAMPLES, "Notes.md": "### not a rule\n", "examples/Draft.yml": "[" });
    assert.deepEqual(checkDomain(dir), []);
  });

  test("passes on the repository's own domain documents", () => {
    assert.deepEqual(checkDomain("docs/domain"), []);
  });

  test("passes on a document without examples", () => {
    assert.deepEqual(checkDomain(write({ [DOC]: doc({ "001-001": "" }) })), []);
  });

  test("misnamed Markdown file", () => {
    expectOne({ "pricing.md": "# Pricing\n" }, "file name does not match");
  });

  test("duplicate document number", () => {
    expectOne({ [DOC]: "# A\n", "2026-12-24-001-other.md": "# B\n" }, "number 001 is also used by");
  });

  test("### heading not in the rule form", () => {
    expectOne({ [DOC]: "# Pricing\n\n### Bag prices\n" }, "not in the form ### NNN-RRR — Title");
  });

  test("### heading inside a code block is not a heading", () => {
    assert.deepEqual(checkDomain(write({ [DOC]: "# Pricing\n\n```md\n### Bag prices\n```\n" })), []);
  });

  test("rule from another document's number", () => {
    expectOne({ [DOC]: "# Pricing\n\n### 002-001 — A rule\n" }, "does not start with the document number 001");
  });

  test("rule ID used twice", () => {
    expectOne({ [DOC]: "# Pricing\n\n### 001-001 — A\n\n### 001-001 — B\n" }, "001-001 is also used in");
  });

  test("examples file without a document", () => {
    expectOne({ "examples/002-split.yml": EXAMPLES.replaceAll("001-001", "002-001") }, "no domain document numbered 002");
  });

  test("misnamed examples file", () => {
    const errors = checkDomain(write({ [DOC]: doc(), [YML]: EXAMPLES, "examples/pricing.yaml": EXAMPLES }));
    assert.deepEqual(errors, ["examples/pricing.yaml: file name does not match NNN-short-title.yml"]);
  });

  test("invalid YAML", () => {
    expectOne({ [DOC]: doc({ "001-001": "" }), [YML]: "001-001: [unclosed\n" }, "not valid YAML");
  });

  test("invalid structure", () => {
    const errors = checkDomain(
      write({ [DOC]: doc(), [YML]: "001-001:\n  examples:\n    - { input: 1, result: { total: 100 }, extra: 2 }\n" }),
    );
    assert.ok(errors.some((e) => /input must be a mapping/.test(e)), JSON.stringify(errors));
    assert.ok(errors.some((e) => /unknown field extra/.test(e)), JSON.stringify(errors));
  });

  test("unknown format", () => {
    const errors = checkDomain(write({ [DOC]: doc(), [YML]: EXAMPLES.replace("cents", "euros") }));
    assert.ok(errors.some((e) => /format must be one of/.test(e)), JSON.stringify(errors));
  });

  test("examples of an unknown rule", () => {
    const yml = `${EXAMPLES}001-009:\n  examples:\n    - { input: {}, result: {} }\n`;
    expectOne({ [DOC]: doc(), [YML]: yml }, "001-009 is not a rule in");
  });

  test("examples of a rule from another document", () => {
    const yml = `${EXAMPLES}002-001:\n  examples:\n    - { input: {}, result: {} }\n`;
    expectOne({ [DOC]: doc(), [YML]: yml }, "002-001 belongs to document 002, not 001");
  });

  test("rule with examples in two files", () => {
    expectOne({ [DOC]: doc(), [YML]: EXAMPLES, "examples/001-pricing-more.yml": EXAMPLES }, "already has examples in");
  });

  test("column path matching no field", () => {
    const errors = checkDomain(write({ [DOC]: doc(), [YML]: EXAMPLES.replace("result.total", "result.totl") }));
    assert.ok(errors.some((e) => /column Total \(result\.totl\) matches no field/.test(e)), JSON.stringify(errors));
  });

  test("rule without examples in a document with examples", () => {
    expectOne({ [DOC]: doc({ "001-001": TABLE_1, "001-002": "" }), [YML]: EXAMPLES }, "rule 001-002 has no examples");
  });

  test("stale table", () => {
    expectOne({ [DOC]: doc({ "001-001": TABLE_1.replace("1.00", "2.00") }), [YML]: EXAMPLES }, "out of date; run pnpm domain:render");
  });

  test("missing table", () => {
    expectOne({ [DOC]: doc({ "001-001": "" }), [YML]: EXAMPLES }, "table of 001-001 is missing");
  });

  test("table under the wrong rule", () => {
    const yml = `${EXAMPLES}001-002:\n  examples:\n    - { input: {}, result: {} }\n`;
    const errors = checkDomain(write({ [DOC]: doc({ "001-001": "", "001-002": TABLE_1 }), [YML]: yml }));
    assert.ok(errors.some((e) => /table of 001-001 is under 001-002/.test(e)), JSON.stringify(errors));
  });

  test("start marker without end marker", () => {
    expectOne({ [DOC]: doc({ "001-001": TABLE_1.replace("<!-- examples:end -->", "") }), [YML]: EXAMPLES }, "has no end marker");
  });
});

describe("domain:render", () => {
  test("adds, updates and removes tables, then is up to date", () => {
    const yml = `${EXAMPLES}001-003:\n  examples:\n    - { input: { a: 1 }, result: { b: 2 } }\n`;
    const dir = write({
      [DOC]: doc({ "001-001": TABLE_1.replace("1.00", "2.00"), "001-002": TABLE_1.replace("001-001", "001-002"), "001-003": "" }),
      [YML]: yml,
    });
    const first = renderDomain(dir);
    assert.deepEqual(first.errors, []);
    assert.deepEqual(first.updated[0].changes, [
      "table of 001-001 is out of date",
      "001-002 has a table but no examples",
      "table of 001-003 is missing",
    ]);
    const text = readFileSync(join(dir, DOC), "utf8");
    assert.match(text, /\| R\$ 1\.00 \|/);
    assert.doesNotMatch(text, /rule=001-002/);
    assert.match(text, /### 001-002 — A rule\n\nProse\.\n\n### 001-003/);
    assert.match(text, /\| Input \| Result \|\n\|---\|---\|\n\| `\{ a: 1 \}` \| `\{ b: 2 \}` \|\n<!-- examples:end -->\n$/);
    assert.deepEqual(renderDomain(dir).updated, []);
  });

  test("writes nothing when an examples file is invalid", () => {
    const dir = write({ [DOC]: doc({ "001-001": "" }), [YML]: "001-001: [unclosed\n" });
    const result = renderDomain(dir);
    assert.equal(result.errors.length, 1);
    assert.equal(readFileSync(join(dir, DOC), "utf8"), doc({ "001-001": "" }));
  });
});

describe("formats", () => {
  test("cents, kg and lines", () => {
    assert.equal(formatValue(9999, "cents"), "R$ 99.99");
    assert.equal(formatValue(18900, "cents"), "R$ 189.00");
    assert.equal(formatValue(1500, "kg"), "1.5 kg");
    assert.equal(formatValue(1000, "kg"), "1 kg");
    assert.equal(formatValue([{ grams: 500, bags: 1 }, { grams: 250, bags: 2 }], "lines"), "1 × 500 g + 2 × 250 g");
  });

  test("strings as written, missing values as a dash", () => {
    assert.equal(formatValue("In-store pickup", "cents"), "In-store pickup");
    assert.equal(formatValue(undefined, "cents"), "—");
  });

  test("pipes are escaped", () => {
    const lines = tableLines({ columns: [{ label: "A|B", path: "result.x" }], examples: [{ input: {}, result: { x: "c|d" } }] });
    assert.deepEqual(lines, ["| A\\|B |", "|---|", "| c\\|d |"]);
  });
});
