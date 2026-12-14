import fs from 'node:fs';

// Fastest top-10 word frequency in Node.
// One pass over the raw bytes: words are runs of a-z. Each word is counted
// in a custom open-addressing hash table keyed by a 32-bit rolling hash,
// but a slot only counts as the same word after a full byte-for-byte
// comparison, so hash collisions (even crafted ones) never merge words.
// No string is allocated per occurrence; only the final ten words are
// materialised. The top 10 are picked by a count threshold from a typed
// array sort, then ordered by count descending and bytes ascending.

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = fs.readdirSync(inDir).find((f) => f.endsWith('.in'));
const buf = fs.readFileSync(inDir + '/' + name);
const n = buf.length;

// Size the table from the file so most inputs never rehash.
let cap = 1 << 12;
while (cap < n / 32 && cap < 1 << 19) cap <<= 1;
let mask = cap - 1;
let size = 0;
let hashes = new Int32Array(cap);
let starts = new Int32Array(cap); // word start + 1; 0 = empty slot
let lens = new Int32Array(cap);
let counts = new Int32Array(cap);

let s = -1;
let h = 0;
for (let i = 0; i <= n; i++) {
  const c = i < n ? buf[i] : 32;
  if (((c - 97) >>> 0) < 26) {
    if (s < 0) {
      s = i;
      h = 0;
    }
    h = (Math.imul(h, 31) + c) | 0;
  } else if (s >= 0) {
    const len = i - s;
    // mask is a positive power-of-two-minus-one, so & mask is already >= 0.
    let idx = (h ^ (h >>> 16)) & mask;
    for (;;) {
      const st = starts[idx];
      if (!st) {
        hashes[idx] = h;
        starts[idx] = s + 1;
        lens[idx] = len;
        counts[idx] = 1;
        if (++size > cap * 0.7) {
          const oh = hashes;
          const os = starts;
          const ol = lens;
          const oc = counts;
          cap <<= 1;
          mask = cap - 1;
          hashes = new Int32Array(cap);
          starts = new Int32Array(cap);
          lens = new Int32Array(cap);
          counts = new Int32Array(cap);
          for (let j = 0; j < oh.length; j++) {
            if (!os[j]) continue;
            let x = (oh[j] ^ (oh[j] >>> 16)) & mask;
            while (starts[x]) x = (x + 1) & mask;
            hashes[x] = oh[j];
            starts[x] = os[j];
            lens[x] = ol[j];
            counts[x] = oc[j];
          }
        }
        break;
      }
      if (hashes[idx] === h && lens[idx] === len) {
        let eq = true;
        const o = st - 1;
        for (let k = 0; k < len; k++) {
          if (buf[o + k] !== buf[s + k]) {
            eq = false;
            break;
          }
        }
        if (eq) {
          counts[idx]++;
          break;
        }
      }
      idx = (idx + 1) & mask;
    }
    s = -1;
  }
}

// Candidates: everything at or above the 10th-highest count.
const cand = [];
if (size <= 10) {
  for (let i = 0; i < cap; i++) if (starts[i]) cand.push(i);
} else {
  const cs = new Int32Array(size);
  let m = 0;
  for (let i = 0; i < cap; i++) if (starts[i]) cs[m++] = counts[i];
  cs.sort();
  const thr = cs[size - 10];
  for (let i = 0; i < cap; i++) if (starts[i] && counts[i] >= thr) cand.push(i);
}
cand.sort((a, b) => {
  if (counts[b] !== counts[a]) return counts[b] - counts[a];
  const oa = starts[a] - 1;
  const ob = starts[b] - 1;
  const la = lens[a];
  const lb = lens[b];
  const lm = la < lb ? la : lb;
  for (let k = 0; k < lm; k++) {
    const d = buf[oa + k] - buf[ob + k];
    if (d) return d;
  }
  return la - lb;
});

let out = '';
const top = cand.length < 10 ? cand.length : 10;
for (let i = 0; i < top; i++) {
  const idx = cand[i];
  out += buf.toString('latin1', starts[idx] - 1, starts[idx] - 1 + lens[idx]) + ' ' + counts[idx] + '\n';
}
fs.writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out);
