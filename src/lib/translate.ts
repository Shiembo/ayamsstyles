const shields = ["AYAMSSTYLES", "ayamsstyles", "AYAMS", "Toghu", "toghu", "Lagos", "Cameroon", "Cameroun", "Instagram", "TikTok"];

function shield(text: string) {
  const tokens: string[] = [];
  const safe = shields.reduce((current, word) => {
    return current.replaceAll(word, () => {
      const token = `ZX${tokens.length}XZ`;
      tokens.push(word);
      return token;
    });
  }, text);
  return { safe, tokens };
}

function restore(text: string, tokens: string[]) {
  return tokens.reduce((current, word, index) => current.replaceAll(`ZX${index}XZ`, word), text);
}

function decode(text: string) {
  return text
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function pieces(text: string) {
  const paragraphs = text.split(/\n\n/);
  return paragraphs.map((paragraph) => {
    if (paragraph.length <= 400) return [paragraph];
    const sentences = paragraph.split(/(?<=[.!?])\s+/);
    const groups: string[] = [];
    let buffer = "";
    for (const sentence of sentences) {
      const next = buffer ? `${buffer} ${sentence}` : sentence;
      if (next.length > 400 && buffer) {
        groups.push(buffer);
        buffer = sentence;
      } else {
        buffer = next;
      }
    }
    if (buffer) groups.push(buffer);
    return groups;
  });
}

async function translatePiece(text: string) {
  const { safe, tokens } = shield(text);
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(safe)}&langpair=en|fr`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("French could not be written just now.");
  const body = (await response.json()) as { responseData?: { translatedText?: string }; responseStatus?: number };
  const translated = body.responseData?.translatedText?.trim() ?? "";
  if (!translated || /MYMEMORY WARNING/i.test(translated) || body.responseStatus !== 200) {
    throw new Error("French could not be written just now.");
  }
  return restore(decode(translated), tokens);
}

export async function translateToFrench(text: string) {
  const trimmed = text.trim();
  if (!trimmed) return "";
  const groups = pieces(text);
  const translated = [];
  for (const group of groups) {
    const lines = [];
    for (const piece of group) {
      lines.push(piece.trim() ? await translatePiece(piece) : piece);
    }
    translated.push(lines.join(" "));
  }
  return translated.join("\n\n");
}

export async function translateMany(texts: string[]) {
  const results: string[] = [];
  for (const text of texts) results.push(await translateToFrench(text));
  return results;
}
