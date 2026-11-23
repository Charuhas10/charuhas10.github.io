import { ABOUT, EXPERIENCE, PROJECTS, SKILLS } from "../config/content.js";
import { PANELS, PANEL_IDS } from "../config/panelRegistry.js";
import { SITE, SOCIALS } from "../config/site.js";

/**
 * Terminal command engine. Pure: `runCommand` returns what to print plus an optional action
 * for the UI to perform (open/close a window, clear the screen). No DOM, no React.
 *
 * Output lines are plain strings, or `{ text, href }` for links. Nothing is ever rendered as HTML.
 */

const link = (text, href) => ({ text, href });
const blank = "";

const openTarget = (name) => PANEL_IDS.find((id) => id === name || id.startsWith(name));

const COMMANDS = [
  {
    name: "help",
    description: "show this list",
    run: () => [
      "Here's what you can type:",
      blank,
      ...COMMANDS.filter((c) => !c.hidden).map(
        (c) => `  ${c.usage ?? c.name}`.padEnd(18) + c.description
      ),
      blank,
      "Tip: Tab completes, ↑ / ↓ scroll through what you've typed.",
    ],
  },
  {
    name: "about",
    aliases: ["whoami"],
    description: "a few lines about me",
    run: () => ABOUT.flatMap((p, i) => (i ? [blank, p] : [p])),
  },
  {
    name: "work",
    aliases: ["projects"],
    description: "projects I've built",
    run: () =>
      PROJECTS.flatMap((p) => [
        `${p.title}: ${p.description}`,
        ...[p.live && link(`  live: ${p.live}`, p.live), p.github && link(`  code: ${p.github}`, p.github)].filter(
          Boolean
        ),
      ]),
  },
  {
    name: "experience",
    aliases: ["exp", "jobs"],
    description: "where I've worked",
    run: () => EXPERIENCE.map((e) => `${e.period.padEnd(22)}${e.role}, ${e.company}`),
  },
  {
    name: "skills",
    description: "languages and tools I use",
    run: () => SKILLS.map((g) => `${`${g.label}:`.padEnd(24)}${g.items.map((s) => s.name).join(", ")}`),
  },
  {
    name: "contact",
    description: "how to reach me",
    run: () => {
      const rows = [
        ["email", SITE.email, `mailto:${SITE.email}`],
        ...SOCIALS.map((s) => [s.label.toLowerCase(), s.href, s.href]),
      ];
      const width = Math.max(...rows.map(([label]) => label.length)) + 2;
      return rows.map(([label, value, href]) => link(`${label.padEnd(width)}${value}`, href));
    },
  },
  {
    name: "resume",
    aliases: ["cv"],
    description: "get my resume (PDF)",
    run: () => [link(`Open ${SITE.resume.href}`, SITE.resume.href)],
  },
  {
    name: "ls",
    description: "list the windows you can open",
    run: () => PANELS.map((p) => `  ${p.id.padEnd(12)}${p.title}`),
  },
  {
    name: "open",
    usage: "open <name>",
    description: "open a window, e.g. open work",
    run: (args) => {
      const name = (args[0] ?? "").toLowerCase();
      if (!name) return ["Open what? Try 'open work'. Type 'ls' to see every window."];
      const id = openTarget(name);
      if (!id) return [`There's no window called '${name}'. Type 'ls' to see them all.`];
      return { lines: [`Opening ${id}...`], action: { type: "open", id } };
    },
  },
  {
    name: "echo",
    usage: "echo <text>",
    description: "print something back",
    run: (args) => [args.join(" ")],
  },
  {
    name: "date",
    description: "today's date and time",
    run: (_args, ctx) => [ctx.now().toString()],
  },
  {
    name: "history",
    description: "what you've typed so far",
    run: (_args, ctx) => ctx.history.map((h, i) => `${String(i + 1).padStart(3)}  ${h}`),
  },
  {
    name: "clear",
    description: "clear the screen",
    run: () => ({ lines: [], action: { type: "clear" } }),
  },
  {
    name: "exit",
    description: "close the terminal",
    run: () => ({ lines: ["Bye!"], action: { type: "close" } }),
  },
  // Little extras. Not listed in `help`, so they stay a surprise.
  {
    name: "coffee",
    hidden: true,
    run: () => ["Brewing... done. That's coffee number three today."],
  },
  {
    name: "sudo",
    hidden: true,
    run: () => ["Nice try. You don't have root on this machine."],
  },
  {
    name: "hire",
    hidden: true,
    run: () => ["Good call. Type 'contact' and drop me an email."],
  },
];

const BY_NAME = new Map(
  COMMANDS.flatMap((c) => [c.name, ...(c.aliases ?? [])].map((n) => [n, c]))
);

/** Names offered by Tab completion (visible commands only). */
const COMMAND_NAMES = COMMANDS.filter((c) => !c.hidden).map((c) => c.name);

export const WELCOME = [
  `${SITE.shortName} OS terminal`,
  "Type 'help' to see what you can do.",
];

/**
 * @param {string} input raw text from the prompt
 * @param {{ history: string[], now?: () => Date }} ctx
 * @returns {{ lines: Array<string | { text: string, href: string }>, action?: { type: "open" | "close" | "clear", id?: string } }}
 */
export function runCommand(input, { history, now = () => new Date() }) {
  const [rawName = "", ...args] = input.trim().split(/\s+/);
  const name = rawName.toLowerCase();
  if (!name) return { lines: [] };

  const command = BY_NAME.get(name);
  if (!command) {
    return { lines: [`Unknown command: ${rawName}. Type 'help' to see what's available.`] };
  }
  const result = command.run(args, { history, now });
  return Array.isArray(result) ? { lines: result } : result;
}

/**
 * Tab completion: completes the command name, or the window name after `open `.
 * Returns the input unchanged when there is no single match.
 */
export function complete(input) {
  const match = /^(\s*)(\S*)$/.exec(input);
  if (match) {
    const hits = COMMAND_NAMES.filter((n) => n.startsWith(match[2].toLowerCase()));
    return hits.length === 1 && match[2] ? `${match[1]}${hits[0]} ` : input;
  }
  const open = /^(\s*open\s+)(\S*)$/i.exec(input);
  if (open) {
    const hits = PANEL_IDS.filter((id) => id.startsWith(open[2].toLowerCase()));
    return hits.length === 1 ? `${open[1]}${hits[0]}` : input;
  }
  return input;
}
