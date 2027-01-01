"""The jeans: wide, longer than the leg, so they break on the shoes."""

import numpy as np

from body import FLOOR, WAIST, ease, mix, through
from denim import worn
from drape import Fabric, drape, uneven
from leg import Leg
from shapes import Piece

# In metres, z up, the visitor towards -y. The site shows them a little shorter than wide.
TOP, CROTCH, LONGER = 1.03, 0.785, 1.04
ACROSS, UP = 6.5, (WAIST - FLOOR) / TOP
# Half a waist, the bridge between the legs, then the rows of the hips and those of a leg.
HALF, BRIDGE, HIPS, LEG = 52, 15, 18, 84
AROUND = HALF + BRIDGE + 1
# Where the fabric of a leg starts, from the front of the hips: on its inner side, in the middle of the bridge.
INNER_SIDE = (BRIDGE + 1) // 2
# How much of the fabric the hips take, from the top.
FABRIC_OF_HIPS = 0.245
STANCE = [(0, 0.142), (0.45, 0.118), (0.86, 0.088)]
# How bumpy the fabric starts: folds of a perfect tube would be the same on both sides.
UNEVEN = 0.0035


def jeans():
    """The jeans, and each of their legs, for what is sewn on it."""
    points, faces, places = _pattern()
    points += uneven(points, 9) * UNEVEN
    cut = points.copy()
    hanging = points[:, 2] < TOP - 0.03
    cut[hanging, 2] = TOP - (TOP - points[hanging, 2]) * LONGER
    held = np.arange(len(points)) < 2 * 2 * HALF
    # Why it may cross itself: both legs start wider than the space between them, and would push each other away.
    fallen = drape(Fabric(points, faces, held, cut, meets_itself=False), _legs())
    fallen = np.stack([fallen[:, 0] * ACROSS, FLOOR + fallen[:, 2] * UP, -fallen[:, 1] * ACROSS], 1)
    corners = np.array(faces)
    # Each corner has its own place on the fabric: both sides of a seam are far from each other on it.
    place_of = np.empty((len(points), 2))
    place_of[corners.ravel()] = places.reshape(-1, 2)
    whole = Piece(
        "Jeans",
        "denim",
        fallen,
        corners.tolist(),
        places.reshape(-1, 2),
        rounded=1,
        # Enough of them to carry where the denim is worn, which is in their colours.
        kept=0.25,
        colours=worn(place_of),
    )
    return whole, {side: _leg_once_fallen(side, fallen) for side in (1, -1)}


def _leg_once_fallen(side, fallen):
    hips = fallen[: (HIPS + 1) * 2 * HALF].reshape(HIPS + 1, -1, 3)[:, (side * np.arange(HALF + 1)) % (2 * HALF)]
    # The bridge only starts with the leg: above it, the fabric of the front meets that of the back.
    bridge = np.repeat(mix(hips[:, :1], hips[:, -1:], 0.5), BRIDGE, 1)
    start = (HIPS + 1) * 2 * HALF + BRIDGE + (0 if side > 0 else LEG * AROUND)
    leg = fallen[start : start + LEG * AROUND].reshape(LEG, AROUND, 3)
    grid = np.roll(np.concatenate([np.concatenate([hips, bridge], 1), leg]), INNER_SIDE, 1)
    down = np.array([1 - _height_on_fabric(row) for row in range(len(grid))])
    return Leg(np.concatenate([grid, grid[:, :1]], 1), down)


def _pattern():
    """The points, the faces and the places of their corners: a waist, two legs, and a bridge between them."""
    turn = np.arange(2 * HALF) / (2 * HALF) * 2 * np.pi
    down = np.linspace(0, 1, HIPS + 1)
    wide, deep = through([(0, 0.166), (0.35, 0.192), (1, 0.2)], down), through([(0, 0.108), (0.35, 0.13), (1, 0.128)], down)
    hips = np.stack(
        [wide[:, None] * np.sin(turn), -deep[:, None] * np.cos(turn), np.repeat(mix(TOP, CROTCH, down)[:, None], 2 * HALF, 1)],
        -1,
    )
    number = np.arange(hips.size // 3).reshape(HIPS + 1, -1)
    faces, places = [], []
    for row in range(HIPS):
        for column in range(2 * HALF):
            after = (column + 1) % (2 * HALF)
            faces.append([number[row, column], number[row + 1, column], number[row + 1, after], number[row, after]])
            places.append(_place_on_hips(row, column))

    points = [hips.reshape(-1, 3)]
    front, back = hips[-1, 0], hips[-1, HALF]
    way = np.arange(1, BRIDGE + 1) / (BRIDGE + 1)
    bridge = np.stack([0 * way, mix(front[1], back[1], way), CROTCH - 0.028 * np.sin(np.pi * way)], 1)
    points.append(bridge)
    under = np.arange(len(bridge)) + hips.size // 3
    start = hips.size // 3 + len(bridge)
    for side in (1, -1):
        top = np.concatenate([number[-1][(side * np.arange(HALF + 1)) % (2 * HALF)], under[::-1]])
        first = np.concatenate(points[:2])[top]
        points.append(_leg(side, first))
        rings = np.vstack([top, start + np.arange(LEG * AROUND).reshape(LEG, -1)])
        start += LEG * AROUND
        some_faces, some_places = _faces_of_leg(side, rings)
        faces += some_faces
        places += some_places
    return np.concatenate(points), [[int(point) for point in face] for face in faces], np.array(places)


def _leg(side, first):
    """The rings of a leg, under its first one: the hip, then the bridge."""
    # Why its front is not under that of the hips: the fabric goes straight down from the belt, without turning around the leg.
    turn = 2 * np.pi * (np.arange(AROUND) + INNER_SIDE) / AROUND - np.pi / 2
    rings = []
    for row in range(1, LEG + 1):
        down = row / LEG
        height = CROTCH - (CROTCH - 0.06) * down
        centre = side * mix(0.1, through(STANCE, height), min(1, down * 5))
        radius = through([(0, 0.112), (0.45, 0.108), (1, 0.112)], down)
        ring = np.stack([centre + side * radius * np.sin(turn), -radius * 1.04 * np.cos(turn)], 1)
        ring = mix(first[:, :2], ring, ease(down * 5))
        rings.append(np.column_stack([ring, np.full(AROUND, height)]))
    return np.concatenate(rings)


def _faces_of_leg(side, rings):
    faces, places = [], []
    half = 0 if side > 0 else 0.5
    for row in range(LEG):
        high, low = _height_on_fabric(HIPS + row), _height_on_fabric(HIPS + row + 1)
        for column in range(AROUND):
            after = (column + 1) % AROUND
            left = half + (column + INNER_SIDE) % AROUND / AROUND / 2
            right = left + 1 / AROUND / 2
            face = [rings[row, column], rings[row + 1, column], rings[row + 1, after], rings[row, after]]
            place = [(left, high), (left, low), (right, low), (right, high)]
            faces.append(face[::side])
            places.append(place[::side])
    return faces, places


def _place_on_hips(row, column):
    """Half of the fabric is for each leg, from its inner side, then around by the front."""
    if column < HALF:
        left, right = column + INNER_SIDE, column + 1 + INNER_SIDE
    else:
        left, right = AROUND + 2 * HALF - column + INNER_SIDE, AROUND + 2 * HALF - column - 1 + INNER_SIDE
    left, right = left / AROUND / 2, right / AROUND / 2
    high, low = _height_on_fabric(row), _height_on_fabric(row + 1)
    return [(left, high), (left, low), (right, low), (right, high)]


def _height_on_fabric(row):
    if row <= HIPS:
        return 1 - FABRIC_OF_HIPS * row / HIPS
    return 1 - FABRIC_OF_HIPS - (1 - FABRIC_OF_HIPS) * (row - HIPS) / LEG


def _legs():
    """What the jeans fall on: legs, shoes, hips and the ground."""
    solids = []
    for side in (-1, 1):
        height = 0.02 + np.arange(45) * 0.02
        solids.append(
            _tube(
                np.stack([side * through(STANCE, height), through([(0, 0.02), (0.3, 0.018), (0.5, -0.012), (0.9, 0)], height)], 1),
                through([(0, 0.036), (0.1, 0.036), (0.33, 0.056), (0.48, 0.056), (0.8, 0.088), (0.92, 0.094)], height),
                through([(0, 0.042), (0.1, 0.04), (0.33, 0.06), (0.48, 0.062), (0.8, 0.092), (0.92, 0.1)], height),
                height,
            )
        )
        up = np.linspace(-np.pi / 2 + 0.05, np.pi / 2 - 0.05, 20)
        solids.append(
            _tube(np.tile([side * 0.146, -0.075], (20, 1)), 0.056 * np.cos(up), 0.16 * np.cos(up), 0.03 + 0.05 * np.sin(up))
        )
    height = 0.86 + np.arange(13) * 0.02
    solids.append(
        _tube(
            np.zeros((13, 2)),
            through([(0.82, 0.165), (0.93, 0.176), (1.1, 0.158)], height),
            through([(0.82, 0.1), (0.93, 0.112), (1.1, 0.1)], height),
            height,
        )
    )
    ground = np.array([1.5, 0.001])
    solids.append(_tube(np.zeros((2, 2)), ground, ground, np.zeros(2)))
    return solids


def _tube(centres, wide, deep, height, sides=40):
    """Rings from the lowest one, given from the highest: a solid pushes the fabric to the side that its faces look at."""
    turn = np.arange(sides) / sides * 2 * np.pi
    return np.stack(
        [
            centres[:, :1] + wide[:, None] * np.cos(turn),
            centres[:, 1:] + deep[:, None] * np.sin(turn),
            np.repeat(height[:, None], sides, 1),
        ],
        -1,
    )[::-1]
