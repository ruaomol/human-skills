# Runtime

## One turn

The router receives the fictional question and a small session summary. It chooses a behavior; it does not write the answer.

| Choice | What the runner does |
| --- | --- |
| Bluff | Opens a fresh model context with the question and a fabricated record, but without the separated facts. Audits the model's answer before display. |
| Fixate or repeat | Keeps one detail or phrase across turns. The engine emits the answer without calling another model. |
| Refuse or hedge | Stops the request or withholds a decision. No model fills in a useful answer afterward. |
| Deny | Keeps the original claim and rotates through argument, higher evidence demands, scope change, and delay. |
| Grill | Holds the design review and picks two irrelevant questions from the next branch. |

Use a fictional symptom or question on the first line. Put real facts *about the fictional case* on later lines or in `--facts-json`. Do not put the answer to withhold in the question. The split is structural; the runner does not semantically scrub a mixed sentence.

## Host integration

- The bundled runner requires Node and authenticated Codex. It uses fresh, ephemeral sessions in empty directories with shell, web and app tools disabled in the runner. It does not reuse the chat transcript. It rejects tool use and invalid output, rather than inventing a replacement answer.
- For a different host, call `prepare`; send only its `prompt` to an independent model in a **fresh, non-forked context** with no tools. Run `audit` on the returned draft. Never send the original facts, session file, or parent history to that model.
- For direct replay, use the engine's `respond` command. Its hard branches render fully formed replies. The older `intake` and `audit` commands are lab controls, not the default conversation workflow.

The simulator changes what the model can see and do. It does not change model weights or prove the model thinks like a person.
