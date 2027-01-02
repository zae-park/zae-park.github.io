# Portfolio R4: Inductive Bias visual calibration

2027-01-02 KST, owner visual acceptance PENDING. Replaces the rejected layered design as a candidate only. The portfolio implementation, UI/BTL and main remain unchanged.

This reference uses the drawing primitives, Arial / Noto Sans CJK KR typography and semantic navy/blue/green/gold/purple palette from [Architectural Inductive Bias](../architectural-inductive-bias/README.md), in particular locality-sharing, deep-sets, and attention-permutation. Use the actual rendered reference, not an independently interpreted layout. No extra title, panels, or decorative legend.

| Project | Desktop reference | 350px scaled check | Source |
|---|---|---|---|
| LBM | [720px](lbm-720.png) | [350px](lbm-350.png) | [SVG](lbm.svg) |
| CDP | [720px](cdp-720.png) | [350px](cdp-350.png) | [SVG](cdp.svg) |

LBM: examples of event parameters, page feature groups, vectorization, tokenization with CLS and MASK, time-aware positional encoding (owner confirmed actual use), Transformer self-attention and token-wise feed-forward, CLS multi-task head and masked vector restoration. Feature values, number of tokens, hidden dimensions, event names and PE notation are conceptual, not exact implementation. CLS PE details not asserted. No embedding evaluation/usage label. The NLP analogy and actual feature semantics remain in adjacent prose.

CDP: published initial example scores from Portfolio_PSJ.pdf Table 2, not current weights; 8-record toy partition example shows new candidate pairs after shuffle. The 2D scatter is a schematic density-neighborhood illustration, not observed customer points or the actual weighted distance metric; the dashed epsilon radius illustrates proximity to a new record. The bottom plot is theoretical probability of a fixed pair being compared by independent random equal partitioning for N=100, group size m=5,10,20: 1-(1-(m-1)/(N-1))^r. It is not a measured match rate, recall, clustering quality or actual runtime. The adjacent prose should name those limits.

Run python build.py and Inkscape export at 720 / 350 widths. Both widths were visually inspected. 350px inline text is small (roughly 7–10px); retain zoom and require mobile layout/readability verification before READY. No claims of production rendering.
