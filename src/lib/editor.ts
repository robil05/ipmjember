export function writingStats(text: string) {
  const words = text.split(/\s+/).filter(word => /[\p{L}\p{N}]/u.test(word)).length;
  return { words, minutes: Math.ceil(words / 200) };
}

export function normalizeTags(tags: string) {
  const seen = new Set<string>();
  return tags.split(",").map(tag=>tag.trim()).filter(tag=>{
    const key = tag.toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).join(", ");
}

export function formatSelection(snippet: string, selected: string) {
  if (!selected.trim()) return snippet;
  if (snippet.startsWith("**")) return "**"+selected+"**";
  if (snippet.startsWith("*")) return "*"+selected+"*";
  const prefix = snippet.trim().split(" ")[0];
  return "\n"+selected.trim().split("\n").map(line=>prefix+" "+line).join("\n")+"\n";
}
