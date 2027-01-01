"""The jacket: two sides that the site opens, two sleeves, and a hood at rest behind the neck."""

import numpy as np

from body import ARM, COLLAR, HALF_ROUND, HEM, along, around, chest, mix, smooth, through
from drape import Fabric, drape
from paint import noise
from shapes import boxes, close, grid_faces, grid_piece, joined, lifted

METRE = 6.5
# The band of ribs at the bottom, held tight on the hips.
RIBS = -1.84
# The thickness of the leather, off the chest.
LEATHER = 0.05
AROUND, DOWN = 150, 80


def to_metres(points):
    return np.stack([points[..., 0], -points[..., 2], points[..., 1]], -1) / METRE


def to_scene(points, shape):
    return (np.stack([points[:, 0], points[:, 2], -points[:, 1]], -1) * METRE).reshape(shape)


def drop(grid, cut, held, solid, **stiffness):
    """A closed grid of fabric, dropped on another one."""
    faces = grid_faces(*grid.shape[:2], closed=True)
    fabric = Fabric(to_metres(grid).reshape(-1, 3), faces, held, to_metres(cut).reshape(-1, 3), **stiffness)
    return to_scene(drape(fabric, [to_metres(solid)], frames=40), grid.shape)


def uneven(grid, seed, amount=0.006):
    return grid + np.random.default_rng(seed).normal(0, amount, grid.shape)


def out_of_chest(s, y):
    """The way out of the chest, at each point."""
    aside = chest(s + 0.01, y) - chest(s - 0.01, y)
    down = chest(s, y - 0.01) - chest(s, y + 0.01)
    out = np.cross(down, aside)
    return out / np.linalg.norm(out, axis=-1, keepdims=True)


def jacket_sides():
    """Both sides, given by how far a point is from the zip, how high it is and how far off the chest."""
    s = (np.arange(AROUND) + 0.5) / AROUND * 3 * np.pi - 1.5 * np.pi
    s, y = np.meshgrid(s, np.linspace(COLLAR, HEM, DOWN))
    ribs = smooth(RIBS + 0.06, RIBS - 0.06, y)[..., None]
    worn = uneven(mix(chest(s, y) + out_of_chest(s, y) * LEATHER, chest(s, y) * [0.99, 1, 0.99], ribs), 3)
    cut = chest(s, y) * [1.16, 1, 1.16]
    cut[..., 1] = COLLAR - (COLLAR - y) * 1.1
    held = np.maximum((y > 1.5) | (y < RIBS), (np.abs(s) < 0.08) * 0.9)
    solid_s, solid_y = np.meshgrid(np.arange(60) / 60 * 3 * np.pi, np.linspace(COLLAR, HEM - 0.3, 40))
    fallen = drop(worn, cut, held, chest(solid_s, solid_y) * [0.96, 1, 0.96], bending=8)
    return {side: _side(fallen, s, y, side) for side in (-1, 1)}


def _side(fallen, s, y, side):
    """One side as the site wants it: where each point is along the chest, how high, and how far from it."""
    mine = np.flatnonzero((s[0] * side > 0) & (np.abs(s[0]) < HALF_ROUND + 0.15))
    mine = mine[np.argsort(np.abs(s[0][mine]))]
    points, start = fallen[:, mine] * [side, 1, 1], np.abs(s[:, mine])
    along_chest, height = _turn_of(points), points[..., 1]
    # Why: past the back, the turn would jump to the other side.
    along_chest = np.where(np.abs(along_chest - start) > 1, start, along_chest)
    off = np.sum((points - chest(along_chest, height)) * out_of_chest(along_chest, height), -1)
    # The edge that carries the teeth of the zip is straight and thin.
    edge = smooth(0.0, 0.16, start)
    along_chest = mix(start, along_chest, edge)
    height = mix(y[:, mine], height, edge * smooth(HEM, HEM + 0.3, y[:, mine]) * smooth(COLLAR, COLLAR - 0.3, y[:, mine]))
    off = mix(0.012, np.maximum(off, 0.02), edge)
    at_zip = np.stack([0 * height[:, 0], y[:, 0], 0 * height[:, 0] + 0.004], -1)[:, None]
    grid = np.concatenate([at_zip, np.stack([along_chest, height, off], -1)], 1)
    places = np.concatenate([np.stack([0 * y[:, 0], y[:, 0]], -1)[:, None], np.stack([start, y[:, mine]], -1)], 1)
    return grid, (places - [0, HEM]) / [HALF_ROUND, COLLAR - HEM]


def _turn_of(points):
    """How far along the chest a point is: the turn whose ray goes through it."""
    middle = chest(np.full_like(points[..., 1], 0.75 * np.pi), points[..., 1])[..., 0]
    deep = chest(np.zeros_like(points[..., 1]), points[..., 1])[..., 2]
    return np.arctan2(points[..., 0] / middle, points[..., 2] / deep) * 1.5


def side_pieces(side, grid, places):
    name = "Right" if side > 0 else "Left"
    flat = {"shaded": False}
    s, y = np.meshgrid(np.linspace(0, HALF_ROUND, 30), np.linspace(COLLAR, HEM, 40))
    lining = np.stack([s, y, np.full_like(s, -0.05)], -1)
    return [
        grid_piece(f"{name}Side", "leather", grid, places=places, flipped=side < 0, **flat),
        grid_piece(f"{name}Lining", "lining", lining, places=lining[..., :2] * 1.3, flipped=side > 0, **flat),
        _teeth(f"{name}Teeth", side),
        _tape(f"{name}Tape", side),
    ]


def _teeth(name, side):
    height = np.arange(HEM + 0.03 + (0.0175 if side > 0 else 0), COLLAR - 0.02, 0.035)
    centres = np.stack([np.full_like(height, -0.002), height, np.full_like(height, 0.034)], 1)
    return _flat_boxes(name, "metal", boxes(centres, (0.078, 0.021, 0.055)), side)


def _tape(name, side):
    count = 120
    high = (COLLAR - HEM) / count
    height = HEM + (np.arange(count) + 0.5) * high
    centres = np.stack([np.full(count, 0.045), height, np.full(count, -0.054)], 1)
    # Thick enough for the folds of the lining not to come through it.
    return _flat_boxes(name, "tape", boxes(centres, (0.15, high * 1.02, 0.1)), side)


def _flat_boxes(name, fabric, box, side):
    points, faces, places = box
    if side < 0:
        faces = [face[::-1] for face in faces]
    return joined(name, fabric, [(points, faces, places)], shaded=False, smooth=False)


def signs(grid, places):
    """The three silver signs, printed on the side that is on the left of the visitor. They follow its folds."""
    start, size = np.array([0.28, 0.22]), np.array([0.78, 0.39])
    across, down = np.meshgrid(np.linspace(0, 1, 33), np.linspace(1, 0, 17))
    wanted = np.stack([start[0] + across * size[0], start[1] + down * size[1]], -1)
    on_fabric = places * [HALF_ROUND, COLLAR - HEM] + [0, HEM]
    columns = np.array([[_read(grid, on_fabric, point) for point in row] for row in wanted])
    columns[..., 2] += 0.014
    return grid_piece(
        "Signs", "signs", columns, places=np.stack([1 - across, down], -1), flipped=True, shaded=False
    )


def _read(grid, on_fabric, point):
    """Where a place of the fabric is, between the four points around it."""
    column = int(np.clip(np.searchsorted(on_fabric[0, :, 0], point[0]) - 1, 0, grid.shape[1] - 2))
    row = int(np.clip(np.searchsorted(-on_fabric[:, 0, 1], -point[1]) - 1, 0, grid.shape[0] - 2))
    corner, next_corner = on_fabric[row, column], on_fabric[row + 1, column + 1]
    across, down = (point - corner) / (next_corner - corner)
    top = mix(grid[row, column], grid[row, column + 1], across)
    return mix(top, mix(grid[row + 1, column], grid[row + 1, column + 1], across), down)


def sleeve(side):
    """An arm with its hand in the pocket, and leather that is longer than it."""
    rows, columns = 78, 44
    path, down = along(ARM, rows), np.linspace(0, 1, rows)
    turns = np.arange(columns) / columns
    radius = mix(0.52, 0.37, smooth(0.1, 0.95, down)) * mix(0.72, 1, smooth(0, 0.2, down))
    radius *= 1 - 0.26 * smooth(0.87, 0.92, down)
    worn = uneven(around(path, radius, turns), 20 + side)
    step = np.linalg.norm(path[1] - path[0])
    wide = radius * 1.12
    angle = turns * 2 * np.pi
    length = np.broadcast_to(-np.arange(rows)[:, None] * step * 1.4, (rows, columns))
    cut = np.stack([wide[:, None] * np.sin(angle), length, wide[:, None] * np.cos(angle)], -1)
    held = np.zeros((rows, columns))
    held[:3] = held[int(rows * 0.9) :] = 1
    fallen = drop(worn, cut, held, around(path, radius * 0.86, np.arange(24) / 24), bending=12)
    return grid_piece(
        "RightSleeve" if side > 0 else "LeftSleeve", "sleeve", close(fallen) * [side, 1, 1], flipped=side > 0, rounded=1, kept=0.4
    )


def hood():
    """Lying behind the neck."""
    outline = along(
        np.array([(0.72, 1.56, 0), (0.98, 1.62, 0), (1.13, 1.86, 0), (1.08, 2.16, 0), (0.95, 2.36, 0), (0.84, 2.34, 0), (0.79, 2.05, 0), (0.7, 1.7, 0)]),
        36,
    )
    across = np.linspace(0, 1, 90)
    turn = (across - 0.5) * np.pi * 1.36
    end = np.abs(across * 2 - 1) ** 2.4
    radius = mix(outline[:, :1], 0.7, end) * (1 + 0.03 * np.sin(across * 21))
    height = mix(outline[:, 1:2], 1.62, end * 0.95)
    grid = np.stack([-radius * np.sin(turn), height, -radius * 0.9 * np.cos(turn)], -1)
    bumps = noise(*np.meshgrid(across * 9, np.linspace(0, 4, 36))) * 0.03
    return grid_piece("Hood", "hood", lifted(grid, bumps)[::-1])
