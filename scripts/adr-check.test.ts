import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, test } from "node:test";
import { checkAdrResults, checkAdrs, formatResults, summarize } from "./adr-check.ts";

const dirs: string[] = [];
after(() => {
  for (const dir of dirs) rmSync(dir, { recursive: true, force: true });
});

interface Fields {
  id?: string;
  title?: string;
  status?: string;
  date?: string;
  supersedes?: string;
  superseded_by?: string;
  tags?: string;
}

function adr(fields: Fields = {}, omit: string[] = []): string {
  const all: Record<string, string> = {
    id: "ADR-001",
    title: "A decision",
    status: "accepted",
    date: "2026-12-21",
    supersedes: "[]",
    superseded_by: "null",
    tags: "[process]",
    ...fields,
  };
  const lines = Object.entries(all)
    .filter(([key]) => !omit.includes(key))
    .map(([key, value]) => `${key}: ${value}`);
  return `---\n${lines.join("\n")}\n---\n\n# Body\n`;
}

function write(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), "adr-check-"));
  dirs.push(dir);
  for (const [name, content] of Object.entries(files)) writeFileSync(join(dir, name), content);
  return dir;
}

function check(files: Record<string, string>): string[] {
  return checkAdrs(write(files));
}

function expectOne(files: Record<string, string>, fragment: string) {
  const errors = check(files);
  assert.equal(errors.length, 1, `expected one error, got: ${JSON.stringify(errors)}`);
  assert.match(errors[0], new RegExp(fragment));
}

const FILE = "2026-12-21-001-a-decision.md";

describe("adr:check", () => {
  test("passes on valid ADRs and ignores other files", () => {
    assert.deepEqual(
      check({
        [FILE]: adr(),
        "Template.md": adr({ id: "ADR-NNN" }),
        "Planned.md": "# Plan\n",
        "notes.txt": "not markdown",
      }),
      [],
    );
  });

  test("passes on the repository's own ADRs", () => {
    assert.deepEqual(checkAdrs("docs/adr"), []);
  });

  test("ADR id in a file whose name does not match", () => {
    expectOne({ "decision.md": adr() }, "file name does not match");
  });

  test("missing front matter", () => {
    expectOne({ [FILE]: "# No front matter\n" }, "front matter is missing");
  });

  test("invalid YAML", () => {
    expectOne({ [FILE]: "---\nid: [unclosed\n---\n" }, "not valid YAML");
  });

  test("missing required field", () => {
    expectOne({ [FILE]: adr({}, ["tags"]) }, "missing field\\(s\\): tags");
  });

  test("unknown status", () => {
    expectOne({ [FILE]: adr({ status: "done" }) }, "status must be one of");
  });

  test("invalid date", () => {
    expectOne({ "2026-02-30-001-a-decision.md": adr({ date: "2026-02-30" }) }, "valid YYYY-MM-DD");
  });

  test("date differs from file name", () => {
    expectOne({ [FILE]: adr({ date: "2026-12-22" }) }, "differs from the date");
  });

  test("id differs from file number", () => {
    expectOne({ [FILE]: adr({ id: "ADR-002" }) }, "does not match the number");
  });

  test("two ADRs share a number", () => {
    expectOne(
      { [FILE]: adr(), "2026-12-21-001-another-decision.md": adr() },
      "also used by",
    );
  });

  test("supersedes an ADR that does not exist", () => {
    expectOne({ [FILE]: adr({ status: "proposed", supersedes: "[ADR-009]" }) }, "ADR-009, which does not exist");
  });

  test("superseded_by an ADR that does not exist", () => {
    const errors = check({ [FILE]: adr({ status: "superseded", superseded_by: "ADR-009" }) });
    assert.ok(errors.some((e) => /ADR-009, which does not exist/.test(e)), JSON.stringify(errors));
  });

  test("superseded without superseded_by", () => {
    expectOne({ [FILE]: adr({ status: "superseded" }) }, "superseded_by is empty");
  });

  test("superseded_by set but status is not superseded", () => {
    expectOne(
      {
        [FILE]: adr({ superseded_by: "ADR-002" }),
        "2026-12-22-002-new.md": adr({ id: "ADR-002", date: "2026-12-22", status: "deprecated", supersedes: "[ADR-001]" }),
      },
      "status is accepted, not superseded",
    );
  });

  test("superseded_by names an ADR that does not list it back", () => {
    expectOne(
      {
        [FILE]: adr({ status: "superseded", superseded_by: "ADR-002" }),
        "2026-12-22-002-new.md": adr({ id: "ADR-002", date: "2026-12-22" }),
      },
      "does not list ADR-001 in supersedes",
    );
  });

  for (const status of ["draft", "proposed", "rejected"]) {
    test(`superseded_by names a ${status} ADR`, () => {
      expectOne(
        {
          [FILE]: adr({ status: "superseded", superseded_by: "ADR-002" }),
          "2026-12-22-002-new.md": adr({ id: "ADR-002", date: "2026-12-22", status, supersedes: "[ADR-001]" }),
        },
        `superseded_by ADR-002, which is ${status}`,
      );
    });
  }

  test("superseded_by names a deprecated ADR", () => {
    assert.deepEqual(
      check({
        [FILE]: adr({ status: "superseded", superseded_by: "ADR-002" }),
        "2026-12-22-002-new.md": adr({ id: "ADR-002", date: "2026-12-22", status: "deprecated", supersedes: "[ADR-001]" }),
      }),
      [],
    );
  });

  test("lists its own ID in supersedes", () => {
    const errors = check({ [FILE]: adr({ status: "proposed", supersedes: "[ADR-001]" }) });
    assert.ok(errors.some((e) => /its own ID/.test(e)), JSON.stringify(errors));
  });

  test("lists its own ID in superseded_by", () => {
    const errors = check({ [FILE]: adr({ status: "superseded", superseded_by: "ADR-001" }) });
    assert.ok(errors.some((e) => /its own ID/.test(e)), JSON.stringify(errors));
  });

  test("accepted ADR supersedes one not marked superseded", () => {
    expectOne(
      {
        [FILE]: adr(),
        "2026-12-22-002-new.md": adr({ id: "ADR-002", date: "2026-12-22", supersedes: "[ADR-001]" }),
      },
      "is not marked superseded by ADR-002",
    );
  });

  test("a proposed replacement leaves the old ADR as it is", () => {
    assert.deepEqual(
      check({
        [FILE]: adr(),
        "2026-12-22-002-new.md": adr({ id: "ADR-002", date: "2026-12-22", status: "proposed", supersedes: "[ADR-001]" }),
      }),
      [],
    );
  });

  test("a complete replacement passes", () => {
    assert.deepEqual(
      check({
        [FILE]: adr({ status: "superseded", superseded_by: "ADR-002" }),
        "2026-12-22-002-new.md": adr({ id: "ADR-002", date: "2026-12-22", supersedes: "[ADR-001]" }),
      }),
      [],
    );
  });
});

describe("adr:check output", () => {
  test("one result per ADR with date, number, title and its own errors", () => {
    const results = checkAdrResults(
      write({
        [FILE]: adr(),
        "2026-12-22-002-new.md": adr({ id: "ADR-002", date: "2026-12-22", status: "done", title: "New one" }),
        "Template.md": adr({ id: "ADR-NNN" }),
      }),
    );
    assert.deepEqual(
      results.map(({ date, number, title, errors }) => ({ date, number, title, errors: errors.length })),
      [
        { date: "2026-12-21", number: "ADR-001", title: "A decision", errors: 0 },
        { date: "2026-12-22", number: "ADR-002", title: "New one", errors: 1 },
      ],
    );
  });

  test("falls back to the file name when there is no title", () => {
    const [result] = checkAdrResults(write({ [FILE]: "# No front matter\n" }));
    assert.equal(result.title, FILE);
  });

  test("a passing ADR is one line; a failing one lists its file and problems", () => {
    const lines = formatResults([
      { file: FILE, date: "2026-12-21", number: "ADR-001", title: "A decision", errors: [] },
      { file: "2026-12-22-002-new.md", date: "2026-12-22", number: "ADR-002", title: "New", errors: ["status bad"] },
    ]);
    assert.deepEqual(lines, [
      "  ✓ 2026-12-21    ADR-001    A decision",
      "  ✗ 2026-12-22    ADR-002    New",
      "      2026-12-22-002-new.md",
      "      status bad",
    ]);
  });

  test("the closing sentence counts passing and failing ADRs", () => {
    const ok = { file: FILE, date: "2026-12-21", number: "ADR-001", title: "A", errors: [] };
    const bad = { ...ok, errors: ["x", "y"] };
    assert.equal(summarize([], "d"), "  No ADRs found in d.");
    assert.equal(summarize([ok], "d"), "  The only ADR in d passes every check.");
    assert.equal(summarize([ok, ok], "d"), "  All 2 ADRs in d pass every check.");
    assert.equal(summarize([ok, bad], "d"), "  1 of 2 ADRs in d has problems (2 problems in total).");
    assert.equal(summarize([bad, bad], "d"), "  2 of 2 ADRs in d have problems (4 problems in total).");
  });
});
