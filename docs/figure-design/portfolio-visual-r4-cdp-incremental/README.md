# Portfolio R4: CDP incremental 4-row example

2027-01-02 KST. New CDP visual acceptance PENDING. LBM remains owner-approved: [immutable paper-style reference](https://github.com/zae-park/zae-park.github.io/tree/c361afbe970b3dec046bcff45d8c5e8d6cfb972f/docs/figure-design/portfolio-visual-r4-paper-examples), exact original reuse. UI/BTL READY unchanged. This is design documentation only, not source implementation or main release.

| Desktop | Scaled mobile | SVG | Generator |
|---|---|---|---|
| [720px](cdp-720.png) | [350px](cdp-350.png) | [cdp.svg](cdp.svg) | [build.py](build.py) |

All data are fictional and emails are masked. Rows 1/2: same example name and residence with different email services and address notation. Row 3: guest order with buyer and shipping address, no member name; email is omitted in the example. Row 4: unrelated record named 박성재 as requested, with different example address. A/B apartment placeholders are fictional. Residence and shipping are distinct source fields. Ellipsis denotes omitted features, not missing values. Matching across different address notations is conceptual, not a verified implementation claim or sufficient criterion.

The matrix has exactly the four input IDs on both axes. Round 1 groups candidates (1,2), (3,4); only 1/2 are merged in the toy outcome. Round 2 groups (2,3), (1,4); 3 joins the existing cluster. The strips directly show all four input IDs after each round: 1/2 linked, 3 and 4 separate; then 1/2/3 linked, 4 separate. The repeated comparison and incremental group update are conceptual, not a promise of fixed round counts or identification rules. Actual incremental processing may operate on representative records. DBSCAN illustration shows 1/2/3 in a connected density neighborhood, 4 outside. Not actual customer data, embeddings, or feature distances; an unlinked record remains independent, not evidence that DBSCAN always creates a singleton cluster.

The plot is under the DBSCAN illustration, and uses theory for fixed-pair comparison opportunity under independent equal random partitioning with N=100, m=5/10/20, 1-(1-(m-1)/(N-1))^r. It is independent of the 4-row demo and is not measured recall, customer merging rate, or runtime. 720/350px renders checked. Mobile inline labels remain small; preserve zoom and verify mobile layout/readability after approval. 
