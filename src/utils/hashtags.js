const normalize = value => String(value).normalize("NFC").toLowerCase();

export function getHashtags(post) {
  const inlineTags = String(post.content || "").match(/#[\p{L}\p{M}\p{N}_]+/gu) || [];
  return [...new Set([...(post.hashtags || []), ...inlineTags]
    .map(tag => normalize(tag).replace(/^#/, ""))
    .filter(Boolean))];
}

export function matchesPostSearch(post, searchText) {
  const query = normalize(searchText).trim();
  if (!query) return true;
  const tags = getHashtags(post);
  if (query.startsWith("#")) {
    return tags.includes(query.slice(1));
  }
  return normalize(post.author || "").includes(query)
    || normalize(post.content || "").includes(query)
    || tags.some(tag => tag.includes(query));
}
