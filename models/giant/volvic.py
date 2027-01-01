"""Volvic, the cat of Rémy, who comes down along the giant under a parachute sewn in the gingham of his hoodie.

He has the shapes and the coat of `models/volvic`, in a pose of his own: awake, hanging by his harness, a strap in each paw.
"""

import importlib.util
import math
from pathlib import Path

import numpy as np
from mathutils import Euler, Vector

from body import along
from city import _coloured
from shapes import Piece, as_parts, boxes, joined, rope

GORES, COLUMNS, RINGS = 12, 7, 12
# Of the canopy, in the units of the cat: he is 1.4 high.
RADIUS, RIM, TOP = 0.95, 1.55, 2.2
# From his feet to the top of the canopy, once in the units of the scene.
HEIGHT = 1
FEET = -0.78
# Where the cords are tied, over each paw.
HOLDS = np.array([(-0.37, 0.66, 0.12), (0.37, 0.66, 0.12)])
STRAP, BUCKLE, CORD, SEAM = "#1c1c20", "#d9b25a", "#f3e8d3", "#f3e0cf"
AMBER, PUPIL, LID = (0.62, 0.42, 0.06), (0.005, 0.005, 0.006), (0.05, 0.02, 0.01)
SKIN_KEPT = 0.1


def volvic():
    """Him, his eyes, what he hangs from, and the canopy. They share the same origin: the soles of his feet."""
    cat, eyes = _cat()
    return [cat, eyes, _harness(), *_canopy()]


def _scaled(points):
    return (np.asarray(points, float) - [0, FEET, 0]) * HEIGHT / (TOP - FEET)


def _maker():
    """`models/volvic/build.py`, under a name that is not the one of our own `build.py`."""
    place = Path(__file__).parents[1] / "volvic/build.py"
    found = importlib.util.spec_from_file_location("volvic_maker", place)
    maker = importlib.util.module_from_spec(found)
    found.loader.exec_module(maker)
    return maker


def _pose(maker):
    from poses import Pose

    return Pose(
        name="UnderAParachute",
        spine=[Vector((0, -0.36, -0.07)), Vector((0, -0.14, -0.03)), Vector((0, 0.08, 0)), Vector((0, 0.27, 0.03))],
        body=lambda far: (0.215 - 0.06 * far + 0.03 * math.sin(far * math.pi), 0.185 - 0.04 * far),
        tail=[Vector(at) for at in ((0, -0.44, -0.12), (0.14, -0.64, -0.2), (0.34, -0.72, -0.12), (0.47, -0.58, -0.02), (0.43, -0.42, 0.03))],
        tail_size=(0.062, 0.048),
        head_at=Vector((0, 0.44, 0.09)),
        head_turn=Euler((0.1, -0.12, 0.07)),
        head_size=1.2,
        lumps=[
            (Vector((-0.12, -0.33, 0.0)), (0.13, 0.15, 0.16)),
            (Vector((0.12, -0.33, 0.0)), (0.13, 0.15, 0.16)),
            (Vector((0, 0.14, 0.05)), (0.17, 0.16, 0.14)),
            (Vector((0, -0.14, 0.04)), (0.2, 0.17, 0.18)),
        ],
        legs=[
            [Vector((side * x, y, z)) for x, y, z in way]
            for side in (-1, 1)
            for way in (((0.13, 0.17, 0.05), (0.3, 0.34, 0.1), (0.37, 0.6, 0.13)), ((0.13, -0.36, 0.06), (0.18, -0.56, 0.2), (0.16, -0.73, 0.16)))
        ],
        # White in the middle of his front only: his stripes come round his flanks.
        belly=lambda point, offset: offset * (offset.z * 1.45 - 0.6),
        white=[(Vector((0, 0.2, 0.17)), 0.13)],
    )


def _cat():
    maker = _maker()
    pose = _pose(maker)
    skin = maker.join(maker.build_parts(pose))
    maker.one_surface(skin, SKIN_KEPT)
    maker.paint(skin, pose)
    mesh = skin.data
    points = np.array([maker.three(skin.matrix_world @ point.co) for point in mesh.vertices])
    colours = np.array([point.color[:3] for point in mesh.color_attributes["Color"].data])
    # Locks of fur, lighter and darker.
    locks = np.sin(points[:, 0] * 90 + np.sin(points[:, 1] * 37) * 2) * np.sin(points[:, 1] * 61 + points[:, 2] * 70)
    colours = colours * (1 + 0.13 * locks)[:, None]
    faces = [list(face.vertices) for face in mesh.polygons]
    fur = Piece("Volvic", "fur", _scaled(points), faces, points[:, :2] * 0, colours=np.clip(colours, 0, 1), darkest=0.45)
    return fur, _eyes(maker, pose)


def _eyes(maker, pose):
    """Wide open: it is high."""
    turn = pose.head_turn.to_matrix()
    parts, colours = [], []
    for side in (-1, 1):
        middle = Vector((side * 0.088, 0.035, 0.18))
        middle *= 0.188 / Vector((middle.x / 1.18, middle.y / 0.9, middle.z)).length
        ahead = (Vector((side * 0.25, 0.05, 1))).normalized()
        up, across = np.meshgrid(np.linspace(0, math.pi / 2, 22), np.linspace(0, 2 * math.pi, 33), indexing="ij")
        ball = np.stack([np.sin(up) * np.cos(across), np.sin(up) * np.sin(across), np.cos(up)], -1)
        right = Vector((0, 1, 0)).cross(ahead).normalized()
        axes = np.array([right, ahead.cross(right), ahead])
        grid = np.array(middle) + (ball * [0.052, 0.045, 0.027]) @ axes
        grid = np.array(pose.head_at) + (grid * pose.head_size) @ np.array(turn).T
        parts.append(as_parts(_scaled(grid)))
        pupil = np.hypot(ball[..., 0] * 1.25, ball[..., 1])
        painted = np.where((pupil < 0.62)[..., None], PUPIL, np.where((up < 1.25)[..., None], AMBER, LID))
        colours.append(painted.reshape(-1, 3))
    return joined("VolvicEyes", "shiny", parts, colours=np.concatenate(colours), shaded=False)


def _rope(points, radius, count=24):
    return as_parts(_scaled(rope(points, radius, count)))


def _ring(y, wide, deep, tilt=0.0):
    turn = np.linspace(0, 2 * np.pi, 13)
    return np.stack([wide * np.sin(turn), y + tilt * np.cos(turn), deep * np.cos(turn)], -1)


def _harness():
    parts = [(_rope(_ring(0.06, 0.21, 0.185, -0.02), 0.021, 40), STRAP), (_rope(_ring(-0.17, 0.235, 0.215, -0.02), 0.021, 40), STRAP)]
    for side in (-1, 1):
        parts.append((_rope([(side * 0.1, -0.18, 0.205), (side * 0.11, 0.05, 0.185), (side * 0.13, 0.22, 0.16), (side * 0.2, 0.36, 0.02)], 0.02), STRAP))
        hold = HOLDS[(side + 1) // 2]
        parts.append((_rope([(side * 0.2, 0.36, 0.02), (side * 0.29, 0.5, 0.06), hold, hold + [side * 0.04, 0.14, 0]], 0.014), STRAP))
    parts += [(_rope(way, 0.0035, 8), CORD) for way in _whiskers()]
    points, faces, places = boxes([(0, 0.04, 0.195), (0, -0.19, 0.225)], (0.08, 0.055, 0.03))
    parts.append(((_scaled(points), faces, places), BUCKLE))
    return _coloured("VolvicHarness", parts, smooth=True)


def _whiskers():
    """Three on each side of his muzzle."""
    for side in (-1, 1):
        for number, rise in enumerate((0.035, 0.0, -0.035)):
            root = np.array([side * 0.11, 0.37 + rise * 0.5, 0.31])
            yield [root, root + [side * 0.12, rise, 0], root + [side * 0.22, rise * 2 - 0.02, -0.05]]


def _gore(number):
    """A slice of the canopy, blown up between its two seams, its edge drawn up in the middle."""
    down, across = np.meshgrid(np.linspace(0.06, 1, RINGS), np.linspace(0, 1, COLUMNS), indexing="ij")
    turn = (number + across) / GORES * 2 * np.pi
    blown = np.sin(np.pi * across)
    far = RADIUS * np.sin(down * 1.72) * (1 + 0.07 * blown * down)
    height = RIM + (TOP - RIM) * (np.cos(down * 1.72) + 0.15) / 1.15 + 0.06 * blown * down**4 + 0.025 * blown * down
    return np.stack([far * np.sin(turn), height, far * np.cos(turn)], -1), np.stack([number * 0.25 + across * 0.25, 1 - down * 0.8], -1)


def _canopy():
    gores = [_gore(number) for number in range(GORES)]
    sewn = []
    for grid, places in gores:
        points, faces, _ = as_parts(_scaled(grid))
        sewn.append((points, faces, places.reshape(-1, 2)))
    canopy = joined("VolvicCanopy", "plaid", sewn, darkest=0.4)
    cords = []
    for number, (grid, _) in enumerate(gores):
        seam = grid[:, 0]
        cords.append((_rope(seam, 0.009, 16), SEAM))
        hold = HOLDS[int(seam[-1][0] > 1e-3 or number == 0)] + [0, 0.14, 0]
        cords.append((_rope([seam[-1], (seam[-1] + hold) / 2, hold], 0.006, 4), CORD))
    return [canopy, _coloured("VolvicCords", cords, smooth=True)]
