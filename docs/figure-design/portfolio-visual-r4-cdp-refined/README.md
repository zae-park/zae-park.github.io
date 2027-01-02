# Portfolio R4: CDP feature-rich input and representative-record incremental clustering

2027-01-02 KST. CDP visual acceptance PENDING. LBM remains owner approved: [immutable reference](https://github.com/zae-park/zae-park.github.io/tree/c361afbe970b3dec046bcff45d8c5e8d6cfb972f/docs/figure-design/portfolio-visual-r4-paper-examples), exact reuse. UI/BTL READY unchanged. Design-only change, not portfolio implementation or deployment.

| Desktop | Mobile scaled | SVG | Generator |
|---|---|---|---|
| [720px](cdp-720.png) | [350px](cdp-350.png) | [cdp.svg](cdp.svg) | [build.py](build.py) |

## Design
The owner requests birthday and phone fields, less overextended graphics, no "(이론)" in the chart title. Keep the compact prior style (Arial/Noto Sans, data marks before text) and exact 4-record visual story. Show contact, date, residence and shipping as distinct features with masking and omission marker, not real personal information. One fictional guest order has no member name/birthday and uses purchaser, shipping address and masked phone. Identical colored values illustrate matching evidence; address format correspondence is conceptual and not a confirmed exact normalization rule. All names, birthdays, addresses and phone/email combinations are illustrative synthetic data, not identity information of actual persons.

Original project design confirmed from the authorized DeXP CDP README: compare unmapped/changed records against representatives of known customers; partitioned DBSCAN, incremental/lazy merging and ID updates. Public artwork abstracts those concepts without reproducing proprietary code or disclosing current thresholds. At round 1 records 1/2 share a comparison partition and are hypothetically linked. At round 2 record 2 is an illustrative representative of the 1/2 group, record 1 is drawn muted/hatched to indicate it need not be compared again, and 2/3 share a partition. No actual representative selection rule is claimed. The 4th unrelated record remains independent. Below each matrix display all record IDs and grouping, including the historical member 1. This is a conceptual scenario and not a guarantee of merge by round 2 from only the listed features; actual incremental processing depends on eligibility and matching results.

The DBSCAN point arrangement is schematic. With the illustrated epsilon neighborhood, 1/2 and 2/3 connect, 4 is independent; displayed distances are not actual customer feature distances. The chart uses the theoretical probability of a fixed pair receiving a comparison opportunity under independent equal random partitioning of N=100, sizes m=5/10/20: 1-(1-(m-1)/(N-1))^r. The chart title omits "(이론)" per owner request, but adjacent portfolio caption MUST explicitly state it is a theoretical probability, not measured recall, customer merge rate, cluster quality or runtime. The chart is independent of the 4-row toy demo.

Retain approved existing typography, direct labels and thin lines. Generate with python build.py and Inkscape export at 720/350. Visual check both outputs; dense table remains small inline at 350px, preserve zoom and verify mobile layout before implementation. No actual customer data.
