# Portfolio R4: paper-style architecture and customer examples

2027-01-02 KST. Owner visual acceptance PENDING. Narrow redesign of the previous [Inductive Bias style](../portfolio-visual-r4-inductive-bias/README.md) reference following owner feedback. No portfolio, UI/BTL, common Figure engine or main changes.

| Project | Desktop reference | 350px scaled check | Portable source |
|---|---|---|---|
| LBM | [720px](lbm-720.png) | [350px](lbm-350.png) | [SVG](lbm.svg) |
| CDP | [720px](cdp-720.png) | [350px](cdp-350.png) | [SVG](cdp.svg) |

LBM: compact event/parameter examples and grouped feature vectors, CLS and MASK, time-aware positional encoding (owner confirmed applied), paper-style repeated Transformer Encoder (self-attention and FFN, residuals and normalization omitted for clarity), CLS 4-task BCE with logits and masked-vector cosine embedding or MSE loss. The older reference implementation supports this generic objective, reconstruction + alpha times CLS loss; no proprietary code, configuration value or exact current dimensions disclosed. PE notation and feature values are illustrative. N denotes symbolic encoder repetitions. Masked target and prediction are synthetic. The four CLS outputs refer to distinct binary classification tasks.

CDP: synthetic records 1, 3, 8, masked phone numbers. For the illustrated 1/8 pair the underlying fictional number is assumed identical. Published initial example scores from [Portfolio_PSJ.pdf](../../../source/Portfolio_PSJ.pdf) Table 2, displayed attributes only: name +1/0, residence +2/0, phone +4/0, sex 0/-10. Partial score examples +7 and -8 do not represent the complete model or production thresholds. Day 1 separates records 1 and 8, Day 2 places them within the same partition. Scatter is a conceptual illustration of local DBSCAN and ID update, not a derived distance plot or actual customer data. The small chart is theoretical comparison probability for a fixed pair under independent equal random repartition, N=100 and partition sizes m=5,10,20: 1-(1-(m-1)/(N-1))^r. Not measured matching recall, runtime, or clustering convergence. Existing customers and new records are processed incrementally.

Generate via python build.py and Inkscape export at 720 and 350px. Actual 720 and 350 renders inspected; 350px inline text remains small, use zoom and verify mobile layout before implementation. Keep visual reference as-is pending owner acceptance.
