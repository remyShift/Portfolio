"""Lyon at his feet: two rivers that meet, Fourvière on its hill, the towers of the Part-Dieu, and roofs of red tiles."""

import numpy as np
from PIL import Image

from body import FLOOR, along
from paint import Print, noise, rng
from shapes import BOX_FACES, Piece, as_parts, boxes, joined, turned

SAONE = [(-2.5, -5), (-2.0, -2.4), (-1.95, 0), (-1.75, 2), (-0.95, 3.4), (-0.1, 4.7), (0.15, 9)]
RHONE = [(2.8, -5), (2.2, -2.4), (2.05, 0), (1.85, 2), (1.15, 3.4), (0.35, 4.7), (0.2, 9)]
RIVERS = ((SAONE, 0.27, (-1.6, -0.6, 0.4, 1.3, 2.3, 3.2)), (RHONE, 0.4, (-1.9, -0.8, 0.3, 1.4, 2.4, 3.3)))
GROUND_WIDTH, GROUND_DEPTH, GROUND_START = 16, 14, -5.2
# Where the hill and the towers stand, x, z and their size: behind him on a wide screen, before his feet on a phone.
# The scene of the site moves them there too.
HILL = {"wide": (-2.85, -1.9, 1.05), "upright": (-1.02, 3.05, 0.62)}
TOWERS = {"wide": (2.98, -1.9, 1.15), "upright": (1.3, 2.75, 0.68)}

WALLS = ("#f0d9b0", "#e8b98d", "#f1c9b2", "#e3a07c", "#f5e6cc", "#dcb27c", "#efd0c2")
TILES = ("#b4583c", "#a94f38", "#c0694a", "#9e4a37")
STONE, WHITE, LEAD, GOLD, IRON = "#e9dcc6", "#f6eedf", "#8fa79d", "#e8bb48", "#7d5b4e"
GRASS, LEAVES, SLATE, BRICK = "#6f8048", "#5f7440", "#4b4a5e", "#b9694a"


def city():
    return [ground(), *rivers(), hill(), *towers(), *houses()]


def _colour(value):
    """As light adds up, which is how a model stores it."""
    share = np.array([int(value[i : i + 2], 16) for i in (1, 3, 5)]) / 255
    return np.where(share <= 0.04045, share / 12.92, ((share + 0.055) / 1.055) ** 2.4)


def _coloured(name, parts, fabric="plain", **details):
    """Many small parts of one colour each, in one mesh: the site draws them at once."""
    colours = np.concatenate([np.broadcast_to(_colour(colour), (len(part[0]), 3)) for part, colour in parts])
    return joined(name, fabric, [part for part, _ in parts], colours=colours, smooth=False, **details)


def ground():
    x, z = np.meshgrid(np.linspace(-GROUND_WIDTH / 2, GROUND_WIDTH / 2, 2), GROUND_START + np.array([0, GROUND_DEPTH]))
    grid = np.stack([x, np.full_like(x, FLOOR), z], -1)
    points, faces, places = as_parts(grid)
    return joined("Ground", "ground", [(points, faces, places)], shaded=False)


def streets():
    """The map on the ground: its streets, its banks and the red square of Bellecour. It fades away at the horizon."""
    width, height = 1024, 896
    print_ = Print(width, height, "#c9a184")
    print_.mottle(30, 0.9, 1.08, 0.08)
    scale = width / GROUND_WIDTH

    def at(x, z):
        return (x + GROUND_WIDTH / 2) * scale, (z - GROUND_START) * scale

    for x in np.arange(-8, 8, 0.36):
        print_.line([at(x, GROUND_START), at(x + 0.4, 9)], 0.05 * scale, "#a98a78")
    for z in np.arange(GROUND_START, 9, 0.42):
        print_.line([at(-8, z), at(8, z + 0.2)], 0.05 * scale, "#a98a78")
    for course, wide, _ in RIVERS:
        way = [at(x, z) for x, z in _course(course)]
        for more, colour in ((0.16, "#8f9d62"), (0.07, "#e6d3bb"), (0, "#5e8ea0")):
            print_.line(way, (wide + more) * scale, colour)
    left, top = at(-0.32, 2.35)
    print_.box(left - 3, top - 3, 0.62 * scale + 6, 0.42 * scale + 6, "#7f8f55")
    print_.box(left, top, 0.62 * scale, 0.42 * scale, "#b8553b")
    image = print_.kept()
    fade = np.clip(np.arange(height) / (height * 0.2), 0, 1)[:, None] * 255
    image.putalpha(Image.fromarray(np.broadcast_to(fade, (height, width)).astype(np.uint8)))
    return image


def windows():
    """Of a front, whose walls take the colour of each house."""
    print_ = Print(128, 128, "#ffffff")
    for row in range(4):
        for column in range(5):
            x, y = column * 24, 10 + row * 30
            print_.box(x + 8, y, 9, 17, "#6a5a5c")
            print_.box(x + 4, y, 4, 17, "#d5c9b9")
            print_.box(x + 17, y, 4, 17, "#d5c9b9")
    return print_.kept()


def _course(marks):
    return along(np.array([(x, 0, z) for x, z in marks], float), 160)[:, [0, 2]]


def _middle_of(course, z):
    points = _course(course)
    return np.interp(z, points[:, 1], points[:, 0])


def rivers():
    water, bridges = [], []
    for course, wide, crossings in RIVERS:
        way = _course(course)[::3]
        aside = np.gradient(way, axis=0)
        aside = np.stack([aside[:, 1], -aside[:, 0]], 1) / np.linalg.norm(aside, axis=1, keepdims=True) * wide / 2
        banks = np.stack([way - aside, way + aside], 1)
        water.append(as_parts(np.stack([banks[..., 0], np.full(banks.shape[:2], FLOOR + 0.006), banks[..., 1]], -1)))
        long = wide + 0.08
        for z in crossings:
            x = _middle_of(course, z)
            bridges.append((boxes([(x, FLOOR + 0.05, z)], (long, 0.025, 0.075)), STONE))
            bridges.append((boxes([(x + side * 0.22 * long, FLOOR + 0.025, z) for side in (-1, 1)], (0.03, 0.05, 0.07)), STONE))
    return [joined("Rivers", "water", water, shaded=False), _coloured("Bridges", bridges)]


def _cone(profile, sides, centre, *, deep=1.0, turn=0.0):
    """A small turned shape, whose faces keep their angles."""
    grid = turned(profile, sides)
    x, z = grid[..., 0] * np.cos(turn) + grid[..., 2] * np.sin(turn), grid[..., 2] * np.cos(turn) - grid[..., 0] * np.sin(turn)
    corners = np.stack([x, grid[..., 1], z * deep], -1) + np.asarray(centre)
    points, faces, places = as_parts(corners)
    loose = np.array(faces)
    return points[loose].reshape(-1, 3), np.arange(loose.size).reshape(-1, 4).tolist(), places[loose].reshape(-1, 2)


def _column(low, high, height, sides, centre, **details):
    return _cone([(0.0001, height / 2), (high, height / 2), (low, -height / 2)], sides, centre, **details)


def hill():
    parts = [(_mound(), GRASS)]
    for _ in range(120):
        turn, far = rng.random() * 2 * np.pi, 0.5 + rng.random() * 0.3
        height = np.sqrt(max(0, 1 - far * far * 1.45)) * 0.5
        size = 0.035 + rng.random() * 0.02
        tree = _cone([(0.0001, size), (size, 0), (0.0001, -size)], 5, (np.cos(turn) * far * 0.9, height, np.sin(turn) * far * 0.82))
        parts.append((tree, LEAVES))
    return _coloured("Hill", parts + _basilica(0.4) + _metal_tower(0.46, 0.4, -0.1))


def _mound():
    up, around = np.meshgrid(np.linspace(np.pi / 2, 0, 12), np.linspace(0, 2 * np.pi, 33), indexing="ij")
    x, y, z = np.cos(up) * np.sin(around), np.sin(up), np.cos(up) * np.cos(around)
    uneven = 1 + noise(x * 4, z * 4 + y * 3) * 0.12
    return as_parts(np.stack([x * 0.8 * uneven, np.minimum(0.42, y * 0.52 * uneven), z * 0.72 * uneven], -1))


def _basilica(y):
    """Four towers around a white nave: Lyon calls it the elephant upside down."""
    parts = [(boxes([(0, y + 0.13, 0)], (0.34, 0.26, 0.6)), WHITE)]
    parts.append((_cone([(0.0001, 0.06), (0.25, -0.06)], 4, (0, y + 0.32, 0), deep=1.7, turn=np.pi / 4), LEAD))
    for x in (-0.2, 0.2):
        for z in (-0.3, 0.3):
            parts.append((_column(0.07, 0.062, 0.46, 8, (x, y + 0.23, z)), WHITE))
            parts.append((_column(0.066, 0.078, 0.05, 8, (x, y + 0.47, z)), WHITE))
            for turn in np.arange(8) * np.pi / 4:
                spike = (x + 0.066 * np.cos(turn), y + 0.515, z + 0.066 * np.sin(turn))
                parts.append((_cone([(0.0001, 0.023), (0.012, -0.022)], 4, spike), WHITE))
    for door in (-1, 0, 1):
        parts.append((boxes([(door * 0.09, y + 0.11, 0.302)], (0.055, 0.15, 0.02)), SLATE))
    gable = _cone([(0.0001, 0.12), (0.17, -0.05)], 4, (0, y + 0.31, 0.29), deep=0.12, turn=np.pi / 4)
    parts.append((gable, WHITE))
    parts.append((_cone([(0.0001, 0.1), (0.02, 0.03), (0.022, 0), (0.0001, -0.03)], 8, (0, y + 0.46, 0.27)), GOLD))
    return parts


def _metal_tower(x, y, z):
    parts = []
    for a in (-1, 1):
        for b in (-1, 1):
            for wide, narrow, low, high in ((0.09, 0.035, -0.1, 0.22), (0.035, 0.012, 0.22, 0.62)):
                ends = np.array([(x + a * wide, y + low, z + b * wide), (x + a * narrow, y + high, z + b * narrow)])
                parts.append((_beam(*ends, 0.014), IRON))
    for height, wide in ((0.06, 0.15), (0.22, 0.1), (0.42, 0.06)):
        parts.append((boxes([(x, y + height, z)], (wide, 0.018, wide)), IRON))
    parts.append((_column(0.006, 0.004, 0.16, 5, (x, y + 0.7, z)), IRON))
    return parts


def _beam(low, high, wide):
    points, faces, places = boxes([(0, 0, 0)], (wide, 1, wide))
    up = points[:, 1:2] + 0.5
    return points * [1, 0, 1] + low + (high - low) * up, faces, places


def towers():
    """The pencil, Incity and its spire, and two others beside them."""
    plain = [
        (_column(0.15, 0.12, 0.05, 28, (0, 1.025, 0)), "#a35a3e"),
        (_cone([(0.0001, 0.11), (0.125, -0.11)], 4, (0, 1.16, 0), turn=np.pi / 4), "#c98663"),
        (_column(0.012, 0.004, 0.34, 6, (0.44, 1.4, -0.28)), "#e9edf0"),
    ]
    tall = [
        (_storeys(_column(0.15, 0.15, 1, 28, (0, 0.5, 0)), 5, 9), BRICK),
        (_storeys(_column(0.15, 0.13, 1.24, 5, (0.44, 0.62, -0.28), turn=0.3), 2, 9), "#bcd3da"),
        (_storeys(boxes([(-0.4, 0.53, -0.35)], (0.22, 1.06, 0.2), 0.2), 1, 8), "#e6e4de"),
        (_storeys(boxes([(0.12, 0.43, -0.62)], (0.2, 0.86, 0.16), -0.1), 1, 7), "#c6d8dd"),
    ]
    return [_coloured("Towers", plain), _coloured("TowerFronts", tall, "windows")]


def _storeys(part, across, up):
    points, faces, places = part
    return points, faces, places * [across, up]


def houses():
    """Those that stand whatever the screen, then those that take the room left by the hill and the towers."""
    spots = {"Houses": [], "WideHouses": [], "UprightHouses": []}
    for z in np.arange(-4.8, 6.6, 0.21):
        for x in np.arange(-5.2, 5.2, 0.18):
            place = np.array([x, z]) + (rng.random(2) - 0.5) * 0.03
            if rng.random() > 0.86 or not _is_free(*place):
                continue
            wide, upright = (_is_beside(*place, screen) for screen in ("wide", "upright"))
            if wide and upright:
                spots["Houses"].append(place)
            elif wide:
                spots["WideHouses"].append(place)
            elif upright:
                spots["UprightHouses"].append(place)
    pieces = []
    for name, places in spots.items():
        pieces += _street(name, np.array(places))
    return pieces


def _is_free(x, z):
    in_water = abs(x - _middle_of(SAONE, z)) < 0.27 or abs(x - _middle_of(RHONE, z)) < 0.34 or (z > 4.2 and abs(x) < 0.5)
    under_a_shoe = abs(abs(x) - 1) < 0.6 and -1 < z < 2.1
    on_the_square = -0.42 < x < 0.4 and 2.25 < z < 2.88
    # Nobody sees what is behind his legs, or past the edges of a wide screen.
    out_of_sight = abs(x) > 3.4 - z * 0.18 or (abs(x) < 1 and z < -1)
    return not (in_water or under_a_shoe or on_the_square or out_of_sight)


def _is_beside(x, z, screen):
    hill_x, hill_z, hill_size = HILL[screen]
    towers_x, towers_z, towers_size = TOWERS[screen]
    off_the_hill = np.hypot((x - hill_x) / 0.9, (z - hill_z) / 0.85) > hill_size
    return off_the_hill and np.hypot(x - towers_x, z - towers_z) > 0.62 * towers_size


def _street(name, places):
    count = len(places)
    sizes = np.stack([0.125 + rng.random(count) * 0.045, 0.1 + rng.random(count) * 0.09, 0.13 + rng.random(count) * 0.05], 1)
    turns = (rng.random(count) - 0.5) * 0.12
    centres = np.stack([places[:, 0], FLOOR + sizes[:, 1] / 2, places[:, 1]], 1)
    points, faces, fronts = boxes(centres, sizes, turns)
    # Only the front and the two sides are seen: the visitor never goes behind.
    walls = np.isin(np.arange(len(faces)) % len(BOX_FACES), (0, 2, 3))
    corners = np.array(faces)[walls].ravel()
    painted = np.array([_colour(WALLS[number]) for number in rng.integers(len(WALLS), size=count)])
    painted = painted * (0.8 + 0.2 * rng.random((count, 1)))
    return [
        Piece(
            f"{name}Walls",
            "windows",
            points[corners],
            np.arange(len(corners)).reshape(-1, 4).tolist(),
            fronts[corners],
            colours=painted.repeat(12, 0),
            smooth=False,
        ),
        _roofs(f"{name}Roofs", centres, sizes, turns),
    ]


def _roofs(name, centres, sizes, turns):
    parts = []
    for centre, size, turn in zip(centres, sizes, turns):
        half = size * [0.56, 0, 0.56]
        corners = np.array([(-1, 0, 1), (1, 0, 1), (1, 0, -1), (-1, 0, -1)]) * half
        cos, sin = np.cos(turn), np.sin(turn)
        corners = corners @ np.array([(cos, 0, -sin), (0, 1, 0), (sin, 0, cos)])
        eaves = corners + centre + [0, size[1] / 2, 0]
        top = centre + [0, size[1] / 2 + 0.045 + rng.random() * 0.02, 0]
        slopes = np.concatenate([[eaves[side], eaves[(side + 1) % 4], top] for side in (0, 1, 3)])
        colour = TILES[rng.integers(len(TILES))]
        parts.append(((slopes, np.arange(9).reshape(-1, 3).tolist(), np.zeros((9, 2))), colour))
    return _coloured(name, parts)
