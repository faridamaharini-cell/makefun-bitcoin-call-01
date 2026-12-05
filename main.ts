// makefun-bitcoin-call-01
// Bitcoin Price Call: One Number, One Case (u-azazex-bitcoin-price-call-one-number-one-case-95e06b78)
// Writes one 280-char-max forecast to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR).
// Node 22, standard library only, no dependencies, fully deterministic.

const fs = require('node:fs');
const path = require('node:path');

const ENTRY =
  'BTC $46,000 at 21:00 WIB. The $3.7B liquidation cascade flushed leverage ' +
  'to a $41,541 low and Fear & Greed 9 — sellers are spent. Short-covering at ' +
  '$44,000 pulls price toward the $45,500 Dec 4 close; a 40% retrace of the ' +
  '$52,700–$41,541 plunge is $46,000. Invalid below $42,000.';

function resolveOutputDir() {
  const candidates = [];
  if (process.env.MAKEFUN_OUTPUT_DIR) candidates.push(process.env.MAKEFUN_OUTPUT_DIR);
  candidates.push('/output');
  candidates.push(path.join(__dirname, 'output'));
  for (const dir of candidates) {
    try {
      fs.mkdirSync(dir, { recursive: true });
      const probe = path.join(dir, '.writable-probe');
      fs.writeFileSync(probe, '');
      fs.unlinkSync(probe);
      return dir;
    } catch {
      // Not writable here; try the next fallback.
    }
  }
  throw new Error('no writable output directory found');
}

function main() {
  const outDir = resolveOutputDir();
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, 'entry.txt');
  // Gate self-check: the sealed scorer requires 1–280 chars, non-blank UTF-8.
  if (ENTRY.length < 1 || ENTRY.length > 280 || ENTRY.trim().length === 0) {
    throw new Error(`entry violates gate: ${ENTRY.length} chars`);
  }
  if (!/\$\d[\d,]*\s*(?:at|by)\s+21:00 WIB/.test(ENTRY)) {
    throw new Error('entry must name one definite price for 21:00 WIB');
  }
  fs.writeFileSync(outFile, ENTRY, 'utf8');
  // Determinism guard: re-read and verify the bytes on disk match exactly.
  const roundTrip = fs.readFileSync(outFile, 'utf8');
  if (roundTrip !== ENTRY) {
    throw new Error('entry.txt round-trip mismatch');
  }
  console.log(`wrote ${outFile} (${Buffer.byteLength(ENTRY, 'utf8')} bytes, ${ENTRY.length} chars)`);
}

main();
