"""The body of Volvic, afloat: round shapes that melt into each other, what bone holds each, and which way his fur lies."""
import numpy as np

A = lambda *v: np.array(v, np.float32)
# His head looks at the visitor, a little towards the avatar, which is on his left.
YAW, NOD, TILT = 0.5, 0.06, -0.16
HEAD = A(.9, .36, .13)


def turn(yaw, nod, tilt):
    c, s = np.cos, np.sin
    y = np.array([[c(yaw), 0, s(yaw)], [0, 1, 0], [-s(yaw), 0, c(yaw)]])
    x = np.array([[1, 0, 0], [0, c(nod), -s(nod)], [0, s(nod), c(nod)]])
    z = np.array([[c(tilt), -s(tilt), 0], [s(tilt), c(tilt), 0], [0, 0, 1]])
    return (y @ x @ z).astype(np.float32)


TURNED = turn(YAW, NOD, TILT)
on_head = lambda *v: HEAD + TURNED @ A(*v)

# name, bone, points with their radius, how deep it is for its width, how softly it melts
TUBES = [
    ('body', 'body', [(-.66, -.02, 0, .25), (-.42, .05, 0, .275), (-.1, .09, 0, .27), (.22, .06, 0, .275), (.5, .05, .01, .255)], .84, .1),
    ('neck', 'head', [(.5, .1, .01, .22), (.72, .25, .07, .18), (.84, .33, .11, .17)], .95, .1),
    ('frontLeft', 'frontLeft', [(.5, -.04, -.12, .14), (.6, -.3, -.15, .1), (.86, -.43, -.13, .066), (.98, -.43, -.12, .062)], .9, .07),
    ('frontRight', 'frontRight', [(.46, -.06, .13, .145), (.43, -.36, .17, .1), (.6, -.6, .18, .068), (.66, -.7, .18, .062)], .9, .07),
    ('backLeft', 'backLeft', [(-.6, -.04, -.12, .2), (-.5, -.3, -.17, .14), (-.72, -.52, -.16, .072), (-.66, -.74, -.15, .058)], .8, .07),
    ('backRight', 'backRight', [(-.62, -.05, .13, .2), (-.36, -.3, .19, .145), (-.52, -.58, .19, .073), (-.38, -.76, .19, .058)], .8, .07),
]
TAIL = [(-.8, .03, 0, .09), (-1.02, .1, .01, .08), (-1.2, .28, .03, .076), (-1.27, .52, .05, .078), (-1.2, .72, .07, .078), (-1.06, .85, .09, .072), (-.92, .87, .1, .045)]
# name, bone, middle, radii, softness. Those of the head are in its own axes: x to his left, z to his nose.
BALLS = [
    ('frontLeft', 'frontLeft', (1.05, -.425, -.115), (.095, .068, .075), .04),
    ('frontRight', 'frontRight', (.72, -.77, .2), (.075, .085, .078), .04),
    ('backLeft', 'backLeft', (-.6, -.82, -.13), (.095, .07, .074), .04),
    ('backRight', 'backRight', (-.3, -.82, .21), (.1, .066, .074), .04),
]
ON_HEAD = [
    ('skull', (0, .02, -.03), (.235, .215, .235), .05),
    ('cheek', (.115, -.055, .05), (.13, .125, .13), .06),
    ('cheek', (-.115, -.055, .05), (.13, .125, .13), .06),
    ('muzzle', (.05, -.095, .19), (.07, .058, .068), .035),
    ('muzzle', (-.05, -.095, .19), (.07, .058, .068), .035),
    ('muzzle', (0, -.145, .165), (.05, .042, .055), .04),
    ('bridge', (0, -.01, .17), (.048, .07, .085), .05),
]
NOSE = (0, -.055, .262)
EYES = [(.094, .03, .13), (-.094, .03, .13)]
EYE = .07


def rounded(points, steps=4):
    "The same way, without its corners."
    p = np.array([points[0], *points, points[-1]], np.float32)
    t = np.linspace(0, 1, steps, endpoint=False)[:, None]
    bends = [
        .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3)
        for a, b, c, d in zip(p, p[1:], p[2:], p[3:])
    ]
    return [*np.concatenate(bends), p[-1]]


def cut(name, bones, points, deep, k):
    "A way shared between several bones, one after the other."
    way, size = rounded(points), 4 * (len(points) - 1) // len(bones)
    return [(name, bone, way[i * size : (i + 1) * size + 1], deep, k if i == 0 else .004) for i, bone in enumerate(bones)]


SKINNY = [(name, bone, rounded(points), deep, k) for name, bone, points, deep, k in TUBES]
SKINNY += cut('tail', ['tail1', 'tail2', 'tail3'], TAIL, 1, .06)


def melt(one, other, k):
    way = np.clip(.5 + .5 * (other - one) / k, 0, 1)
    return other * (1 - way) + one * way - k * way * (1 - way)


def along(p, a, b):
    ab = b - a
    return np.clip(((p - a) @ ab) / (ab @ ab), 0, 1)


def tube(p, points, deep):
    far = np.full(len(p), 9, np.float32)
    flow = np.zeros_like(p)
    for one, other in zip(points, points[1:]):
        a, b = A(*one[:3]), A(*other[:3])
        t = along(p, a, b)
        off = p - (a + t[:, None] * (b - a))
        off[:, 2] /= deep
        d = np.linalg.norm(off, axis=1) - (one[3] + t * (other[3] - one[3]))
        near = d < far
        far = np.where(near, d, far)
        flow[near] = (b - a) / np.linalg.norm(b - a)
    return far, flow


def ball(p, middle, radii):
    q = (p - A(*middle)) / A(*radii)
    r = np.linalg.norm(q, axis=1)
    return (r - 1) * min(radii) * np.where(r > 1, 1.1, 1)


def ear(q, side):
    "A pointed shell, open to the front."
    base, tip = A(.145 * side, .14, -.03), A(.225 * side, .35, -.04)
    t = along(q, base, tip)
    off = q - (base + t[:, None] * (tip - base))
    out = np.sqrt((off[:, 0] / 1) ** 2 + (off[:, 2] / .5) ** 2 + off[:, 1] ** 2) - (.118 * (1 - t) ** .75 + .008)
    hollow = np.sqrt(off[:, 0] ** 2 + ((off[:, 2] - .05) / .7) ** 2 + off[:, 1] ** 2) - .1 * (1 - t) ** .75
    return np.maximum(out * .75, -hollow)


def measure(p, full=False):
    "How far each point is from his skin. Full: also what holds it, which part it is, and which way the fur lies there."
    total = np.full(len(p), 9, np.float32)
    parts = []
    q = (p - HEAD) @ TURNED
    for name, bone, points, deep, k in SKINNY:
        d, flow = tube(p, points, deep)
        if name == 'body': flow = flow * -1 + A(0, -.55, 0)
        if name == 'neck': flow = flow * -1
        total = melt(d, total, k)
        parts.append((name, bone, d, flow))
    for name, bone, middle, radii, k in BALLS:
        d = ball(p, middle, radii)
        total = melt(d, total, k)
        parts.append((name, bone, d, np.broadcast_to(A(.6, -.6, 0) if 'front' in name else A(.8, -.4, 0), p.shape)))
    away = q - A(0, -.05, .33)
    from_nose = (away / np.linalg.norm(away, axis=1)[:, None]) @ TURNED.T
    for name, middle, radii, k in ON_HEAD:
        d = ball(q, middle, radii)
        total = melt(d, total, k)
        parts.append((name, 'head', d, from_nose))
    for side in (1, -1):
        d = ear(q, side)
        total = melt(d, total, .025)
        parts.append(('ear', 'head', d, np.broadcast_to(TURNED @ A(.25 * side, 1, 0), p.shape)))
    for eye in EYES:  # where his eyes go in
        total = np.maximum(total, -opening(q, eye))
    d = ball(q, NOSE, (.026, .019, .02))
    total = melt(d, total, .012)
    parts.append(('nose', 'head', d, from_nose))
    return (total, parts, q) if full else total


def opening(q, eye):
    "How far from the gap between his eyelids, which goes up towards his ear."
    off = q - A(*eye)
    lean = .28 * np.sign(eye[0])
    wide, high = off[:, 0] * np.cos(lean) + off[:, 1] * np.sin(lean), off[:, 1] * np.cos(lean) - off[:, 0] * np.sin(lean)
    return (np.sqrt((wide / .05) ** 2 + (high / .043) ** 2 + (np.minimum(off[:, 2], 0) / .075) ** 2) - 1) * .043


# Where each bone turns, and what holds it.
BONES = {
    'body': (None, A(0, 0, 0)),
    'head': ('body', A(.66, .2, .04)),
    'tail1': ('body', A(-.8, .03, 0)),
    'tail2': ('tail1', A(-1.2, .28, .03)),
    'tail3': ('tail2', A(-1.2, .72, .07)),
    'frontLeft': ('body', A(.5, -.04, -.12)),
    'frontRight': ('body', A(.46, -.06, .13)),
    'backLeft': ('body', A(-.6, -.04, -.12)),
    'backRight': ('body', A(-.62, -.05, .13)),
}


def holds(p):
    "How much each bone holds each point."
    _, parts, _ = measure(p, True)
    near = {bone: np.full(len(p), 1e-9) for bone in BONES}
    for _, bone, d, _ in parts:
        near[bone] = np.maximum(near[bone], np.exp(-np.maximum(d, 0) / .05))
    whole = sum(near.values())
    return {bone: w / whole for bone, w in near.items()}


def surface(step):
    "The skin as a mesh: one point in each cell that it crosses."
    low, high = A(-1.45, -1, -.5), A(1.3, 1.05, .62)
    n = np.ceil((high - low) / step).astype(int)
    axes = [low[i] + step * np.arange(n[i]) for i in range(3)]
    field = np.empty(n, np.float32)
    yz = np.stack(np.meshgrid(axes[1], axes[2], indexing='ij'), -1).reshape(-1, 2).astype(np.float32)
    for i, x in enumerate(axes[0]):
        field[i] = measure(np.c_[np.full(len(yz), x, np.float32), yz]).reshape(n[1], n[2])
    inside = field < 0
    corners = [(a, b, c) for a in (0, 1) for b in (0, 1) for c in (0, 1)]
    at = lambda f, o: f[o[0]:n[0] - 1 + o[0], o[1]:n[1] - 1 + o[1], o[2]:n[2] - 1 + o[2]]
    count = sum(at(inside, o).astype(np.int8) for o in corners)
    cells = np.argwhere((count > 0) & (count < 8))
    number = np.full(n - 1, -1)
    number[tuple(cells.T)] = np.arange(len(cells))
    total, hits = np.zeros((len(cells), 3)), np.zeros(len(cells))
    for o in corners:
        for axis in range(3):
            if o[axis]: continue
            e = list(o); e[axis] = 1
            f0, f1 = field[tuple((cells + o).T)], field[tuple((cells + e).T)]
            cross = (f0 < 0) != (f1 < 0)
            t = np.where(cross, f0 / np.where(cross, f0 - f1, 1), 0)
            point = np.array(o, float) + t[:, None] * np.eye(3)[axis]
            total += point * cross[:, None]; hits += cross
    points = low + step * (cells + total / hits[:, None])
    faces = []
    for axis in range(3):
        b, c = (axis + 1) % 3, (axis + 2) % 3
        f = np.moveaxis(inside, axis, 0)
        edge = np.argwhere(f[:-1] != f[1:])
        idx = np.empty_like(edge); order = [axis] + [i for i in range(3) if i != axis]
        for k, o in enumerate(order): idx[:, o] = edge[:, k]
        idx = idx[(idx[:, b] > 0) & (idx[:, c] > 0)]
        flip = inside[tuple(idx.T)]
        eb, ec = np.eye(3, dtype=int)[b], np.eye(3, dtype=int)[c]
        quad = np.stack([number[tuple((idx - s).T)] for s in (eb + ec, ec, 0 * eb, eb)], 1)
        quad[~flip] = quad[~flip][:, ::-1]
        faces.append(quad)
    return points.astype(np.float32), np.concatenate(faces)
