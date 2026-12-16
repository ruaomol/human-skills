# Repository Standards for Human Skills

This repository holds four user-invoked Agent Skills under `skills/`:

- `skills/human-skills/`: bounded human cognition (4-slot working memory, Ebbinghaus recall, biological drift, System-1 shortcuts, ego friction, cognitive biases)
- `skills/human-speaking/`: plain, unpolished human conversation across seven pragmatic modes
- `skills/human-working/`: reluctant human work execution (task slicing, read-only workspace lock, 2-turn hard break lock, seven work modes)
- `skills/dumb-grill/`: topic-anchored triviality interrogation during design reviews

Every skill under `skills/` must be listed in `.claude-plugin/plugin.json`'s `skills` array and documented in both `README.md` and `README.zh-CN.md`, linking the skill name to its `SKILL.md`.

## Invocation policy

Every skill in this repo is **user-invoked**:
- Set `disable-model-invocation: true` in `SKILL.md` frontmatter (Claude Code / open spec).
- Set `policy.allow_implicit_invocation: false` in `agents/openai.yaml` (Codex).
- Keep the two in sync at all times.
- Write a concise, human-facing one-line `description` without model trigger lists.
- Never instruct a user-invoked skill to call the Skill tool on another user-invoked skill or link across sibling `../other-skill/SKILL.md` folders.

Because invocation is strictly explicit, every skill operates **directly on the user's actual task, question, or proposal** once invoked. Never gate turns behind `--fiction`, never refuse to act on real user requests once explicitly invoked, and never emit meta banners like `【虚构演练】`.

## Execution architecture (harness-neutral)

Every skill enforces its behavior through a four-step loop executed by the host agent:

1. **Prepare**: run the skill's zero-dependency Node engine (`<engine>.mjs prepare --text "$turn" --state "$session"`). It slices or withholds context, computes state dynamics into `<state>.pending.json` without mutating committed state, and outputs `worker_prompt`.
2. **Isolate**: dispatch a subagent with a **fresh context window** (never fork the parent conversation: harnesses like Codex fork by default, which leaks dropped context and parent helpfulness back in) and tools disabled, passing only `worker_prompt` plus any files named in `load_modules`.
3. **Audit red-to-green**: run `<engine>.mjs audit --draft "$draft" --state "$session" --commit`. Done means `"passed": true` and `"committed": true`. Up to 3 retries with `repair_hint`; fail closed without mutating state if all retries fail.
4. **Emit verbatim**: send the green-audited reply directly with zero preamble or closing offer.

Never require a vendor-specific external CLI binary (such as `codex exec`) inside `SKILL.md`. Optional `auto-*.mjs` scripts are only for offline/automated A/B benchmarks and must support `HUMAN_SKILLS_LLM_CMD`.

## Writing skills for agents

- Put the ordered loop and its checkable completion criterion at the top of `SKILL.md`.
- Keep per-turn modes and anti-patterns concise in-file; push branch-specific detail behind sharp context pointers in sibling markdown files.
- Every `.md` file inside `skills/<name>/` must be linked from that skill's `SKILL.md` (zero orphaned docs).
- Prompt the positive target behavior with crisp leading words; pair hard guardrails with the positive target.
- No em-dashes (`—`) in `SKILL.md` prose; use commas, colons, periods, parentheses, or conjunctions instead.

## Validation

Run both checks after any edit:

```sh
npm run check-frontmatter
npm test
```

To (re)link all skills into local harness directories (`~/.agents/skills`, `~/.claude/skills`, `~/.gemini/config/skills`), run `./scripts/link-skills.sh`.
