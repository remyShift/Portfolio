"""Builds the miniature of the reel again, in wheel.blend. Run export.py after it.

/Applications/Blender.app/Contents/MacOS/Blender -b models/wheel/wheel.blend -P models/wheel/reel.py

It needs a build of the site (`pnpm build`), for its typeface. The first image of the page: the film between two reels,
turned a little, with the empty one at the top.
"""

import math
import sys
from pathlib import Path

import bmesh
from mathutils import Matrix

sys.path.append(str(Path(__file__).resolve().parent))
from miniature import Miniature, built_font  # noqa: E402  Why here: Blender runs the script, the folder is not on its path.

# The colours of the page.
COLOURS = {
    "Film": "#16110d",
    "Letters": "#ffb8d9",
    "Steel": "#8b8d92",
    "Steel_Dark": "#5d5f64",
    "Paper": "#fff4e2",
    "Orange": "#ff5a1f",
    "Fur": "#ff9a4d",
    "Stripes": "#d9601a",
}

HALF_WIDTH = 0.44
TOP_REEL, BOTTOM_REEL = 0.46, -0.46
REEL_RADIUS = 0.35
CORE, FULL_ROLL = 0.1, 0.2
SPINDLE = -0.2
FILM_FRONT = SPINDLE - FULL_ROLL
# A reel as deep as it is high would stand far out of the wheel.
DEPTH = 0.65
TURNED = math.radians(-24)

# From the front of the core at the top to the front of the roll at the bottom, in y and z.
FILM_PATH = (
    (SPINDLE - CORE, TOP_REEL),
    (SPINDLE - CORE - 0.035, 0.32),
    (FILM_FRONT + 0.012, 0.12),
    (FILM_FRONT, -0.12),
    (FILM_FRONT, BOTTOM_REEL),
)

HOLES, HOLE_RADIUS, HOLES_FROM_THE_AXLE = 5, 0.085, 0.205
PERFORATIONS = 9

# The letters of his name lean back less than the film under them, which goes away to the reel at the top.
LETTERS_FRONT = FILM_FRONT - 0.006

reel = Miniature("Reel", COLOURS)
DISPLAY = built_font("Bowlby One")
ALONG_THE_AXLE = Matrix.Rotation(math.pi / 2, 4, "Y")


def cylinder(colour, x, z, radius, sides=28):
    start, end = x
    reel.cone(colour, ((start + end) / 2, SPINDLE, z), (radius, radius), end - start, sides, ALONG_THE_AXLE)


def side_of_a_reel(x, z):
    """A rim, an axle and the bars between the holes."""
    thickness = (x - 0.014, x + 0.014)
    ring(z, thickness, (HOLES_FROM_THE_AXLE + HOLE_RADIUS, REEL_RADIUS))
    cylinder("Steel", thickness, z, HOLES_FROM_THE_AXLE - HOLE_RADIUS)
    for bar in range(HOLES):
        turn = Matrix.Rotation(2 * math.pi * (bar + 0.5) / HOLES, 4, "X")
        before = len(reel.shape.verts)
        reel.box("Steel", thickness, (-0.05, 0.05), (0.08, HOLES_FROM_THE_AXLE + HOLE_RADIUS + 0.01))
        reel.shape.verts.ensure_lookup_table()
        placed = Matrix.Translation((0, SPINDLE, z)) @ turn
        bmesh.ops.transform(reel.shape, matrix=placed, verts=reel.shape.verts[before:])


def ring(z, x, radii, sides=32):
    part = bmesh.new()
    corners = [
        [
            part.verts.new((side, SPINDLE + radius * math.sin(turn), z + radius * math.cos(turn)))
            for side, radius in ((x[0], radii[0]), (x[0], radii[1]), (x[1], radii[1]), (x[1], radii[0]))
        ]
        for turn in (2 * math.pi * step / sides for step in range(sides))
    ]
    for step in range(sides):
        here, following = corners[step], corners[(step + 1) % sides]
        for corner in range(4):
            beside = (corner + 1) % 4
            part.faces.new((here[corner], here[beside], following[beside], following[corner]))
    bmesh.ops.recalc_face_normals(part, faces=part.faces)
    reel.add(part, "Steel")


def reels():
    for z, roll, colour in ((TOP_REEL, CORE, "Steel_Dark"), (BOTTOM_REEL, FULL_ROLL, "Film")):
        cylinder(colour, (-HALF_WIDTH, HALF_WIDTH), z, roll)
        for side in (-1, 1):
            side_of_a_reel(side * (HALF_WIDTH + 0.03), z)


def film():
    back = [(y + 0.012, z) for y, z in reversed(FILM_PATH)]
    reel.beam("Film", (-HALF_WIDTH + 0.02, HALF_WIDTH - 0.02), [*FILM_PATH, *back])


def place_on_film(z):
    """How far in front the film is at this height."""
    for (y, high), (following, low) in zip(FILM_PATH, FILM_PATH[1:]):
        if low <= z <= high:
            return y + (following - y) * (high - z) / (high - low)
    return FILM_FRONT


def frames():
    for step in range(PERFORATIONS):
        z = 0.36 - step * 0.1
        for side in (-1, 1):
            x = side * (HALF_WIDTH - 0.06)
            y = place_on_film(z)
            reel.box("Letters", (x - 0.018, x + 0.018), (y + 0.008, y - 0.004), (z - 0.026, z + 0.026))
    reel.lettering("RÉMY", "Letters", DISPLAY, (0, LETTERS_FRONT, 0.07), (0.62, 0.22))
    reel.box("Paper", (-0.33, 0.33), (FILM_FRONT, FILM_FRONT - 0.008), (-0.48, -0.08))
    for x, z in (((-0.28, -0.06), -0.16), ((-0.28, 0.22), -0.25), ((-0.28, 0.12), -0.32)):
        reel.box("Film", x, (FILM_FRONT - 0.008, FILM_FRONT - 0.012), (z - 0.016, z + 0.016))
    reel.box("Orange", (0.12, 0.28), (FILM_FRONT - 0.008, FILM_FRONT - 0.012), (-0.18, -0.13))


def volvic():
    """The cat of Rémy, asleep on the last two letters, in flat shapes as the page prints him."""
    sheets = iter(range(1, 9))

    def sheet(colour, outline):
        front = LETTERS_FRONT - 0.004 * next(sheets)
        reel.plate(colour, outline, (front + 0.004, front))

    sheet("Fur", [(-0.06, 0.1), (-0.05, 0.07), (-0.025, 0.07), (-0.02, 0.12), (0.0, 0.16), (-0.045, 0.17)])
    sheet("Fur", oval((0.085, 0.195), (0.135, 0.075)))
    for x, lean in ((0.01, 0.014), (0.06, 0.006), (0.11, -0.002)):
        reel.plate("Stripes", [(x, 0.272 - lean * 1.5), (x + 0.024, 0.274 - lean), (x + 0.018, 0.215)], (LETTERS_FRONT, LETTERS_FRONT - 0.014))
    sheet("Fur", [(0.15, 0.2), (0.157, 0.298), (0.2, 0.262), (0.245, 0.262), (0.284, 0.292), (0.288, 0.2)])
    sheet("Fur", oval((0.22, 0.205), (0.078, 0.06)))
    sheet("Paper", oval((0.217, 0.177), (0.028, 0.02)))
    for x in (0.182, 0.25):
        reel.box("Film", (x - 0.016, x + 0.016), (LETTERS_FRONT, LETTERS_FRONT - 0.026), (0.207, 0.215))
    sheet("Paper", oval((0.13, 0.15), (0.042, 0.018)))


def oval(middle, radii, sides=18):
    turns = (2 * math.pi * side / sides for side in range(sides))
    return [(middle[0] + radii[0] * math.cos(turn), middle[1] + radii[1] * math.sin(turn)) for turn in turns]


def turn_it():
    """As on the page, then with its back against the seat."""
    squeezed = Matrix.Diagonal((1, DEPTH, 1, 1))
    bmesh.ops.transform(reel.shape, matrix=squeezed @ Matrix.Rotation(TURNED, 4, "Z"), verts=reel.shape.verts)
    behind = max(corner.co.y for corner in reel.shape.verts)
    middle = (max(corner.co.x for corner in reel.shape.verts) + min(corner.co.x for corner in reel.shape.verts)) / 2
    bmesh.ops.translate(reel.shape, vec=(-middle, -behind, 0), verts=reel.shape.verts)


for build_part in (reels, film, frames, volvic, turn_it):
    build_part()
reel.save("Reel_Film", (0, min(corner.co.y for corner in reel.shape.verts), 0))
