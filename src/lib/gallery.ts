export function youtubeIds(text: string) {
  const ids = new Set<string>();
  for (const match of text.matchAll(/https?:\/\/(?:www\.|m\.)?(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})(?![\w-])/gi)) {
    ids.add(match[1]);
  }
  return [...ids];
}
