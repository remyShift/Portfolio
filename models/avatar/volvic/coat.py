"""The coat of Volvic: ginger with darker stripes, white under him, and every hair drawn where it lies."""
import numpy as np
from shape import A, EYES, measure, opening

GINGER, LIGHT, DARK = A(.76, .43, .2), A(.9, .66, .42), A(.56, .27, .1)
WHITE, PINK, INSIDE = A(.95, .93, .89), A(.83, .5, .46), A(.85, .62, .55)
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def noise(p, seed=0):
    "Soft noise, from -1 to 1."
    i = np.floor(p).astype(np.int64); f = p - i; f = f * f * (3 - 2 * f); total = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                w = np.abs(1 - a - f[:, 0]) * np.abs(1 - b - f[:, 1]) * np.abs(1 - c - f[:, 2])
                total = total + w * dice(i + [a, b, c], seed)
    return total * 2 - 1


def dice(i, seed):
    h = (i[:, 0] * 73856093) ^ (i[:, 1] * 19349663) ^ (i[:, 2] * 83492791) ^ (seed * 2654435761)
    h = (h ^ (h >> 13)) * 1274126177 & 0xffffffff
    return ((h ^ (h >> 16)) & 0xffffff) / 0xffffff


def read(p, normal):
    "For each point of his skin: its colour, the way of its hair, and how high the hair stands there."
    _, parts, q = measure(p, True)
    near = np.stack([np.exp(-np.maximum(d, 0) / .035) for _, _, d, _ in parts])
    share = near / near.sum(0)
    flow = sum(w[:, None] * f for w, (_, _, _, f) in zip(share, parts))
    flow += .25 * np.stack([noise(p * 5, s) for s in (1, 2, 3)], 1)
    flow -= normal * (flow * normal).sum(1)[:, None]
    flow /= np.maximum(np.linalg.norm(flow, axis=1), 1e-6)[:, None]
    of = lambda *names: sum(w for w, (n, _, _, _) in zip(share, parts) if n in names)
    hair = strands(p, flow)
    return coat(p, q, normal, of, hair), flow, hair


def strands(p, flow):
    "Noise drawn out along the fur, in tufts and in hairs."
    total = 0
    for size, steps, weight in ((95, 9, .62), (38, 7, .38)):
        line = sum(noise((p + flow * s / size * 1.1) * size, 5) for s in range(-steps, steps + 1))
        total = total + weight * line / np.sqrt(2 * steps + 1)
    return np.clip(total * 1.5, -1, 1)


def coat(p, q, normal, of, hair):
    x, y, z = p.T
    wave = .05 * noise(p * 4, 8) + .02 * noise(p * 13, 9)
    # no stripe of a cat is straight, whole or as dark as the next one
    stray = .11 * noise(p * 3.1, 11) + .05 * noise(p * 7, 12)
    broken = smooth(-.55, .35, noise(p * A(4.5, 2.6, 2.6), 13) + .5 * noise(p * 9, 14))
    head = of('skull', 'cheek', 'muzzle', 'bridge', 'ear', 'nose')
    tail = of('tail')
    legs = of('frontLeft', 'frontRight', 'backLeft', 'backRight')
    # bands across his back and his flanks, rings on his legs and his tail
    band = np.sin(24 * (x + wave * 1.3 + stray + .1 * y)) * smooth(-.2, .06, y + wave)
    ring = np.sin(30 * (np.where(tail > .5, x * .9 + y * 1.2, y) + wave * .5 + stray * .5))
    brow = np.sin(62 * np.abs(q[:, 0]) + 1.5 + wave * 8) * smooth(.06, .13, q[:, 1]) * smooth(.02, .1, q[:, 2])
    side = np.sin(44 * (q[:, 1] + .45 * np.abs(q[:, 0])) + wave * 6) * smooth(.13, .2, np.abs(q[:, 0])) * smooth(.02, -.03, q[:, 1]) * .8
    stripe = (1 - head) * ((1 - np.maximum(tail, legs)) * band + np.maximum(tail, legs) * ring) + head * np.maximum(brow, side)
    # the dark hairs lie among the ginger ones: a stripe has no edge
    stripe = smooth(-.35, 1.15, stripe + .5 * hair + .25 * noise(p * 22, 15)) * (head + (1 - head) * (.25 + .75 * broken))
    light = np.clip(.35 * smooth(.1, -.25, y) + .18 * noise(p * 3, 4) + .2, 0, 1)
    color = GINGER + (LIGHT - GINGER) * light[:, None]
    color = color + (DARK - color) * (.72 * stripe)[:, None]
    # white: under him, his socks, his bib, his muzzle and a blaze up his brow, the tip of his tail
    edge = wave * .9 + .035 * hair
    under = smooth(-.1, -.19, y + edge + .05 * normal[:, 1]) * (1 - legs * .85)
    socks = np.maximum(smooth(-.42, -.52, y + edge), smooth(.78, .88, x + edge) * smooth(-.25, -.33, y)) * (legs > .3)
    bib = smooth(.38, .5, x + edge) * smooth(.34, .2, y + edge) * smooth(.06, .1, z + .4 * (x - .4) + edge) * (1 - head) * (1 - legs * .6)
    face = smooth(.012, -.012, np.abs(q[:, 0]) - .03 - np.maximum(0, -q[:, 1] + .015) * 1.15 + edge * .5) * smooth(.15, .09, q[:, 1]) * smooth(.03, .1, q[:, 2])
    chin = smooth(-.1, -.15, q[:, 1] + edge * .5)
    tip = smooth(-1.1, -1.03, x + edge) * (tail > .5) * (y > .6)
    white = np.clip(np.maximum.reduce([under * (1 - head), socks, bib, face * head, chin * head, tip]), 0, 1)
    color = color + (WHITE - color) * white[:, None]
    # every hair is lighter at its end, darker where it goes under the others
    color = color * (1 + (.2 + .05 * (1 - white)) * hair - .05)[:, None]
    ear = of('ear') * smooth(.1, .5, normal @ front(q)) * smooth(.17, .2, q[:, 1])
    color = color + (INSIDE * (1 + .1 * hair)[:, None] - color) * (.85 * smooth(.3, .8, ear))[:, None]
    nose = of('nose') * smooth(.235, .245, q[:, 2]) * smooth(.034, .027, np.abs(q[:, 0]) + .6 * np.maximum(0, -.055 - q[:, 1]))
    color = color + (PINK - color) * smooth(.2, .4, nose)[:, None]
    mouth = np.exp(-((np.abs(q[:, 0]) * .55 - .112 - q[:, 1] * 1 - .0) / .006) ** 2) * smooth(.19, .22, q[:, 2]) * smooth(.06, .05, np.abs(q[:, 0]))
    split = np.exp(-(q[:, 0] / .004) ** 2) * smooth(-.068, -.075, q[:, 1]) * smooth(-.118, -.112, q[:, 1]) * smooth(.2, .23, q[:, 2])
    color = color * (1 - .55 * np.clip(mouth + split, 0, 1))[:, None]
    for eye in EYES:  # the dark line around his eyes, then the pale fur
        gap = opening(q, eye)
        color = color + (LIGHT - color) * (.5 * smooth(.035, .015, gap) * (1 - white))[:, None]
        color = color * (1 - .7 * smooth(.008, .003, gap))[:, None]
    return np.clip(color, 0, 1)


def front(q):
    from shape import TURNED
    return TURNED @ A(0, 0, 1)
