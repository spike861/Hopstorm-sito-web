import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'dist');

const TEXT_EXTENSIONS = new Set([
  '.html',
  '.htm',
  '.js',
  '.mjs',
  '.cjs',
  '.css',
  '.json',
  '.txt',
  '.xml',
  '.webmanifest',
  '.svg',
  '.map',
]);

// Matches email addresses while avoiding scoped npm names without TLD (e.g. @vercel/speed-insights)
const EMAIL_REGEX = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

// Only the non-personal sender fallback inside the server-only bundle (never shipped to browsers)
const SERVER_BUNDLE_FILES = new Set(['server.cjs', 'server.cjs.map']);
const ALLOWED_SERVER_EMAILS = new Set(['noreply@hopstorm.it']);

const SECRET_PATTERNS = [
  { name: 'Stripe Secret Key', regex: /\bsk_(?:live|test)_[0-9A-Za-z]{10,}\b/g },
  { name: 'Stripe Restricted Key', regex: /\brk_(?:live|test)_[0-9A-Za-z]{10,}\b/g },
  { name: 'Stripe Webhook Secret', regex: /\bwhsec_[0-9A-Za-z]{10,}\b/g },
  { name: 'Resend API Key', regex: /\bre_[0-9A-Za-z_]{16,}\b/g },
  { name: 'Google / Gemini API Key', regex: /\bAIza[0-9A-Za-z_-]{20,}\b/g },
  { name: 'GitHub Token', regex: /\b(?:gh[pousr]_[0-9A-Za-z_]{20,}|github_pat_[0-9A-Za-z_]{20,})\b/g },
  { name: 'AWS Access Key ID', regex: /\bAKIA[0-9A-Z]{16}\b/g },
  { name: 'Slack Token', regex: /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/g },
  { name: 'Private Key Block', regex: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/g },
  { name: 'Hardcoded JWT', regex: /\beyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\b/g },
  {
    name: 'Hardcoded Server Env Secret',
    regex: /\b(?:STRIPE_SECRET_KEY|RESEND_API_KEY|TURNSTILE_SECRET_KEY|UPSTASH_REDIS_REST_TOKEN|KV_REST_API_TOKEN|GEMINI_API_KEY|CONTACT_TO)\s*[:=]\s*["'`][^"'`\s]{6,}["'`]/g,
  },
];

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

if (!fs.existsSync(DIST_DIR)) {
  console.error(`[check-dist-security] Missing build output directory: ${DIST_DIR}`);
  process.exit(1);
}

const files = walkFiles(DIST_DIR);
const findings = [];

for (const filePath of files) {
  const ext = path.extname(filePath).toLowerCase();
  if (!TEXT_EXTENSIONS.has(ext)) continue;

  const relPath = path.relative(DIST_DIR, filePath).replace(/\\/g, '/');
  const content = fs.readFileSync(filePath, 'utf8');

  const emailMatches = content.match(EMAIL_REGEX) || [];
  for (const match of emailMatches) {
    if (SERVER_BUNDLE_FILES.has(relPath) && ALLOWED_SERVER_EMAILS.has(match.toLowerCase())) {
      continue;
    }
    findings.push({
      file: `dist/${relPath}`,
      type: 'Email Address',
      sample: match,
    });
  }

  for (const { name, regex } of SECRET_PATTERNS) {
    regex.lastIndex = 0;
    let m;
    while ((m = regex.exec(content)) !== null) {
      findings.push({
        file: `dist/${relPath}`,
        type: name,
        sample: `${m[0].slice(0, 10)}...`,
      });
    }
  }
}

if (findings.length > 0) {
  console.error(`[check-dist-security] FAILED: found ${findings.length} prohibited match(es) in dist/:`);
  for (const f of findings) {
    console.error(`  - ${f.file}: [${f.type}] ${f.sample}`);
  }
  process.exit(1);
}

console.log(`[check-dist-security] PASSED: scanned ${files.length} files in dist/ — 0 exposed emails or secret-looking strings.`);
