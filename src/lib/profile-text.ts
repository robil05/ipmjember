export function splitParagraphs(text: string | null | undefined) {
  // Preserve paragraph breaks from the editor and split long blocks at sentence boundaries.
  return (text ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .flatMap((line) => {
      if (line.length < 320 && !line.includes("IPM Jember:")) return [line];
      const sentences = line.split(/(?<=[.!?])\s+(?=[A-Z])/);
      return sentences.reduce<string[]>((paragraphs, sentence) => {
        const last = paragraphs.length - 1;
        if (last < 0 || sentence.startsWith("IPM Jember:") ||
          (paragraphs[last].length > 80 && paragraphs[last].length + sentence.length > 320)) {
          paragraphs.push(sentence);
        } else {
          paragraphs[last] += " " + sentence;
        }
        return paragraphs;
      }, []);
    });
}
