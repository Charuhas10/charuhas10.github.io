/**
 * Open windows are mirrored into the query string as bare keys, e.g. `/?about&work`
 * (the based.gg pattern). Query params that aren't window ids (utm_*, etc.) are kept as-is.
 */

function decodeKey(part) {
  const raw = part.split("=")[0];
  try {
    return decodeURIComponent(raw).trim().toLowerCase();
  } catch {
    return raw.trim().toLowerCase();
  }
}

function splitSearch(search) {
  return search.replace(/^\?/, "").split("&").filter(Boolean);
}

/**
 * @param {string} search location.search
 * @param {Iterable<string>} validIds known window ids
 * @returns {string[]} unique valid ids in URL order
 */
export function parseOpenIds(search, validIds) {
  const valid = new Set(validIds);
  const ids = [];
  for (const part of splitSearch(search)) {
    const key = decodeKey(part);
    if (valid.has(key) && !ids.includes(key)) ids.push(key);
  }
  return ids;
}

/**
 * @param {string} search current location.search
 * @param {string[]} openIds ids to write, in order
 * @param {Iterable<string>} validIds known window ids
 * @returns {string} new search string ('' or '?...')
 */
export function serializeSearch(search, openIds, validIds) {
  const valid = new Set(validIds);
  const kept = splitSearch(search).filter((part) => !valid.has(decodeKey(part)));
  const parts = [...kept, ...openIds.map(encodeURIComponent)];
  return parts.length ? `?${parts.join("&")}` : "";
}
