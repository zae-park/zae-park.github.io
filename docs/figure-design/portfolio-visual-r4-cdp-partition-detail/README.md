# Portfolio R4: CDP partition block and local DBSCAN scatter

2027-01-02 KST. New CDP visual acceptance PENDING. LBM owner approved and unchanged at [immutable paper-style reference](https://github.com/zae-park/zae-park.github.io/tree/c361afbe970b3dec046bcff45d8c5e8d6cfb972f/docs/figure-design/portfolio-visual-r4-paper-examples). UI/BTL READY unchanged. Design-only candidate, no portfolio or deployment changes.

| Desktop | Mobile scaled | SVG | Generator |
|---|---|---|---|
| [720px](cdp-720.png) | [350px](cdp-350.png) | [cdp.svg](cdp.svg) | [build.py](build.py) |

Source basis: authorized original DeXP CDP architecture figure (diagonal DBSCAN blocks, shuffled record ordering) and README (known representative records + unknown records in lazy incremental scans). New diagram is a public-safe reinterpretation, not a copy of private repository assets. The original asset stays outside the public reference package. Typography and direct labels follow the existing Inductive Bias style. No private code or production settings.

Input table retains four fictional records, masked contact data, separate address/shipping columns, birth dates and phone examples. Same colors denote example matching features, not proof or exact normalization rules. Actual classification of people from only these values is not asserted.

Expanded matrices illustrate many records with diagonal partition regions; axis ellipses indicate unshown rows/columns (not a repeated record). Example group 1/2 linked in first round. In second round 1 is inactive/hatched, representative 2 and record 3 form the highlighted candidate pair in the selected last partition, 4 remains unrelated. The 12 displayed slots compress an arbitrary bigger number of records; they do not prescribe actual partition size. The direct arrow goes from the highlighted partition face into its illustrative local DBSCAN scatter. Points 2 and 3 can be in the same density-connected neighborhood; points not corresponding to table rows are omitted/background records, including separate cluster and noise. Record 1 remains in global ID A but is not a point in the selected local comparison. All 4 table IDs appear in both global membership states to communicate actual incremental expansion. Geometry is schematic, not measured attributes/embeddings or cluster result. No guarantee of merge in two rounds.

Coverage curve is placed below the local DBSCAN scatter and is theoretical probability of a fixed pair receiving comparison opportunity under independent equal random partitioning of N=100, m=5/10/20: 1-(1-(m-1)/(N-1))^r. Caption must explicitly qualify it as theoretical, not measured matching recall, cluster performance or runtime. Title intentionally does not contain "(이론)". 720/350px captures checked; dense inline text at 350 requires zoom/mobile layout verification before READY.
