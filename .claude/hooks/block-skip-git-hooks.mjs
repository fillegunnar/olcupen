import { readFileSync } from "node:fs";

const input = JSON.parse(readFileSync(0, "utf8"));
const command = input?.tool_input?.command ?? "";

const withoutHeredocs = command.replace(
  /<<-?\s*(['"]?)(\w+)\1[^\n]*\n[\s\S]*?\n\s*\2(?=\s|$)/g,
  " ",
);
const withoutQuotes = withoutHeredocs.replace(
  /'[^']*'|"(?:\\.|[^"\\])*"/g,
  " ",
);
const segments = withoutQuotes.split(/;|&&|\|\||\||\n|\$\(|`/);

function skipsHooks(tokens) {
  const gitIndex = tokens.indexOf("git");
  if (gitIndex === -1) return null;
  const args = tokens.slice(gitIndex + 1);

  if (args.includes("--no-verify")) return "--no-verify";

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "-c" && /^core\.hookspath=/i.test(args[i + 1] ?? "")) {
      return "-c core.hooksPath";
    }
  }

  let sub;
  for (let i = 0; i < args.length; i++) {
    if (
      ["-C", "-c", "--git-dir", "--work-tree", "--namespace"].includes(args[i])
    ) {
      i++;
    } else if (!args[i].startsWith("-")) {
      sub = args[i];
      break;
    }
  }
  if (sub === "commit" && args.some((a) => /^-[a-zA-Z]*n[a-zA-Z]*$/.test(a))) {
    return "git commit -n";
  }
  if (sub === "config") {
    const keyIndex = args.findIndex((a) => /^core\.hookspath$/i.test(a));
    if (keyIndex !== -1) {
      const value = args[keyIndex + 1];
      if (value !== ".githooks") return "changing core.hooksPath";
    }
  }
  return null;
}

for (const segment of segments) {
  const reason = skipsHooks(segment.trim().split(/\s+/));
  if (reason) {
    process.stderr.write(
      `Blocked: ${reason} skips this repo's git hooks, which AI agents may not do. ` +
        "Fix the errors the hook reports and try again. If you can't fix them, " +
        "stop and ask the user how to proceed.\n",
    );
    process.exit(2);
  }
}
