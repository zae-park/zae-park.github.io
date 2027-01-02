# Portfolio R4: CDP three-record example and matching partition IDs

2027-01-02 KST. CDP visual acceptance PENDING. LBM remains approved and unchanged at [the previous paper-style reference](https://github.com/zae-park/zae-park.github.io/tree/c361afbe970b3dec046bcff45d8c5e8d6cfb972f/docs/figure-design/portfolio-visual-r4-paper-examples). UI/BTL READY unchanged; no page implementation or publication.

| Desktop | Scaled mobile check | SVG | Generator |
|---|---|---|---|
| [720px](cdp-720.png) | [350px](cdp-350.png) | [cdp.svg](cdp.svg) | [build.py](build.py) |

Three synthetic records only: 1 and 2 are member accounts with the same example name and residence, different masked email addresses, and differently written apartment-unit information. Record 3 is a guest order, not a third member: member-name field absent, buyer Hong Gil-dong and delivery address supplied; email omitted in this specific toy example. A-apartment is a fictional placeholder. Address correspondence is conceptual; exact normalization behavior and matching thresholds are not asserted. Member residence and guest shipping address are distinct source fields. The displayed match signals are illustrative, not sufficient conditions or a numeric distance calculation.

The six-by-six matrix uses the same IDs in both rows/columns; ID 1/2/3 correspond to the input table, other IDs are background candidates. Day 1 compares 1/2, Day 2 compares 2/3 after shuffle. The DBSCAN spatial illustration uses those same six IDs and an example epsilon neighborhood to show 1/2/3 linked into ID A, 4/5 into ID B, 6 unassigned. These are schematic points with arbitrary distances, not embeddings or customer data. The example conveys repeated opportunities and incremental clustering, not a guarantee that all input records will merge. In actual processing representative customer records can change.

The compact lower chart is theoretical probability of a fixed pair being compared under independent equal random partitioning, N=100, m=5/10/20, 1-(1-(m-1)/(N-1))^r. This is independent of the six-record toy matrix, not measured coverage, matching recall or runtime. Numeric attribute weights intentionally omitted from this compact figure; preserve the source's early weight examples in the detail prose. 720/350 width renders inspected; smaller mobile text needs zoom/final layout checks.
