"""The jacket: two sides that the site opens, two sleeves, and a hood at rest behind the neck."""

import numpy as np

from body import ARM, COLLAR, HALF_ROUND, HEM, SLEEVE, along, around, chest, mix, smooth, through
from drape import Fabric, drape
from paint import noise
from shapes import boxes, close, grid_faces, grid_piece, joined, lifted

METRE = 6.5
# The band of ribs at the bottom, held tight on the hips.
RIBS = -1.84
# The thickness of the leather, off the chest.
LEATHER = 0.05
# The thickness of the hood, which shows on its edge.
HOOD = 0.026
# How far down a sleeve its cuff starts.
CUFF = 0.91
# How far from the zip the leather goes on the inside.
FACING = 0.3
# The opening of a pocket, from its top to its bottom: how far from the zip, and how high.
SLIT = ((1.02, -0.86), (1.3, -1.78))
AROUND, DOWN = 150, 80


def to_metres(points):
    return np.stack([points[..., 0], -points[..., 2], points[..., 1]], -1) / METRE


def to_scene(points, shape):
    return (np.stack([points[:, 0], points[:, 2], -points[:, 1]], -1) * METRE).reshape(shape)


def drop(grid, cut, held, solid, *, closed=True, **stiffness):
    """A grid of fabric, dropped on a closed one."""
    faces = grid_faces(*grid.shape[:2], closed=closed)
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
    name = _side_of(side)
    flat = {"shaded": False}
    s, y = np.meshgrid(np.linspace(0, HALF_ROUND, 50), np.linspace(COLLAR, HEM, 54))
    # Cotton that hangs loose: soft folds from top to bottom, none where it is sewn to the leather of the front.
    loose = smooth(FACING, FACING + 0.25, s)
    folds = (0.5 + 0.5 * noise(s * 5 + y * 0.9, y * 0.8 + 3)) * 0.07 + (0.5 + 0.5 * noise(s * 11, y * 1.9 - s * 2)) * 0.03
    lining = np.stack([s, y, -0.05 - folds * loose], -1)
    facing = np.stack([s * FACING / HALF_ROUND, y, -0.064 + 0.012 * smooth(0.9, 1, s / HALF_ROUND)], -1)
    return [
        grid_piece(f"{name}Side", "leather", grid, places=places, flipped=side < 0, **flat),
        grid_piece(f"{name}Lining", "lining", lining, places=lining[..., :2] * 0.95, flipped=side > 0, **flat),
        grid_piece(f"{name}Facing", "facing", facing[:, ::7], flipped=side > 0, **flat),
        *pocket(side, grid, places),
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
    """An arm with its hand in the pocket, and leather that is wider and longer than it, gathered by the cuff."""
    rows, columns = 112, 64
    path, down = along(ARM, 400)[: int(400 * SLEEVE)], np.linspace(0, 1, rows)
    path = path[np.linspace(0, len(path) - 1, rows).astype(int)]
    turns = np.arange(columns) / columns
    cuff = smooth(CUFF - 0.03, CUFF + 0.01, down)
    arm = through([(0, 0.36), (0.16, 0.5), (0.5, 0.42), (0.8, 0.34), (1, 0.2)], down)
    worn = uneven(around(path, mix(arm * 1.08, 0.25 - 0.02 * down, cuff), turns), 20 + side, 0.012)
    step = np.linalg.norm(path[1] - path[0])
    wide = mix(arm * 1.2, 0.25, cuff)
    angle = turns * 2 * np.pi
    length = np.broadcast_to(-np.arange(rows)[:, None] * step * 1.17, (rows, columns))
    cut = np.stack([wide[:, None] * np.sin(angle), length, wide[:, None] * np.cos(angle)], -1)
    held = np.zeros((rows, columns))
    held[:3] = held[down > CUFF] = 1
    fallen = drop(worn, cut, held, around(path, np.minimum(arm * 0.86, 0.4), np.arange(24) / 24), bending=40)
    return grid_piece(f"{_side_of(side)}Sleeve", "sleeve", close(calm(fallen)) * [side, 1, 1], flipped=side < 0, rounded=1, kept=0.16)


def calm(grid, times=2):
    """The large folds of a closed grid without its small ones: thick leather does not crumple as paper does."""
    for _ in range(times):
        around_it = (np.roll(grid, 1, 1) + np.roll(grid, -1, 1)) / 2
        grid = mix(grid, around_it, 0.5)
        grid[1:-1] = mix(grid[1:-1], (grid[:-2] + grid[2:]) / 2, 0.5)
    return grid


def hand(side):
    """What shows of it between the cuff and the pocket, and the palm that fills the leather."""
    path = along(ARM, 400)[int(400 * (SLEEVE - 0.05)) :: 5]
    down = np.linspace(0, 1, len(path))
    grid = close(around(path, through([(0, 0.17), (0.35, 0.18), (0.8, 0.24), (1, 0.14)], down), np.arange(28) / 28))
    middle = path[:, None]
    flat = (grid - middle) * [1, 1, 0.72] + middle
    return grid_piece(f"{_side_of(side)}Hand", "skin", flat * [side, 1, 1], flipped=side < 0)


def _side_of(side):
    return "Right" if side > 0 else "Left"


def pocket(side, grid, places):
    """The front of a pocket, that the hand pushes away from the jacket, and the band sewn along its opening."""
    along_slit, inwards = np.meshgrid(np.linspace(0, 1, 34), np.linspace(0, 1, 26), indexing="ij")
    top, bottom = np.array(SLIT)
    s, y = (mix(top[i], bottom[i], along_slit) for i in (0, 1))
    s = s - inwards * 0.86
    y = y - inwards * 0.12
    flat = _on_the_jacket(grid, places, s, y)
    swollen = np.sin(np.pi * along_slit) ** 0.8 * smooth(0.95, 0.1, inwards)
    folds = noise(along_slit * 7 + 3, inwards * 3) * 0.02 * swollen
    flat[..., 2] += 0.33 * swollen + folds + mix(0.012, -0.035, smooth(0.8, 1, inwards))
    on_fabric = (np.stack([s, y], -1) - [0, HEM]) / [HALF_ROUND, COLLAR - HEM]
    # The band goes over the edge, and back behind it.
    edge = flat[:, :1]
    across = np.array([(0.1, 0.0), (0.095, 0.014), (0.05, 0.018), (0.0, 0.016), (-0.01, 0.004), (-0.008, -0.04), (0.03, -0.12)])
    band = np.concatenate([edge - [inside, 0, -out] for inside, out in across], 1)
    flat_ = {"shaded": False}
    name = _side_of(side)
    return [
        grid_piece(f"{name}Pocket", "leather", flat, places=on_fabric, flipped=side > 0, **flat_),
        grid_piece(f"{name}Welt", "welt", band, flipped=side > 0, **flat_),
    ]


def _on_the_jacket(grid, places, s, y):
    """Points of the jacket side, as the site wants them, at these places of its fabric."""
    on_fabric = places * [HALF_ROUND, COLLAR - HEM] + [0, HEM]
    return np.array([[_read(grid, on_fabric, point) for point in zip(*row)] for row in zip(s, y)])


def hood():
    """Lying behind the neck: it opens around it, a little higher than the collar, and its lining shows inside."""
    up, across = np.meshgrid(np.linspace(0, 1, 26), np.linspace(-1, 1, 76), indexing="ij")
    turn = across * np.pi * 0.7
    # 1 at the back, 0 where it starts beside the collar.
    behind = smooth(0.02, 0.5, 1 - np.abs(across))
    slouch = through([(0, 0), (0.35, 1), (0.7, 0.55), (1, 0)], up) * behind
    # Close to the collar on the sides, where the visitor sees how thick it is: all of its fabric falls in his back.
    wide = mix(0.7 + 0.08 * behind, mix(0.7, 1.05, behind), up) + 0.12 * slouch
    deep = mix(mix(0.7, 0.8, behind), mix(0.66, 1.2, behind), up) + 0.34 * slouch
    height = 1.56 + (0.62 + 0.3 * np.sin(np.pi / 2 * np.minimum(1, (1 - np.abs(across)) * 2.2))) * up - 0.16 * slouch
    worn = np.stack([-wide * np.sin(turn), height, -deep * np.cos(turn)], -1)
    worn = lifted(worn, (noise(across * 6 + 2, up * 2.2 + across * 4) * 0.05 + noise(across * 14, up * 3 - across * 9) * 0.03) * behind * np.sin(np.pi * up))
    middle = np.array([0, 1.6, 0])
    cut = (worn - middle) * [1.04, 1.1, 1.04] + middle
    held = np.maximum(up < 0.05, np.maximum((up > 0.97) * 0.85, smooth(0.55, 0.75, np.abs(across))))
    neck = np.linspace(0, 2 * np.pi, 41)[:-1]
    collar = np.stack([[0.68 * np.sin(neck), np.full(40, y), 0.62 * np.cos(neck)] for y in (2.4, 2, 1.6, 1.2)]).transpose(0, 2, 1)
    fallen = drop(worn, cut, held, collar, closed=False, bending=60, meets_itself=False)
    inside = lifted(fallen, np.full(up.shape, HOOD))
    rim = np.stack([fallen[-1] * 0.5 + inside[-1] * 0.5 + [0, HOOD / 2, 0], inside[-2], inside[-3]])
    outside = np.concatenate([fallen, rim])[::-1]
    return [
        grid_piece("Hood", "hood", outside, rounded=1, kept=0.3),
        grid_piece("HoodLining", "lining", inside[:-2], places=np.stack([across * 1.6 + 1.6, up], -1)[:-2]),
    ]
