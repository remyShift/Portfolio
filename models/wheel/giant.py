"""Builds the miniature of the giant again, in wheel.blend. Run export.py after it.

/Applications/Blender.app/Contents/MacOS/Blender -b models/wheel/wheel.blend -P models/wheel/giant.py

His jacket, shut up to the collar as the page opens, with Volvic under his parachute and the helicopter of the police.
"""

import math
import sys
from pathlib import Path

import bmesh
from mathutils import Matrix, Vector

sys.path.append(str(Path(__file__).resolve().parent))
from miniature import Miniature  # noqa: E402  Why here: Blender runs the script, the folder is not on its path.

COLOURS = {
    "Leather": "#33363a",
    "Side": "#222428",
    "Rib": "#15161a",
    "Red": "#e0262f",
    "Zip": "#e4deda",
    "Skin": "#e2b090",
    "Denim": "#3a3d45",
    "Cloth": "#fff4dc",
    "Fur": "#ef8127",
    "White": "#fffaf2",
    "Police": "#1f3f8f",
    "Glass": "#9fd0ee",
    "Dark": "#17171c",
}

giant = Miniature("Giant", COLOURS)

MIDDLE = -0.22
ROUND = 28
# From his jeans to the edge of his collar: how high, half as wide, half as deep, and what it is made of up to the next.
BODY = (
    (-0.7, 0.31, 0.15, "Denim"),
    (-0.56, 0.32, 0.15, "Denim"),
    (-0.56, 0.35, 0.175, "Rib"),
    (-0.46, 0.365, 0.185, "Rib"),
    (-0.45, 0.385, 0.205, "Leather"),
    (-0.2, 0.39, 0.215, "Leather"),
    (0.1, 0.385, 0.215, "Leather"),
    (0.27, 0.365, 0.205, "Leather"),
    (0.37, 0.29, 0.18, "Leather"),
    (0.43, 0.225, 0.16, "Leather"),
    (0.46, 0.215, 0.155, "Leather"),
    (0.63, 0.235, 0.165, "Rib"),
    (0.63, 0.2, 0.13, "Rib"),
    (0.55, 0.19, 0.12, "Rib"),
)
# How square his body is from above: 2 for an ellipse.
SQUARENESS = 2.6
# Past this turn from his front, the leather of his sides.
FRONT = math.radians(52)

# From his shoulder into his pocket: across, towards the visitor, up, and how thick.
SLEEVE = (
    (0.2, -0.22, 0.34, 0.07),
    (0.28, -0.22, 0.325, 0.105),
    (0.37, -0.22, 0.27, 0.118),
    (0.465, -0.225, 0.12, 0.118),
    (0.51, -0.24, -0.06, 0.112),
    (0.505, -0.275, -0.2, 0.105),
    (0.455, -0.33, -0.3, 0.09),
)
CUFF = ((0.455, -0.33, -0.3, 0.082), (0.395, -0.375, -0.35, 0.074))
HAND = ((0.405, -0.37, -0.34, 0.055), (0.34, -0.41, -0.375, 0.058), (0.27, -0.42, -0.4, 0.05))
# Around a sleeve, in degrees from its outer side to its front: where each colour starts.
STRIPES = (
    (-4, "Red"),
    (18, "Side"),
    (28, "Red"),
    (50, "Side"),
    (60, "Red"),
    (82, "Side"),
    (120, "Side"),
    (165, "Side"),
    (210, "Side"),
    (260, "Side"),
    (310, "Side"),
)
SIDES_OF_A_TUBE = 8


def skin(rings, colour_of, closed=True):
    """Joins rings of as many points, each one to the next. `colour_of` a ring and a side of it."""
    part = bmesh.new()
    rings = [[part.verts.new(point) for point in ring] for ring in rings]
    for index, (low, high) in enumerate(zip(rings, rings[1:])):
        for side in range(len(low)):
            beside = (side + 1) % len(low)
            face = part.faces.new((low[side], low[beside], high[beside], high[side]))
            face.smooth = True
            face.material_index = giant.slots[colour_of(index, side)]
    if closed:
        for index, ring in ((0, rings[0]), (-1, rings[-1])):
            part.faces.new(ring).material_index = giant.slots[colour_of(index, 0)]
    bmesh.ops.recalc_face_normals(part, faces=part.faces)
    giant.add_painted(part)


def around_the_body(height, wide, deep):
    for side in range(ROUND):
        turn = 2 * math.pi * side / ROUND
        across, front = math.sin(turn), math.cos(turn)
        yield Vector((wide * squared(across), MIDDLE - deep * squared(front), height))


def squared(part):
    return math.copysign(abs(part) ** (2 / SQUARENESS), part)


def body():
    def colour_of(ring, side):
        colour = BODY[ring][3]
        turn = 2 * math.pi * (side + 0.5) / ROUND
        is_at_the_front = min(turn, 2 * math.pi - turn) < FRONT
        return "Side" if colour == "Leather" and not is_at_the_front else colour

    skin([list(around_the_body(*ring[:3])) for ring in BODY], colour_of)
    giant.cone("Skin", (0, MIDDLE, 0.64), (0.125, 0.12), 0.2, 16)


def zip_of_the_jacket():
    edges = [(height, MIDDLE - deep) for height, _, deep, colour in BODY[2:12]]
    part = bmesh.new()
    rows = [[part.verts.new((x, y - 0.012, height)) for x in (-0.02, 0.02)] for height, y in edges]
    for low, high in zip(rows, rows[1:]):
        part.faces.new((low[0], low[1], high[1], high[0]))
    giant.add(part, "Zip")
    giant.plate("Zip", [(-0.022, 0.47), (0.022, 0.47), (0.03, 0.55), (0.042, 0.65), (-0.042, 0.65), (-0.03, 0.55)], (-0.37, -0.42))


def rounded(path, steps=3):
    """The same way, with more places on it for its bends to be round."""
    ends = [Vector(path[0]), *(Vector(place) for place in path), Vector(path[-1])]
    for before, start, end, after in zip(ends, ends[1:], ends[2:], ends[3:]):
        for step in range(steps):
            t = step / steps
            yield tuple(
                0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3)
                for a, b, c, d in zip(before, start, end, after)
            )
    yield path[-1]


def tube(path, colours, mirrored=False):
    """Along places that each say their thickness. `colours` go around it, each from its turn to the next."""
    across = -1 if mirrored else 1
    places = [Vector((x * across, y, z)) for x, y, z, _ in path]
    rings = []
    for index, place in enumerate(places):
        way = (places[min(index + 1, len(places) - 1)] - places[max(index - 1, 0)]).normalized()
        front = (Vector((0, -1, 0)) + way * way.y).normalized()
        outer = way.cross(front).normalized() * -across
        thick = path[index][3]
        turns = [math.radians(turn) for turn, _ in colours]
        rings.append([place + thick * (outer * math.cos(turn) + front * math.sin(turn)) for turn in turns])
    skin(rings, lambda _, side: colours[side][1])


def plain(colour, sides=SIDES_OF_A_TUBE):
    return [(360 * side / sides, colour) for side in range(sides)]


def arms():
    for mirrored in (False, True):
        tube(list(rounded(SLEEVE)), STRIPES, mirrored)
        tube(CUFF, plain("Rib", 10), mirrored)
        tube(HAND, plain("Skin"), mirrored)
        across = -1 if mirrored else 1
        ball("Leather", (0.2 * across, -0.405, -0.33), (0.15, 0.065, 0.125), sides=14, rings=7)


def ball(colour, at, radii, sides=8, rings=6, turned=Matrix()):
    part = bmesh.new()
    bmesh.ops.create_uvsphere(part, u_segments=sides, v_segments=rings, radius=1)
    bmesh.ops.transform(part, matrix=Matrix.Translation(at) @ turned @ Matrix.Diagonal((*radii, 1)), verts=part.verts)
    for face in part.faces:
        face.smooth = True
    giant.add(part, colour)


def marks():
    """Those of his chest."""
    front = (-0.42, -0.445)
    star = [(0, 0.07), (0.012, 0.016), (0.032, 0), (0.012, -0.016), (0, -0.07), (-0.012, -0.016), (-0.032, 0), (-0.012, 0.016)]
    giant.plate("Zip", [(x - 0.2, z + 0.13) for x, z in star], front)
    moon = [(0.045 * math.sin(turn), 0.045 * math.cos(turn)) for turn in (math.radians(25 * step) for step in range(8))]
    inside = [(0.72 * x - 0.012, 0.78 * z) for x, z in moon[::-1]]
    giant.plate("Zip", [(x - 0.13, z + 0.13) for x, z in moon + inside], front)


GORES = 10


def parachute(at, radius):
    """A dome in gores, with the lines down to who hangs from it."""
    levels = [(math.cos(turn), math.sin(turn)) for turn in (math.radians(degrees) for degrees in (8, 35, 62, 84))]
    rings = [
        [
            at + radius * Vector((wide * math.sin(turn), -0.8 * wide * math.cos(turn), 0.72 * high))
            for turn in (2 * math.pi * side / GORES for side in range(GORES))
        ]
        for wide, high in levels
    ]
    skin(rings, lambda _, side: ("Red", "Cloth")[side % 2])


def line(start, end, thick, colour):
    way = Vector(end) - Vector(start)
    turned = way.to_track_quat("Z", "Y").to_matrix().to_4x4()
    giant.cone(colour, (Vector(start) + Vector(end)) / 2, (thick, thick), way.length, 4, turned)


def volvic(at):
    def placed(x, y, z):
        return at + Vector((x, y, z))

    ball("Fur", placed(0, 0, 0), (0.05, 0.045, 0.075))
    ball("White", placed(0, -0.022, -0.012), (0.032, 0.03, 0.055))
    ball("Fur", placed(0, -0.012, 0.105), (0.062, 0.052, 0.052), sides=10)
    ball("White", placed(0, -0.05, 0.088), (0.028, 0.02, 0.02))
    for side in (-1, 1):
        giant.cone("Fur", placed(0.038 * side, -0.01, 0.162), (0.024, 0), 0.045, 4)
        ball("Dark", placed(0.024 * side, -0.058, 0.114), (0.009, 0.008, 0.012), sides=6, rings=4)
        tube([(*placed(0.03 * side, 0, 0.035), 0.02), (*placed(0.085 * side, 0, 0.13), 0.018)], plain("Fur", 6))
        ball("White", placed(0.088 * side, 0, 0.14), (0.021, 0.021, 0.021), sides=6, rings=4)
        tube([(*placed(0.025 * side, 0, -0.05), 0.022), (*placed(0.04 * side, -0.01, -0.12), 0.019)], plain("Fur", 6))
        ball("White", placed(0.042 * side, -0.014, -0.125), (0.022, 0.026, 0.018), sides=6, rings=4)
        for edge in (0.3, 1):
            line(placed(0.088 * side, 0, 0.14), placed(0.19 * side * edge, -0.1 * (1 - edge), 0.27), 0.0035, "Cloth")
    tail = ((0.03, 0.02, -0.05), (0.09, 0.02, -0.075), (0.12, 0.02, -0.03), (0.11, 0.02, 0.02))
    tube([(*placed(*place), 0.015) for place in tail], plain("Fur", 6))
    parachute(placed(0, 0, 0.255), 0.2)


def helicopter(at):
    def placed(x, y, z):
        return at + Vector((x, y, z))

    ball("Police", placed(0, 0, 0), (0.105, 0.065, 0.07), sides=12, rings=8)
    ball("Glass", placed(0.045, -0.01, 0.01), (0.072, 0.062, 0.052), sides=10)
    giant.box("White", (at.x - 0.085, at.x + 0.02), (at.y - 0.067, at.y + 0.06), (at.z - 0.032, at.z - 0.006))
    tube([(*placed(-0.07, 0, 0.015), 0.032), (*placed(-0.25, 0, 0.04), 0.013)], plain("Police", 6))
    giant.plate("White", [(at.x + x, at.z + z) for x, z in ((-0.235, 0.03), (-0.285, 0.1), (-0.26, 0.1), (-0.205, 0.04))], (at.y - 0.008, at.y + 0.008))
    line(placed(0, 0, 0.06), placed(0, 0, 0.105), 0.012, "Dark")
    for turn in (18, 108):
        turned = Matrix.Rotation(math.radians(turn), 4, "Z")
        part = bmesh.new()
        bmesh.ops.create_cube(part, size=1)
        shaped = Matrix.Translation(placed(0, 0, 0.108)) @ turned @ Matrix.Diagonal((0.42, 0.026, 0.008, 1))
        bmesh.ops.transform(part, matrix=shaped, verts=part.verts)
        giant.add(part, "Dark")
    for side in (-1, 1):
        line(placed(-0.09, 0.045 * side, -0.1), placed(0.1, 0.045 * side, -0.1), 0.007, "Dark")
        for x in (-0.045, 0.05):
            line(placed(x, 0.03 * side, -0.05), placed(x, 0.045 * side, -0.1), 0.006, "Dark")


for build_part in (body, arms, zip_of_the_jacket, marks):
    build_part()
volvic(Vector((0.22, -0.56, -0.08)))
helicopter(Vector((-0.33, -0.5, 0.5)))
giant.save("Giant_Zip", (0, MIDDLE - 0.2, 0))
