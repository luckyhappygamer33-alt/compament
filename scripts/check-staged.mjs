import { execFileSync } from "node:child_process";
import ts from "typescript";

const YELLOW = "\x1b[33m";
const RED = "\x1b[31m";
const RESET = "\x1b[0m";

const files = execFileSync("git", [
  "diff",
  "--cached",
  "--name-only",
  "--diff-filter=ACMR",
  "-z",
])
  .toString("utf8")
  .split("\0")
  .filter((file) => /\.(ts|tsx|js|jsx|mjs|cjs|mts|cts)$/.test(file));

let errors = 0;

for (const file of files) {
  const source = execFileSync("git", ["show", `:${file}`], {
    encoding: "utf8",
  });

  const syntaxTree = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
  );

  function checkNode(node) {
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      ts.isIdentifier(node.expression.expression) &&
      node.expression.expression.text === "console" &&
      node.expression.name.text === "log"
    ) {
      const line =
        syntaxTree.getLineAndCharacterOfPosition(node.getStart()).line + 1;
      console.error(
        `${RED}ERROR: ${file}:${line} contains console.log()${RESET}`,
      );
      errors++;
    }

    ts.forEachChild(node, checkNode);
  }

  checkNode(syntaxTree);

  // Warn about long consecutive // comment sections
  const lines = source.split(/\r?\n/);
  let commentStart = 0;
  let commentCount = 0;

  for (let i = 0; i <= lines.length; i++) {
    if (i < lines.length && /^\s*\/\//.test(lines[i])) {
      if (commentCount === 0) commentStart = i + 1;
      commentCount++;
    } else {
      if (commentCount >= 6) {
        console.warn(
          `${YELLOW}WARNING: ${file}:${commentStart} has ${commentCount} consecutive comment lines${RESET}`,
        );
      }

      commentCount = 0;
    }
  }

  // Warn about large /* ... */ comment blocks
  for (const match of source.matchAll(/\/\*[\s\S]*?\*\//g)) {
    const length = match[0].split(/\r?\n/).length;

    if (length >= 8) {
      const line = source.slice(0, match.index).split(/\r?\n/).length;

      console.warn(
        `${YELLOW}WARNING: ${file}:${line} has a ${length}-line comment block${RESET}`,
      );
    }
  }
  if (errors > 0) {
    console.error(
      `${RED}\nCommit rejected: ${errors} console.log() call(s) found.${RESET}`,
    );
    process.exit(1);
  }
}

process.stdout.write("Pre-commit checks passed.\n");
