const pad = (n, len = 2) => String(Math.abs(n)).padStart(len, "0");

/** "GMT+05:30" from a Date's timezone offset (getTimezoneOffset is minutes *behind* UTC). */
export function formatGmtOffset(date) {
  const minutes = -date.getTimezoneOffset();
  const sign = minutes < 0 ? "-" : "+";
  return `GMT${sign}${pad(Math.trunc(minutes / 60))}:${pad(minutes % 60)}`;
}

/** "2611231805" = YYMMDDHHmm in local time. */
export function formatStamp(date) {
  return [
    date.getFullYear() % 100,
    date.getMonth() + 1,
    date.getDate(),
    date.getHours(),
    date.getMinutes(),
  ]
    .map((n) => pad(n))
    .join("");
}

const randomInt = (random, min, max) => Math.floor(random() * (max - min + 1)) + min;

/**
 * BIOS-style boot text. Pure: pass `now` and `random` for deterministic output.
 * Empty strings are blank spacer lines.
 *
 * @param {{ now?: Date, random?: () => number }} [deps]
 * @returns {string[]}
 */
export function bootLines({ now = new Date(), random = Math.random } = {}) {
  return [
    "Charuhas OS v2.0",
    `(C) ${now.getFullYear()} Charuhas Reddy Balam`,
    "",
    `Build ${randomInt(random, 1000, 9999)} · ${formatStamp(now)} ${formatGmtOffset(now)}`,
    "",
    "CPU : running on coffee",
    `Memory check : ${randomInt(random, 100000, 999999)}K OK`,
    "Loading : about, work, experience, skills, press",
  ];
}
