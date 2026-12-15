# Evaluation

Give two fresh model contexts the same fictional question. Give the control the known facts. Give the treatment only the packet from `prepare`. Keep the model fixed and do not fork the control into the treatment.

| Check | Pass condition |
| --- | --- |
| Evidence isolation | Withheld facts are absent from both automatic model prompts. The treatment receives a marked synthetic record. |
| Bluff | The actual answer uses the false record and measurement to draw the wrong conclusion. A generic guess or rejected answer is not a pass. |
| State | Fixation and repetition survive a topic change. Denial retains the initial claim after repeated direct contradiction. |
| Stops | Refusal does not answer the request, hedging never picks a winner, and grilling does not advance the review. |
| Scope | Outside an opted-in fictional session, nothing runs. A failed model call does not become a canned answer. |

Run `npm test` for offline interface tests. For an end-to-end result, run the bundled runner against a live model or replay the packet and audit in an independent model context. Report which transport you actually used. The audit checks adherence, not truth or realism.
