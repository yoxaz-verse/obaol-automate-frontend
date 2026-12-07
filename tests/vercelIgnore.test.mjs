import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";

const runGit = (args) =>
  spawnSync("git", args, {
    cwd: new URL("..", import.meta.url),
    encoding: "utf8",
  });

test("Vercel ignore rules never exclude application source", () => {
  const ignoredSource = runGit([
    "ls-files",
    "-ci",
    "--exclude-from=.vercelignore",
    "src",
  ]);
  assert.equal(ignoredSource.status, 0, ignoredSource.stderr);

  assert.equal(
    ignoredSource.stdout.trim(),
    "",
    `Application source excluded by .vercelignore:\n${ignoredSource.stdout}`
  );
});
