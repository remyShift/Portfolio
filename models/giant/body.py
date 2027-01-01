"""The body under the clothes, and the axes that everything here shares.

They are those of the scene: x to the right of the visitor, y up, z towards the visitor. One unit is the size of a hand on a
giant 9.7 units high, from the ground to the collar.
"""

import numpy as np

FLOOR, WAIST = -7.35, -1.95
# Of the jacket: its hem, its collar, and how far a side goes around the chest from the zip.
HEM, COLLAR, HALF_ROUND = -2.2, 2.28, 3.0


def ease(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def smooth(start, end, value):
    return ease((value - start) / (end - start))


def mix(start, end, t):
    return start + (end - start) * t


def through(keys, x):
    """A value read between marks (x, value), without any angle."""
    marks, values = np.array(keys, float).T
    x = np.asarray(x, float)
    index = np.clip(np.searchsorted(marks, x) - 1, 0, len(marks) - 2)
    return mix(values[index], values[index + 1], smooth(marks[index], marks[index + 1], x))


def chest(s, y):
    """The surface that the jacket lies on, at `s` from the zip along the chest. The shader of the site has the same."""
    neck, hem = smooth(0.92, 1.74, y), 1 - smooth(-2.2, -1.8, y)
    waist = 0.17 * (1 - smooth(-1.7, 0.7, y))
    wide = mix(1.6, 0.7, neck) - 0.1 * hem - waist
    deep = mix(0.98, 0.64, neck) - 0.1 * hem
    turn = np.asarray(s) / 1.5
    return np.stack(np.broadcast_arrays(wide * np.sin(turn), y, deep * np.cos(turn)), -1)


# From the shoulder to the hand, which goes under the leather at the pocket.
ARM = np.array(
    [
        (0.5, 1.4, -0.1),
        (1.0, 1.28, -0.12),
        (1.48, 1.0, -0.14),
        (1.8, 0.4, -0.16),
        (1.98, -0.24, -0.12),
        (1.97, -0.68, 0.14),
        (1.74, -0.98, 0.52),
        (1.45, -1.13, 0.78),
        (1.16, -1.24, 0.85),
        (0.8, -1.33, 0.87),
    ]
)
# How much of it the sleeve covers, up to the wrist.
SLEEVE = 0.86


def along(points, count):
    """The same number of steps along a curve that goes through these points, each one as long as the others."""
    padded = np.vstack([2 * points[0] - points[1], points, 2 * points[-1] - points[-2]])
    places = np.linspace(0, len(points) - 1 - 1e-9, 2000)
    k, t = places.astype(int), (places % 1)[:, None]
    a, b, c, d = (padded[k + i] for i in range(4))
    curve = 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3)
    length = np.append(0, np.cumsum(np.linalg.norm(np.diff(curve, axis=0), axis=1)))
    steps = np.linspace(0, length[-1], count)
    return np.stack([np.interp(steps, length, curve[:, i]) for i in range(3)], 1)


def around(path, radius, turns):
    """A tube around a path: its rings, from the back of the arm, for `turns` from 0 to 1."""
    way = np.gradient(path, axis=0)
    way /= np.linalg.norm(way, axis=1, keepdims=True)
    aside = np.cross([0, 0, 1], way)
    aside /= np.linalg.norm(aside, axis=1, keepdims=True)
    front = np.cross(way, aside)
    angle = np.asarray(turns) * 2 * np.pi
    radius = np.asarray(radius)[:, None, None]
    return path[:, None] - radius * (aside[:, None] * np.sin(angle)[:, None] + front[:, None] * np.cos(angle)[:, None])
