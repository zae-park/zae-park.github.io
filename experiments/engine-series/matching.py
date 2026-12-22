from run import np, save, table, torch
from zae_engine.metrics.bijective import (
    BijectiveMetrix,
    RunLengthCodec,
    arg_nearest,
    giou,
)


def array(intervals):
    x = np.zeros(480, dtype=np.int64)
    for a, b, c in intervals:
        x[a : b + 1] = c
    return x


first = (20, 59, 1)
second = (100, 139, 2)
labels = [first, second]
cases = {
    name: (pred, labels)
    for name, pred in {
        "normal": labels,
        "shift": [(25, 64, 1), second],
        "split": [(20, 47, 1), (55, 59, 1), second],
        "merge": [(20, 139, 1)],
        "miss": [first],
        "extra": labels + [(180, 209, 2)],
        "wrong_class": [(20, 59, 2), second],
        "none": [],
    }.items()
}
cases.update(
    {
        "one_way": ([first, (90, 149, 2)], [first, (112, 149, 2)]),
        "tie_threshold": ([(10, 40, 1)], [(20, 50, 1)]),
        "rle": ([(10, 12, 2), (18, 23, 1), (30, 30, 2)], [(10, 23, 1)]),
        "nearest_not_best": ([(10, 15, 1), (23, 95, 1)], [(16, 95, 1)]),
        "reference_x_as_indices": (
            [(96, 221, 1), (234, 288, 1), (350, 445, 2)],
            [(108, 280, 1), (342, 437, 2)],
        ),
        "reference_pattern": (
            [(96, 221, 1), (234, 288, 1), (350, 445, 2)],
            [(108, 235, 1), (342, 437, 2)],
        ),
    }
)


def runs(rs):
    return [[int(r.start_index), int(r.end_index), int(r.value)] for r in rs]


def trace(xs, ys):
    if not ys:
        return []
    starts = torch.tensor([v[0] for v in ys])
    rows = []
    for i, x in enumerate(xs):
        j = int(arg_nearest(starts, x[0])[0])
        values = [float(giou(np.array(x[:2]), np.array(y[:2]))[0]) for y in ys]
        rows.append(
            dict(
                src=i,
                nearest=j,
                distances=[abs(x[0] - y[0]) for y in ys],
                scores=values,
                accepted=values[j] > 0.5,
            )
        )
    return rows


data = {}
metrics = []
for name, (p, g) in cases.items():
    pred, gt = array(p), array(g)
    m = BijectiveMetrix(pred, gt, 2)
    P, G = runs(m.pred_runs), runs(m.label_runs)
    forward, backward, mutual = [
        t.tolist()
        for t in (m.injective_run_pair, m.surjective_run_pair, m.bijective_run_pair)
    ]
    F, B = trace(P, G), trace(G, P)
    assert [v[:2] for v in forward] == [
        [r["src"], r["nearest"]] for r in F if r["accepted"]
    ]
    assert [v[:2] for v in backward] == [
        [r["nearest"], r["src"]] for r in B if r["accepted"]
    ]
    assert mutual == [x for x in forward if x in backward]
    matched = len(mutual)
    correct = sum(a == b for _, _, a, b in mutual)
    metrics.append(
        dict(
            case=name,
            point_accuracy=float((pred == gt).mean()),
            pred=len(P),
            gt=len(G),
            forward=len(forward),
            backward=len(backward),
            pairs=matched,
            correct=correct,
            matched_accuracy=correct / matched if matched else None,
            upstream_acc=float(m.bijective_acc),
            upstream_f1=float(m.bijective_f1),
            coverage=matched / len(G) if G else None,
            detection_f1=2 * matched / (len(P) + len(G)),
            class_aware_f1=2 * correct / (len(P) + len(G)),
        )
    )
    data[name] = dict(
        pred_input=p,
        label_input=g,
        merged=runs(
            RunLengthCodec(base_class=0, merge_closed=True, tol_merge=5)
            .encode(pred.tolist(), sense=2)
            .raw()
        ),
        pred=P,
        label=G,
        forward_trace=F,
        backward_trace=B,
        forward=forward,
        backward=backward,
        mutual=mutual,
        matched_matrix=m.bijective_mat,
        injective_matrix=m.injective_mat,
        surjective_matrix=m.surjective_mat,
    )
assert len(data["one_way"]["forward"]) > len(data["one_way"]["mutual"])
assert len(data["reference_pattern"]["mutual"]) == 2
save("07-matching", data)
table("07-metrics", metrics)
