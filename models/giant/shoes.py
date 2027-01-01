"""The shoes: Air Max 180, black with a pink sole."""

import numpy as np

from body import FLOOR, along, mix, through
from shapes import as_parts, grid_piece, joined

SOLE, LENGTH = 0.34, 2.05
RISE = [(0, 0.02), (0.12, 0.2), (0.4, 0.33), (0.75, 0.47), (1.1, 0.74), (1.4, 0.98), (2.05, 0.9)]
# From the ground up: how high, how far out.
SOLE_PROFILE = np.array(
    [(0, -0.05), (0.03, 0.02), (0.09, 0.035), (0.1, 0.015), (0.2, 0.065), (0.3, 0.04), (0.37, -0.02), (0.375, -0.14)]
)
NAMES = {-1: "Left", 1: "Right"}


def shoes():
    pieces = []
    for side, name in NAMES.items():
        across, back = np.meshgrid(np.linspace(0, 1, 44), np.linspace(1, 0, 60))
        pieces.append(grid_piece(f"{name}Shoe", "upper", _stand(_top(across, back * LENGTH), side)))
        around, up = np.meshgrid(np.linspace(0, 1, 110), np.linspace(1, 0, 20))
        pieces.append(grid_piece(f"{name}Sole", "sole", _stand(_sole(around, up), side)))
        pieces.append(joined(f"{name}Laces", "laces", [as_parts(_stand(lace, side)) for lace in _laces()]))
    return pieces


def _stand(points, side):
    """On the ground, the toes a little outwards."""
    turn = side * 0.13
    x, z = points[..., 0], points[..., 2]
    return np.stack(
        [side * 0.95 + x * np.cos(turn) + z * np.sin(turn), FLOOR + points[..., 1], 1.72 + z * np.cos(turn) - x * np.sin(turn)],
        -1,
    )


def _half_width(back):
    """Of the shoe, from its toe to its heel. Narrower under the arch."""
    egg = np.maximum(0, 1 - np.abs(back / LENGTH * 2 - 1) ** 2.7) ** 0.42
    return 0.39 * egg * (1 - 0.1 * np.exp(-(((back - 1.25) / 0.35) ** 2))) * mix(1.06, 0.9, back / LENGTH)


def _top(across, back):
    turn = np.clip(across, 0, 1) * np.pi
    wide = _half_width(np.clip(back, 0.02, LENGTH - 0.02)) * 0.95
    aside = -wide * np.sign(np.cos(turn)) * np.abs(np.cos(turn)) ** 0.8
    height = SOLE - 0.05 + through(RISE, back) * np.maximum(0, np.sin(turn)) ** 0.62
    return np.stack(np.broadcast_arrays(aside, height, -np.asarray(back, float)), -1)


def _sole(around, up):
    turn = around * 2 * np.pi
    back = LENGTH / 2 - LENGTH / 2 * np.cos(turn)
    marks = np.linspace(0, 1, len(SOLE_PROFILE))
    height, out = np.interp(up, marks, SOLE_PROFILE[:, 0]), np.interp(up, marks, SOLE_PROFILE[:, 1])
    toe = 0.1 * np.clip((0.5 - back) / 0.5, 0, 1) ** 2 * (1 - height)
    wide = np.sign(np.sin(turn)) * _half_width(np.clip(back, 0, LENGTH)) * (1 + out / 0.4)
    return np.stack([wide, height + toe, -LENGTH / 2 - (back - LENGTH / 2) * (1 + out / LENGTH * 2)], -1)


def _laces():
    laces = []
    for row in range(5):
        for side in (1, -1):
            across = np.array([0.34, 0.42, 0.5, 0.58, 0.66])
            points = _top(across if side > 0 else 1 - across, 0.6 + row * 0.13 + np.arange(5) * 0.03)
            laces.append(_cord(points + [0, 0.028 + (0.02 if side > 0 else 0), 0]))
    knot = _top(np.array([0.5]), np.array([0.98]))[0] + [0, 0.03, 0]
    for side in (-1, 1):
        loop = [(0, 0.05, 0), (0.12, 0.07, 0.02), (0.27, 0, 0.08), (0.28, -0.07, 0.17), (0.13, 0, 0.12), (0, 0.06, 0)]
        end = [(0, 0.05, 0), (0.06, 0, 0.12), (0.13, -0.12, 0.27), (0.24, -0.27, 0.36)]
        laces += [_cord(np.array(points) * [side, 1, 1] + knot) for points in (loop, end)]
    return laces


def _cord(points, radius=0.03):
    path = along(np.asarray(points, float), 14)
    way = np.gradient(path, axis=0)
    way /= np.linalg.norm(way, axis=1, keepdims=True)
    aside = np.cross(way, [0.1, 0.9, 0.3])
    aside /= np.linalg.norm(aside, axis=1, keepdims=True)
    up = np.cross(aside, way)
    turn = np.linspace(0, 2 * np.pi, 7)[:, None]
    return path[:, None] + radius * (aside[:, None] * np.cos(turn) + up[:, None] * np.sin(turn))
