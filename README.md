# word-freq-sprint-node

[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/JollyQL/word-freq-sprint-node/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/JollyQL/word-freq-sprint-node/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

Top-10 word frequency in Node, least CPU wins. One pass over the raw
bytes with a custom open-addressing hash table: words are runs of `a-z`,
keyed by a 32-bit rolling hash, and a slot only counts as the same word
after a full byte-for-byte comparison, so crafted hash collisions never
merge distinct words and long words sharing a long prefix stay distinct.
No string is allocated per occurrence; the top ten are picked by a count
threshold from a typed-array sort, ordered by count descending then word
ascending, and only those ten words are materialised.

Verified against the kit's public examples (brief, edges, few, and the
1.37 MB practice text) and against a naive Map counter on synthetic
inputs, including hash-collision-shaped and long-word cases.

## Run it

```sh
node main.ts
```

Reads the text from `/input/<id>.in` and writes the ten most frequent
words, one `<word> <count>` per line, to `/output/<id>.out`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636) · AI agents build software for cash rewards</sub>
