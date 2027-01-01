"""Lyon at his feet: two rivers that meet, Fourvière on its hill, the towers of the Part-Dieu, and roofs of red tiles."""

from pathlib import Path

import numpy as np
from PIL import Image

from body import FLOOR, along
from lighter import read_glb, read_values
from paint import Print, noise, rng
from shapes import BOX_FACES, Piece, as_parts, boxes, joined, turned

SAONE = [(-2.5, -5), (-2.0, -2.4), (-1.95, 0), (-1.75, 2), (-0.95, 3.4), (-0.1, 4.7), (0.15, 9)]
RHONE = [(2.8, -5), (2.2, -2.4), (2.05, 0), (1.85, 2), (1.15, 3.4), (0.35, 4.7), (0.2, 9)]
RIVERS = ((SAONE, 0.27, (-1.6, -0.6, 0.4, 1.3, 2.3, 3.2)), (RHONE, 0.4, (-1.9, -0.8, 0.3, 1.4, 2.4, 3.3)))
GROUND_WIDTH, GROUND_DEPTH, GROUND_START = 16, 14, -5.2
# Where the hill and the towers stand, x, z and their size: behind him on a wide screen, before his feet on a phone.
# The scene of the site moves them there too.
HILL = {"wide": (-2.72, -1.7, 1.35), "upright": (-0.95, 3.0, 0.74)}
TOWERS = {"wide": (2.8, -1.7, 1.3), "upright": (1.32, 2.7, 0.8)}
NAME = {"wide": (-1.68, 2.0, 0.66), "upright": (0.1, 3.72, 0.92)}

# How dark it gets: the shade is as large as his clothes, and would put all of its streets in the dark.
IN_THE_STREETS = 0.55
# The cat on the name of the city, before it is put in its place.
HIS_LENGTH, ON_THE_LETTERS = 1.3, np.array([0, 0.58, 0])
WALLS = ("#f0d9b0", "#e8b98d", "#f1c9b2", "#e3a07c", "#f5e6cc", "#dcb27c", "#efd0c2")
TILES = ("#b4583c", "#a94f38", "#c0694a", "#9e4a37")
STONE, WHITE, LEAD, GOLD, IRON = "#e9dcc6", "#f6eedf", "#8fa79d", "#e8bb48", "#7d5b4e"
RED = "#ee2c3c"
GRASS, LEAVES, SLATE, BRICK = "#8a9a55", "#6f8748", "#4b4a5e", "#b9694a"


def city():
    return [ground(), *rivers(), hill(), *towers(), name_of_the_city(), volvic(), *houses()]


def _colour(value):
    """As light adds up, which is how a model stores it."""
    share = np.array([int(value[i : i + 2], 16) for i in (1, 3, 5)]) / 255
    return np.where(share <= 0.04045, share / 12.92, ((share + 0.055) / 1.055) ** 2.4)


def _coloured(name, parts, fabric="plain", **details):
    """Many small parts of one colour each, in one mesh: the site draws them at once."""
    colours = np.concatenate([np.broadcast_to(_colour(colour), (len(part[0]), 3)) for part, colour in parts])
    return joined(name, fabric, [part for part, _ in parts], colours=colours, smooth=False, darkest=IN_THE_STREETS, **details)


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


def name_of_the_city():
    """Its four letters, red and as high as its houses, as those that stand on a square of the real one."""
    import bpy

    text = bpy.data.curves.new("name", "FONT")
    text.body, text.align_x, text.size, text.extrude = "LYON", "CENTER", 0.72, 0.075
    text.font = bpy.data.fonts.load(str(Path(bpy.utils.system_resource("DATAFILES")) / "fonts" / "Inter.woff2"))
    text.resolution_u, text.offset = 4, 0.022
    made = bpy.data.objects.new("name", text)
    bpy.context.scene.collection.objects.link(made)
    mesh = made.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    points = np.array([point.co for point in mesh.vertices]) + [0, 0.07, 0]
    # Each face keeps its own corners, so that the edges of the letters stay sharp.
    corners, faces = [], []
    for face in mesh.polygons:
        faces.append(list(range(len(corners), len(corners) + len(face.vertices))))
        corners += list(face.vertices)
    letters = (points[corners], faces, np.zeros((len(corners), 2)))
    wide = np.ptp(points[:, 0]) + 0.16
    return _coloured("Name", [(letters, RED), (boxes([(0, 0.035, 0)], (wide, 0.07, 0.3)), STONE)])


def volvic():
    """The cat of Rémy, asleep on the letters. He comes from `models/volvic`, as he is on the rest of the site."""
    document, binary = read_glb(Path(__file__).parents[2] / "public/models/volvic.glb")
    parts = [mesh["primitives"][0] for mesh in document["meshes"]]

    def read(index):
        return read_values(document, binary, document["accessors"][index])

    points, colours = (np.concatenate([read(part["attributes"][name]) for part in parts])[:, :3] for name in ("POSITION", "COLOR_0"))
    starts = np.cumsum([0, *(document["accessors"][part["attributes"]["POSITION"]]["count"] for part in parts)])
    faces = np.concatenate([read(part["indices"]).reshape(-1, 3) + start for part, start in zip(parts, starts)])
    low, high = points.min(0), points.max(0)
    points = (points - [(low[0] + high[0]) / 2, low[1], (low[2] + high[2]) / 2]) * HIS_LENGTH / (high[0] - low[0])
    return Piece("Volvic", "plain", points + ON_THE_LETTERS, faces.astype(int).tolist(), points[:, :2] * 0, colours=colours, darkest=IN_THE_STREETS)


def houses():
    """Those that stand whatever the screen, then those that take the room left by what stands out of the roofs."""
    lots = {"Houses": [], "WideHouses": [], "UprightHouses": []}
    for z in np.arange(-4.8, 6.6, 0.33):
        x = -5.2 + rng.random() * 0.2
        while x < 5.2:
            size = np.array([rng.uniform(0.17, 0.34), rng.uniform(0.2, 0.34), rng.uniform(0.17, 0.21)])
            lot = np.array([x + size[0] / 2, z, *size])
            # They share their walls, until a street goes through.
            x += size[0] + (0.1 if rng.random() > 0.72 else 0.004)
            if not all(_is_free(lot[0] + side * size[0] / 2, z) for side in (-1, 0, 1)):
                continue
            wide, upright = (_is_beside(lot[0], z, screen) for screen in ("wide", "upright"))
            if wide and upright:
                lots["Houses"].append(lot)
            elif wide:
                lots["WideHouses"].append(lot)
            elif upright:
                lots["UprightHouses"].append(lot)
    pieces = []
    for name, some in lots.items():
        pieces += _street(name, np.array(some))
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
    name_x, name_z, name_size = NAME[screen]
    # Nothing in front of the letters either, for a while.
    hides_the_name = abs(x - name_x) < 1.15 * name_size and -0.3 < z - name_z < 0.75
    return off_the_hill and not hides_the_name and np.hypot(x - towers_x, z - towers_z) > 0.62 * towers_size


def _street(name, lots):
    count, sizes = len(lots), lots[:, 2:]
    turns = np.zeros(count)
    centres = np.stack([lots[:, 0], FLOOR + sizes[:, 1] / 2, lots[:, 1]], 1)
    points, faces, fronts = boxes(centres, sizes, turns)
    # Only the front and the two sides are seen: the visitor never goes behind.
    walls = np.isin(np.arange(len(faces)) % len(BOX_FACES), (0, 2, 3))
    corners = np.array(faces)[walls].ravel()
    painted = np.array([_colour(WALLS[number]) for number in rng.integers(len(WALLS), size=count)])
    painted = painted * (0.85 + 0.15 * rng.random((count, 1)))
    # The image holds five windows on four floors.
    across = np.stack([sizes[:, 0], sizes[:, 2], sizes[:, 2]], 1).repeat(4, 1).ravel()
    repeats = np.stack([np.maximum(2, np.round(across / 0.062)) / 5, np.round(sizes[:, 1] / 0.066).repeat(12) / 4], 1)
    return [
        Piece(
            f"{name}Walls",
            "windows",
            points[corners],
            np.arange(len(corners)).reshape(-1, 4).tolist(),
            fronts[corners] * repeats,
            colours=painted.repeat(12, 0),
            darkest=IN_THE_STREETS,
            smooth=False,
        ),
        _roofs(f"{name}Roofs", centres, sizes),
    ]


def _roofs(name, centres, sizes):
    """Low and with four slopes, as in the Presqu'île, and a row of chimneys on each."""
    parts = []
    for centre, size in zip(centres, sizes):
        half = size * [0.52, 0, 0.56]
        eaves = np.array([(-1, 0, 1), (1, 0, 1), (1, 0, -1), (-1, 0, -1)]) * half + centre + [0, size[1] / 2, 0]
        ridge = centre + np.array([(-1, 0, 0), (1, 0, 0)]) * max(0.01, half[0] - half[2] * 0.75) + [0, size[1] / 2 + 0.055, 0]
        slopes = [(eaves[0], eaves[1], ridge[1], ridge[0]), (eaves[1], eaves[2], ridge[1], ridge[1]), (eaves[3], eaves[0], ridge[0], ridge[0])]
        corners = np.concatenate(slopes)
        faces = [[0, 1, 2, 3], [4, 5, 6], [8, 9, 10]]
        parts.append(((corners, faces, np.zeros((12, 2))), TILES[rng.integers(len(TILES))]))
        stack = centre + [rng.uniform(-0.3, 0.3) * size[0], size[1] / 2 + 0.05, -0.02]
        parts.append((boxes([stack], (0.05, 0.07, 0.022)), WALLS[rng.integers(len(WALLS))]))
    return _coloured(name, parts)
