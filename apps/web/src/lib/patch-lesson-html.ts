import fs from "fs/promises";
import path from "path";
import { normalizeMaterialSlug } from "@/lib/html-lessons";

type SnippetMap = Record<string, string>;

let snippetsCache: SnippetMap | null = null;

async function loadSnippets(): Promise<SnippetMap> {
  if (snippetsCache) return snippetsCache;
  const raw = await fs.readFile(
    path.join(process.cwd(), "content", "python-snippets.json"),
    "utf-8",
  );
  snippetsCache = JSON.parse(raw) as SnippetMap;
  return snippetsCache;
}

export function extractCodeFromTrinketSrc(
  src: string,
  snippets: SnippetMap,
): { code: string; turtle: boolean } | null {
  const hash = src.includes("#") ? src.split("#").slice(1).join("#") : "";
  const codeMatch = hash.match(/(?:^|&)code=([^&]+)/);
  if (codeMatch?.[1]) {
    const code = decodeURIComponent(codeMatch[1]);
    return { code, turtle: usesTurtle(code) };
  }

  const hostedMatch = src.match(/embed\/(?:python3?|pygame)\/([a-f0-9]+)/i);
  if (hostedMatch?.[1] && snippets[hostedMatch[1]]) {
    const code = snippets[hostedMatch[1]];
    return { code, turtle: usesTurtle(code) };
  }

  return null;
}

function usesTurtle(code: string) {
  return /import\s+turtle|from\s+turtle/i.test(code);
}

export function buildRunnerSrc(code: string, turtle: boolean) {
  const bytes = Buffer.from(code, "utf-8");
  const b64 = bytes
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
  const mode = turtle ? "turtle" : "console";
  return `/runner/index.html?mode=${mode}&code=${b64}&autorun=1`;
}

function buildRunnerIframe(code: string, turtle: boolean) {
  const src = buildRunnerSrc(code, turtle);
  const height = turtle ? 520 : 420;
  return `<iframe class="embedded-codie" src="${src}" width="100%" height="${height}" frameborder="0" title="Cod-IE Python editor" sandbox="allow-scripts allow-forms"></iframe>`;
}

const FOLDER_TO_UNIT: Record<string, string> = {
  "00-hello-world": "hello-world",
  "01-variables": "variables",
  "02-list-array": "list-array",
  "03-oop": "oop",
  "04-loops": "loops",
  "05-functions": "functions",
  "06-turtles": "turtles",
};

function materialSlugFromFilename(filePart: string) {
  const slug = filePart.replace(/^\d{2}-/, "");
  return normalizeMaterialSlug(slug);
}

function toStudentPlayPath(unitSlug: string, materialSlug: string) {
  return `/student/play/${unitSlug}/${normalizeMaterialSlug(materialSlug)}`;
}

function rewriteLessonLinks(html: string) {
  let patched = html;

  // Sidebar: href="hello-world/learning-to-print"
  patched = patched.replace(
    /href="([a-z0-9-]+)\/([a-z0-9-]+)"/gi,
    (match, unit, material) => {
      if (unit.includes(".") || material.includes(".")) return match;
      return `href="${toStudentPlayPath(unit, material)}" target="_top"`;
    },
  );

  // Prev/next: href="00-hello-world/01-learning-to-print"
  patched = patched.replace(
    /href="(\d{2}-[a-z0-9-]+)\/(\d{2}-[a-z0-9-]+)"/gi,
    (match, folder, filePart) => {
      const unit = FOLDER_TO_UNIT[folder] ?? folder.replace(/^\d{2}-/, "");
      const material = materialSlugFromFilename(filePart);
      return `href="${toStudentPlayPath(unit, material)}" target="_top"`;
    },
  );

  return patched;
}

const TRINKET_IFRAME_REGEX =
  /<iframe([^>]*)\ssrc=["']https:\/\/trinket\.io\/embed\/[^"']+["']([^>]*)><\/iframe>/gi;

export async function patchLessonHtml(html: string): Promise<string> {
  const snippets = await loadSnippets();
  let patched = html;

  // Convert Trinket embeds FIRST (before stripping trinket.io URLs)
  patched = patched.replace(TRINKET_IFRAME_REGEX, (match) => {
    const srcMatch = match.match(/src=["']([^"']+)["']/i);
    if (!srcMatch) return match;
    const extracted = extractCodeFromTrinketSrc(srcMatch[1], snippets);
    if (!extracted) {
      return `<div class="codie-runner-missing" style="padding:16px;background:#fef3c7;border-radius:12px;color:#92400e">This activity could not be loaded. Ask your teacher for help.</div>`;
    }
    return buildRunnerIframe(extracted.code, extracted.turtle);
  });

  patched = patched.replace(
    /<a\s+href="https:\/\/trinket\.io\/">[\s\S]*?<\/a>/gi,
    `<span class="codie-lesson-brand"><strong>Cod-IE</strong></span>`,
  );
  patched = patched.replace(
    /<img[^>]*src="https:\/\/trinket\.io\/img\/trinket-logo\.png"[^>]*>/gi,
    "",
  );
  patched = patched.replace(/Trinket helps you teach with code/gi, "Cod-IE coding lesson");
  patched = patched.replace(/https:\/\/trinket\.io[^\s"'<>]*/gi, "/");
  patched = patched.replace(/embedded-trinket/gi, "embedded-codie");
  patched = rewriteLessonLinks(patched);

  if (!patched.includes("codie-lesson-styles")) {
    patched = patched.replace(
      /<head([^>]*)>/i,
      `<head$1><style id="codie-lesson-styles">
        .embedded-codie{border:2px solid #c7d2fe;border-radius:12px;background:#f8fafc}
        .codie-lesson-brand{color:#312e81;font-size:14px}
        .codie-runner-missing{margin:12px 0}
      </style>`,
    );
  }

  return patched;
}
