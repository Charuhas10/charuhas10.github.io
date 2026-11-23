/**
 * Pixel-art icons drawn from 16×16 text maps.
 *   '#' → currentColor (outline / ink)
 *   'o' → var(--icon-fill) (paper / highlight)
 *   '.' → transparent
 * Each map is converted to merged horizontal runs once, at module load.
 */

const MAPS = {
  document: [
    "...#########....",
    "...#ooooooo##...",
    "...#ooooooo#o#..",
    "...#ooooooo####.",
    "...#oooooooooo#.",
    "...#o######ooo#.",
    "...#oooooooooo#.",
    "...#o########o#.",
    "...#oooooooooo#.",
    "...#o#######oo#.",
    "...#oooooooooo#.",
    "...#o########o#.",
    "...#oooooooooo#.",
    "...#o#####oooo#.",
    "...#oooooooooo#.",
    "...############.",
  ],
  folder: [
    "................",
    "................",
    ".#####..........",
    "#ooooo#.........",
    "#oooooo########.",
    "#oooooooooooooo#",
    "################",
    "#oooooooooooooo#",
    "#oooooooooooooo#",
    "#oooooooooooooo#",
    "#oooooooooooooo#",
    "#oooooooooooooo#",
    "#oooooooooooooo#",
    "#oooooooooooooo#",
    "################",
    "................",
  ],
  terminal: [
    "################",
    "#oooooooooooooo#",
    "################",
    "################",
    "##o#############",
    "###o############",
    "####o###########",
    "###o############",
    "##o#############",
    "################",
    "#####oooooo#####",
    "################",
    "##oooooooo######",
    "################",
    "################",
    "................",
  ],
  chip: [
    "....#.#.#.#.....",
    "..############..",
    "..#oooooooooo#..",
    "###oooooooooo###",
    "..#oo######oo#..",
    "###oo#oooo#oo###",
    "..#oo#oooo#oo#..",
    "###oo#oooo#oo###",
    "..#oo#oooo#oo#..",
    "###oo######oo###",
    "..#oooooooooo#..",
    "###oooooooooo###",
    "..#oooooooooo#..",
    "..############..",
    "....#.#.#.#.....",
    "................",
  ],
  floppy: [
    "##############..",
    "#oo########oo##.",
    "#oo##oo####oo#o#",
    "#oo##oo####oo#o#",
    "#oo########oo#o#",
    "#oooooooooooooo#",
    "#oooooooooooooo#",
    "#o############o#",
    "#o#oooooooooo#o#",
    "#o#o#######oo#o#",
    "#o#oooooooooo#o#",
    "#o#o#####oooo#o#",
    "#o#oooooooooo#o#",
    "#o#oooooooooo#o#",
    "################",
    "................",
  ],
  newspaper: [
    "................",
    "###############.",
    "#ooooooooooooo#.",
    "#o###########o#.",
    "#ooooooooooooo#.",
    "#o#####o#####o#.",
    "#o#ooo#ooooooo#.",
    "#o#ooo#o#####o#.",
    "#o#ooo#ooooooo#.",
    "#o#####o#####o#.",
    "#ooooooooooooo#.",
    "#o###########o#.",
    "#ooooooooooooo#.",
    "#o#########ooo#.",
    "###############.",
    "................",
  ],
  envelope: [
    "................",
    "................",
    "################",
    "##oooooooooooo##",
    "#o#oooooooooo#o#",
    "#oo#oooooooo#oo#",
    "#ooo#oooooo#ooo#",
    "#oooo#oooo#oooo#",
    "#ooooo####ooooo#",
    "#oooooooooooooo#",
    "#oooooooooooooo#",
    "#oooooooooooooo#",
    "#oooooooooooooo#",
    "################",
    "................",
    "................",
  ],
  briefcase: [
    "................",
    "................",
    ".....######.....",
    "....#oooooo#....",
    "....#o####o#....",
    "################",
    "#oooooooooooooo#",
    "#oooooooooooooo#",
    "#oooooo##oooooo#",
    "#######oo#######",
    "#oooooo##oooooo#",
    "#oooooooooooooo#",
    "#oooooooooooooo#",
    "#oooooooooooooo#",
    "################",
    "................",
  ],
  monitor: [
    "..############..",
    "..#oooooooooo#..",
    "..#o########o#..",
    "..#o#o######o#..",
    "..#o#oo#####o#..",
    "..#o########o#..",
    "..#o########o#..",
    "..#oooooooooo#..",
    "..############..",
    ".....######.....",
    "...##########...",
    "..#oooooooooo#..",
    "..#oo#ooooooo#..",
    "..#oooooooooo#..",
    "..############..",
    "................",
  ],
};

const INK_STYLE = { fill: "currentColor" };
const FILL_STYLE = { fill: "var(--icon-fill, #fff)" };

function toRuns(rows) {
  const runs = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let end = x + 1;
      while (end < row.length && row[end] === ch) end += 1;
      if (ch !== ".") runs.push({ x, y, w: end - x, ink: ch === "#" });
      x = end;
    }
  });
  return runs;
}

function createIcon(name, rows) {
  const runs = toRuns(rows);
  function PixelIcon({ size = 16, className }) {
    return (
      <svg
        className={className}
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        aria-hidden="true"
        focusable="false"
      >
        {runs.map((r) => (
          <rect
            key={`${r.x}-${r.y}`}
            x={r.x}
            y={r.y}
            width={r.w}
            height={1}
            style={r.ink ? INK_STYLE : FILL_STYLE}
          />
        ))}
      </svg>
    );
  }
  PixelIcon.displayName = `PixelIcon(${name})`;
  return PixelIcon;
}

export const DocumentIcon = createIcon("document", MAPS.document);
export const FolderIcon = createIcon("folder", MAPS.folder);
export const TerminalIcon = createIcon("terminal", MAPS.terminal);
export const ChipIcon = createIcon("chip", MAPS.chip);
export const FloppyIcon = createIcon("floppy", MAPS.floppy);
export const NewspaperIcon = createIcon("newspaper", MAPS.newspaper);
export const EnvelopeIcon = createIcon("envelope", MAPS.envelope);
export const BriefcaseIcon = createIcon("briefcase", MAPS.briefcase);
export const MonitorIcon = createIcon("monitor", MAPS.monitor);
