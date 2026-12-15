export type SanitizedEmailResult = {
  srcDoc: string;
  hasRemoteImages: boolean;
  extractedLinks: string[];
};

const DANGEROUS_TAGS = [
  'script',
  'iframe',
  'object',
  'embed',
  'applet',
  'form',
  'base',
  'link',
  'noscript',
  'svg',
  'math',
];

const DANGEROUS_URI_PATTERN = /^\s*(javascript|vbscript|data:text\/html|file):/i;

export function extractSafeLinks(htmlParts: string[], plainText?: string): string[] {
  const found = new Set<string>();
  const urlRegex = /https?:\/\/[^\s"'<>)\]]+/gi;

  for (const part of htmlParts) {
    const matches = part.match(urlRegex) ?? [];
    for (const raw of matches) {
      const cleaned = raw.replace(/[.,;:!?]+$/, '');
      if (/^https?:\/\//i.test(cleaned)) {
        found.add(cleaned);
      }
    }
  }

  if (plainText) {
    const matches = plainText.match(urlRegex) ?? [];
    for (const raw of matches) {
      const cleaned = raw.replace(/[.,;:!?]+$/, '');
      if (/^https?:\/\//i.test(cleaned)) {
        found.add(cleaned);
      }
    }
  }

  return Array.from(found).slice(0, 40);
}

/**
 * Pure string/regex + structural sanitizer that works identically in Node unit tests and browser.
 * Removes scripts, active elements, event attributes, dangerous URI schemes, meta refresh,
 * and blocks remote images by default.
 */
export function sanitizeEmailHtml(
  htmlParts: string[] | undefined,
  options: { allowRemoteImages: boolean; plainText?: string }
): SanitizedEmailResult {
  const rawJoined = (htmlParts ?? []).join('\n');
  const extractedLinks = extractSafeLinks(htmlParts ?? [], options.plainText);

  let cleaned = rawJoined;

  // Remove dangerous block tags and their contents
  for (const tag of DANGEROUS_TAGS) {
    const blockRegex = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, 'gi');
    const selfClosingRegex = new RegExp(`<${tag}\\b[^>]*\\/?>`, 'gi');
    cleaned = cleaned.replace(blockRegex, '');
    cleaned = cleaned.replace(selfClosingRegex, '');
  }

  // Remove meta tags (especially meta refresh)
  cleaned = cleaned.replace(/<meta\b[^>]*>/gi, '');

  // Strip inline event handlers (onload=, onclick=, onerror=, etc.)
  cleaned = cleaned.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');

  // Neutralize dangerous href / src / xlink:href schemes
  cleaned = cleaned.replace(
    /\s+(href|src|action|formaction|poster)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi,
    (full, attr: string, dq: string | undefined, sq: string | undefined, uq: string | undefined) => {
      const val = (dq ?? sq ?? uq ?? '').trim();
      if (DANGEROUS_URI_PATTERN.test(val)) {
        return ` data-blocked-${attr.toLowerCase()}="blocked"`;
      }
      if (
        !options.allowRemoteImages &&
        (attr.toLowerCase() === 'src' || attr.toLowerCase() === 'poster') &&
        /^https?:\/\//i.test(val)
      ) {
        return ` data-blocked-src="remote-image" alt="[Gambar eksternal diblokir]"`;
      }
      return full;
    }
  );

  // Strip CSS url(http...) inside <style> or style="" when remote images are blocked
  let hasRemoteImages = /<img\b[^>]*data-blocked-src="remote-image"/i.test(cleaned) ||
    /https?:\/\/[^"'\s)]+\.(?:png|jpe?g|gif|webp|svg|bmp)/i.test(rawJoined) ||
    /<img\b[^>]*src\s*=\s*["']?https?:/i.test(rawJoined);

  if (!options.allowRemoteImages) {
    if (/url\(\s*['"]?https?:/i.test(cleaned) || /@import/i.test(cleaned)) {
      hasRemoteImages = true;
    }
    cleaned = cleaned.replace(/@import\b[^;]*;?/gi, '');
    cleaned = cleaned.replace(/url\(\s*(['"]?)https?:[^)]*\1\s*\)/gi, 'none');
  }

  // Force safe anchor attributes and disable direct clicks inside sandboxed frame
  cleaned = cleaned.replace(/<a\b([^>]*)>/gi, '<a$1 rel="noopener noreferrer" target="_blank">');

  const csp = options.allowRemoteImages
    ? "default-src 'none'; style-src 'unsafe-inline'; img-src https: http: data: cid:; font-src data:;"
    : "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:;";

  const srcDoc = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta http-equiv="Content-Security-Policy" content="${csp}" />
<style>
  :root { color-scheme: dark; }
  body {
    margin: 0;
    padding: 16px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    line-height: 1.6;
    color: #e4e4e7;
    background: #121214;
    word-break: break-word;
    overflow-wrap: anywhere;
  }
  img {
    max-width: 100%;
    height: auto;
    border-radius: 8px;
  }
  img[data-blocked-src] {
    display: inline-block;
    padding: 6px 10px;
    border: 1px dashed rgba(255,255,255,0.2);
    border-radius: 8px;
    font-size: 12px;
    color: #92929b;
    background: rgba(255,255,255,0.03);
  }
  a {
    color: #93c5fd;
    text-decoration: underline;
    pointer-events: none;
    cursor: default;
  }
  table {
    max-width: 100% !important;
    border-collapse: collapse;
  }
  pre, code {
    white-space: pre-wrap;
    background: rgba(255,255,255,0.05);
    padding: 2px 5px;
    border-radius: 4px;
  }
</style>
</head>
<body>${cleaned}</body>
</html>`;

  return {
    srcDoc,
    hasRemoteImages,
    extractedLinks,
  };
}
