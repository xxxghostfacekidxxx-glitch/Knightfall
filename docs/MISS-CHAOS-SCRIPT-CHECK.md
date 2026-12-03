# Miss Chaos scripting acceptance check

This development benchmark separates answer generation from verification.
It has six authored JavaScript/Python tasks with 31 checks, including
empty input, sign, equality at thresholds, and loop bounds.

1. Install the existing backend dependencies: `npm install --prefix backend`.
2. Print test prompts: `node scripts/score-miss-chaos-scripts.mjs tasks`.
3. Submit prompts individually in fresh owner-chat conversations, and keep
   model/version and mode consistent. Record latency separately if measured.
4. Make a JSON object keyed by task ID with only the returned source as each
   value. Strip Markdown fences, but do not fix the code.
5. Run `node scripts/score-miss-chaos-scripts.mjs score CANDIDATES.json`.
   It exits nonzero if any answer is wrong, missing, or outside the subset.

The evaluator parses a restricted numeric language and evaluates the resulting
instructions in Forge's bounded interpreter. It does not run submitted files,
call a hosted model, start shells, install software, or send anything to Knightfall.
A candidate can be useful JavaScript or Python and still be outside this particular
numeric subset. Do not interpret this suite as coverage of repository editing,
I/O, full languages, or general chat. This is a public development suite, not
blind release evidence or training data.

The included reference implementations pass all cases. Intentionally incorrect
scripts are rejected at the correct edges. The compiler regression fixes
`for (let i=0; i<n; i++)` when a finite numeric parameter is negative or
fractional; the existing 1,000-iteration limit still applies. Python range
semantics and the online model have not been changed by this patch.

## Use in Osiris chat

Type `script drills` to list the drills, then `script drill: stock-reorder-js`
to get a prompt. Ask for a solution in a fresh normal chat. Paste the original
reply after `grade script: stock-reorder-js` on a new line. The grader accepts
one code fence and returns a score without executing native code or calling a model.

For your own numeric function, submit three to twelve distinct examples:

```
check numeric script: {"language":"javascript","source":"function square(x){return x*x;}","fields":["x"],"examples":[{"values":[-2],"expected":4},{"values":[0],"expected":0},{"values":[3],"expected":9}]}
```

This is a check of your examples, not a proof of correctness. It scores all
cases and identifies the first mismatch or runtime limit. Exact numeric
comparison is used; supply appropriate values for floating-point arithmetic.
This is intended for small pure numeric functions, not full JavaScript/Python
programs. No projects are written or deployed to run these checks. Usual signed-in
chat history still applies, so only paste source you're comfortable saving there.

### Have Miss Chaos draft and check in one step

In signed-in Osiris chat, send `script lab: stock-reorder-js` (or another
ID from `script drills`). The economy model gets one call with just the public
drill prompt, not your chat history, saved memories or verification cases.
The checker returns the unedited draft only when every case passes. A failed
draft is withheld with its score; there is no retry, native execution,
installation or deployment. This is an authored numeric development suite,
not evidence of general programming competence.
