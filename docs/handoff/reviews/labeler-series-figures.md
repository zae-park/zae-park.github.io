# zae-labeler Figure review (2026-12-25)

State: REVIEW (self-review, not independent acceptance).

Baseline: `35d683e5bc837fb2b060fb787ce690e2d4084bad`. On baseline DEV, all four live drafts loaded all 21 referenced SVGs at 720 CSS px; tested desktop figure open, zoom 100%→150%, fit, close and focus restoration on one figure. Baseline Actions run 51717852509 succeeded. Locally inspected all 21 SVGs rasterized with Inkscape at 720/350 px, and revised SVGs at 720/350/320 px; the 350 px inspection is a narrow-width raster proxy, not a real mobile browser or touch test. Minimum effective font sizes below are measured from SVG font-size and viewBox, not a WCAG pass threshold. Smaller detail labels still require zoom, notably six retained mask/algorithm illustrations. No common engine, theme, viewer, approved engine figures or main changes. No claim of app-runtime algorithm results; preserved existing calculation evidence.

| Draft | Figure | Decision | Min text @350 px | SHA-256 (final SVG) |
|---|---|---|---:|---|
| architecture | task-single.svg | Revised: Payload `label`; larger text | 9.3 | `e6ccfc0094c157bd49c04a48157a897d69d444f9acb0417e24f0a4ae6657379a` |
| architecture | task-multi.svg | Revised: Payload `labels`; larger text | 9.3 | `48d53bbe6fed11bc268e1353690a6845ffb9efe2c4b61ee2a5d4431a5b9ffea3` |
| architecture | task-box.svg | Revised: Larger payload and panel labels | 9.3 | `8ce867d9d71c7af52810740e150253b50255b5f9ab767d6c014eeeed12b0d3c1` |
| architecture | task-binary.svg | Revised: Larger labels and payload | 9.3 | `d715aeaf4e761b4430fb4094bb0806177e9e2ddb7d319093ede6514b9e2ee4eb` |
| architecture | task-multimask.svg | Revised: Larger legend and payload | 9.3 | `bb89dbcf0406c061dbcb97c0c810d5da3521b3b6267641367c6c3e19e9bce14d` |
| architecture | task-polygon.svg | Revised: Larger coordinates and labels | 9.3 | `ae1a80a3610fecc8bb0e8e0b677ec2cb7a5771156abd8238509ac02fd8d5f873` |
| architecture | task-keypoint.svg | Revised: Numbered callouts and exact relative coordinates for all three visible points | 9.3 | `3b5877e9d84c4797476dfb2f4d963f72e5c6af8543ffeee670e7dbd6cebe6283` |
| architecture | task-text.svg | Revised: Larger span labels and values | 10.4 | `62779ba56a5f219b6917672b5fb9fa7d03386d58f0f4f7f1c2de97e72ca5e92d` |
| architecture | cross-pairs.svg | Revised: Larger labels; six unordered pairs retained | 10.2 | `e001335aa5c58b2f81bcef62df679b3fdb3fee7708108726261b4abc0d8ff719` |
| abstraction | model-contract.svg | Revised: Independent classification/detection paths; per-project aggregation | 9.2 | `b11cc485429d529b7e1e0fafe7d0f7e8164662421a0bd7e809b61919c4943e63` |
| abstraction | loader-boundary.svg | Revised: Independent entry points to shared loader; larger labels | 8.8 | `594ab964f15bf2e13523f5593ac824b455552ee5473c0d1069f137cd50e91f60` |
| abstraction | storage.svg | Revised: Larger comparison labels; no change in storage scope | 9.2 | `28d9ce2447fef3c9a3f36c727bf97c66d7e86c88de3bfbe331b70917e7dec40d` |
| image-annotation | brush-example.svg | Retained: Preserved reference calculation | 8.4 | `8380389d5bf8d0b4cab4baa38e8935ad1d14e405b24c2ddc2f7bc3689149d7c1` |
| image-annotation | mask.svg | Retained: Preserved synthetic comparison | 8.3 | `1767603f97ebcdbb42aefcac6322b62529884230bd79a9a2d92da985105da513` |
| image-annotation | computed-fill.svg | Retained: Preserved reference calculation | 7.3 | `592b3ab9908244b85fa255d9f0fa198a1175de95552f5739ffe348127b33a0c7` |
| image-annotation | tolerance-results.svg | Retained: Preserved reference computation | 6.3 | `ba06329198c27b539174bb7664ae9117b376635354e4eca6838e6ebfef9a661e` |
| image-annotation | mask-connectivity.svg | Retained: Preserved connectivity example | 7.6 | `de02a583a249a53c7880bd0c586a9a89cde3f4b2fe252d23a86838a3f7b5b314` |
| image-annotation | computed-edge.svg | Retained: Preserved reference calculation | 7.3 | `5dfe350cd4b83b0a981309d85c8f1ae820a491f360385a03436c2da2b9f148c0` |
| agent-annotation | agent.svg | Revised: Correct logical MCP request direction and separate protocol labels | 8.3 | `6b5c1d5decbae603f40f9cc1668f4851d240ccc81eae15fdfc46aeac4a95e683` |
| agent-annotation | prediction-contract.svg | Revised: Larger payload, explicit vertical stages | 11.3 | `26bdd1af29cb16d59940fa0064660ae404766d15493d10d013f5f635db392556` |
| agent-annotation | review.svg | Revised: Approval gives export eligibility, not automatic export; larger labels | 8.3 | `1d7db2ba31be82ad451132bb66b59f6ad8f893283d4e2572a6cfbc5232de7848` |

Deployment verification (2026-12-25): DEV commit `41a728c0a12e16280cac297ee0656d1fe9b1d70b`, Actions run [51719489319](https://github.com/zae-park/zae-park.github.io/actions/runs/51719489319) succeeded. Live DEV project page listed four articles, and all 21 referenced SVG images loaded successfully (9/3/6/3); revised MCP caption visible on the live article. Pending: independent visual acceptance, actual mobile-device touch/pan and resize testing. Do not treat local raster inspection as full viewer QA. Captions clarify request direction, example coordinates and project-local aggregation.
