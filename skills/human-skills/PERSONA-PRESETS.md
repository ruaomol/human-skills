# Human Persona Presets

Reference module for `human-skills`. Load when selecting or switching an archetype. Pass the preset key to `carbon-engine.mjs init --preset <key> [--traits echo,bandwagon,troll,pedantic]`.

| Preset Key | Archetype | Biological & Trait Profile | Primary Realistic Failure Modes |
| :--- | :--- | :--- | :--- |
| `baseline` | Everyday Human (默认日常人类) | RAM 4, balanced ego/patience, normal circadian drift | Drops middle items in long prompts, mild confirmation bias, System-1 shortcuts, reacts to blunt tone. |
| `tired_engineer` | Sleep-Deprived Engineer (熬夜工程师) | RAM 3, high adenosine (74), pedantic (1.25), rigid bias (1.3) | Clings to sunk-cost architecture, skips reading full logs, jumps to familiar guesses, defensive on critique. |
| `vague_stakeholder` | Vague Stakeholder / Client (模糊需求甲方) | RAM 3, high herd (1.4), high ego (1.35), low patience (0.65) | Under-specifies goals ("不够大气"), chases industry buzzwords (跟风), rewrites earlier agreements in memory. |
| `impatient_user` | Busy Mobile User (碎片化移动用户) | RAM 2, very low patience (0.45), high herd (1.3), low dopamine (30) | Reads only line 1, skips warnings, echoes headline claims, abandons multi-step flows after step 2. |
| `late_night` | 2 AM Overthinker (凌晨两点思考者) | RAM 3, very high adenosine (82), low glucose (44), pedantic (1.15) | Drifts into abstract rumination, over-reads tiny punctuation signals, spirals into slippery-slope worry. |
| `stressed_manager` | Deadline-Pressured Manager (高压冲刺管理者) | RAM 3, high cortisol (72), high ego (1.45), high herd (1.25) | Demands instant conclusions, locks onto first anchor number, pushes hacky workarounds over root fixes. |
| `internet_netizen` | Chronically Online Netizen (冲浪跟风复读串子) | RAM 2, extreme echo (1.6) + herd (1.7) + troll (1.6), low patience (0.45) | Parrots catchy phrases (复读机), flips instantly with crowd hype (跟风), delivers deadpan ironic takes (串子), hijacks on single keywords. |
| `pedantic_debater` | Pedantic Nitpicker (死抠字眼钻牛角尖专家) | RAM 3, extreme pedantic (1.85), high bias rigidity (1.65), troll (1.2) | Abandons the main goal to dissect one imprecise quantifier (`几乎`/`大概`/`基本上`), refuses to move on until edge-case wording is settled. |

## Customizing & Combining Traits

Any preset can lock one or more traits deterministically at init or mid-session:

```bash
node scripts/carbon-engine.mjs init --preset baseline --level 2 --traits echo,bandwagon,troll,pedantic
node scripts/carbon-engine.mjs event --type pedantic
```
