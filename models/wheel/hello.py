"""Builds the miniature of the hello again, in wheel.blend. Run export.py after it.

/Applications/Blender.app/Contents/MacOS/Blender -b models/wheel/wheel.blend -P models/wheel/hello.py

The first drawing of the page: the word "salut", one inflated silver line in front of orange waves.
"""

import math
import sys
from pathlib import Path

import bmesh
from mathutils import Matrix, Vector

sys.path.append(str(Path(__file__).resolve().parent))
from miniature import Miniature  # noqa: E402  Why here: Blender runs the script, the folder is not on its path.

# The colours of the page as it opens. A miniature has one material, that is opaque: the glass is in the colours of the
# line, lighter than on the page, to be read from far away.
COLOURS = {
    "Wave": "#1b3182",
    "Seam": "#0a1440",
    "Glass_Light": "#ffffff",
    "Glass_Edge": "#c2e2ff",
    "Glass": "#9ccbf7",
    "Glass_Deep": "#74b0f0",
}

# What `traceLine(spell('salut'))` of src/portfolios/hello gives, with fewer beads: x, y going up, and how far in front.
STROKES = (
    (
        "-2.73,-1.06,-0.05 -2.61,-0.93,-0.08 -2.5,-0.79,-0.08 -2.39,-0.65,-0.07 -2.3,-0.5,-0.07 -2.23,-0.35,-0.06 "
        "-2.16,-0.19,-0.03 -2.06,-0.08,-0.01 -2.05,-0.25,0.01 -2.04,-0.43,0.01 -1.99,-0.6,-0.03 -1.95,-0.77,-0.09 "
        "-2,-0.93,-0.12 -2.1,-1.07,-0.11 -2.26,-1.15,-0.05 -2.43,-1.14,0.03 -2.46,-1.05,0.1 -2.31,-1.13,0.1 "
        "-2.14,-1.16,0.1 -1.96,-1.14,0.08 -1.82,-1.05,0.01 -1.71,-0.91,-0.05 -1.61,-0.77,-0.09 -1.51,-0.63,-0.1 "
        "-1.4,-0.49,-0.11 -1.29,-0.35,-0.11 -1.16,-0.23,-0.09 -1,-0.18,-0.07 -1.17,-0.16,-0.01 -1.33,-0.22,0.05 "
        "-1.46,-0.34,0.09 -1.55,-0.49,0.12 -1.61,-0.65,0.14 -1.62,-0.83,0.16 -1.58,-0.99,0.14 -1.47,-1.13,0.07 "
        "-1.3,-1.1,0.02 -1.16,-1,-0.04 -1.05,-0.86,-0.08 -0.97,-0.71,-0.09 -0.89,-0.55,-0.06 -0.83,-0.38,0 "
        "-0.78,-0.22,0.05 -0.81,-0.37,0.09 -0.85,-0.54,0.11 -0.88,-0.71,0.13 -0.89,-0.89,0.11 -0.85,-1.05,0.06 "
        "-0.7,-1.13,0.02 -0.53,-1.09,-0.03 -0.38,-1.01,-0.07 -0.26,-0.88,-0.1 -0.15,-0.74,-0.12 -0.06,-0.6,-0.11 "
        "0.03,-0.45,-0.09 0.11,-0.29,-0.07 0.19,-0.13,-0.05 0.26,0.03,-0.03 0.32,0.19,-0.02 0.38,0.36,-0.01 "
        "0.43,0.52,-0 0.47,0.69,-0 0.49,0.87,-0 0.45,1.04,-0 0.35,1.16,0 0.22,1.05,0 0.14,0.89,0 0.08,0.73,0 "
        "0.04,0.56,0.01 0.01,0.39,0.01 -0.02,0.22,0.02 -0.05,0.04,0.04 -0.09,-0.13,0.06 -0.12,-0.3,0.08 "
        "-0.14,-0.47,0.1 -0.16,-0.65,0.12 -0.15,-0.82,0.11 -0.11,-0.99,0.08 -0.01,-1.12,0.04 0.16,-1.11,-0 "
        "0.29,-0.99,-0.04 0.39,-0.85,-0.08 0.47,-0.7,-0.11 0.55,-0.54,-0.09 0.61,-0.38,-0.05 0.68,-0.21,-0.01 "
        "0.65,-0.33,0.04 0.61,-0.5,0.08 0.58,-0.67,0.11 0.57,-0.85,0.09 0.6,-1.02,0.05 0.72,-1.13,0.01 "
        "0.89,-1.11,-0.03 1.01,-0.99,-0.07 1.11,-0.84,-0.11 1.18,-0.68,-0.11 1.23,-0.52,-0.09 1.28,-0.35,-0.04 "
        "1.33,-0.19,0.01 1.29,-0.36,0.05 1.25,-0.54,0.1 1.22,-0.71,0.12 1.21,-0.88,0.11 1.25,-1.05,0.07 "
        "1.4,-1.13,0.04 1.56,-1.08,0 1.71,-0.98,-0.03 1.8,-0.84,-0.07 1.88,-0.68,-0.11 1.96,-0.53,-0.14 "
        "2.02,-0.36,-0.17 2.07,-0.19,-0.21 2.12,-0.03,-0.24 2.17,0.14,-0.23 2.22,0.31,-0.17 2.27,0.48,-0.11 "
        "2.28,0.46,-0.05 2.24,0.29,-0.04 2.2,0.12,-0.03 2.16,-0.05,-0 2.13,-0.22,0.04 2.09,-0.39,0.06 "
        "2.06,-0.56,0.08 2.05,-0.74,0.07 2.05,-0.91,0.06 2.09,-1.08,0.04 2.24,-1.15,0.02 2.41,-1.1,0.01 "
        "2.54,-0.98,0 2.66,-0.86,0"
    ),
    (
        "1.81,0.04,0 2.04,0.07,0.16 2.27,0.11,0.19 2.5,0.14,0.1 2.73,0.18,0"
    ),
)
THICKNESS = 0.3
# Around the line, from its right side to its front, then its left side and its back: a tube of glass is light on its
# edges and deep in its middle, with one reflection along it.
REFLECTIONS = (
    "Glass_Edge",
    "Glass",
    "Glass_Deep",
    "Glass_Light",
    "Glass",
    "Glass_Edge",
    "Glass",
    "Glass",
    "Glass",
    "Glass",
)
SIDES = len(REFLECTIONS)
WORD_WIDTH = 1.16
TILT = math.radians(-9)
IN_FRONT = -0.33

HALF_WIDTH, HALF_HEIGHT = 0.52, 0.7
CORNER = 0.1
COLUMNS = 12
WAVES = 5
FLAT, SWELL = 0.06, 0.13
# Where a wave has its points, from its foot to its top. The seam goes from the last one to the next wave.
WAVE_STEPS = (0.05, 0.15, 0.3, 0.5, 0.7, 0.85, 0.95)

hello = Miniature("Hello", COLOURS)


def beads_of(stroke):
    scale = WORD_WIDTH / 5.45
    for bead in stroke.split():
        x, up, front = (float(place) * scale for place in bead.split(","))
        yield Vector((x, -front, up))


def line():
    radius = THICKNESS / 2 * WORD_WIDTH / 5.45
    placed = Matrix.Translation((0, IN_FRONT, 0)) @ Matrix.Rotation(TILT, 4, "Y")
    for stroke in STROKES:
        tube(list(beads_of(stroke)), radius, placed)


def tube(beads, radius, placed):
    part = bmesh.new()
    rings = []
    for index, bead in enumerate(beads):
        way = (beads[min(index + 1, len(beads) - 1)] - beads[max(index - 1, 0)]).normalized()
        across = way.cross(Vector((0, 1, 0))).normalized()
        front = way.cross(across)
        turns = [2 * math.pi * side / SIDES for side in range(SIDES)]
        rings.append([part.verts.new(bead + radius * (across * math.cos(turn) + front * math.sin(turn))) for turn in turns])
    for here, following in zip(rings, rings[1:]):
        for side in range(SIDES):
            beside = (side + 1) % SIDES
            face = part.faces.new((here[side], here[beside], following[beside], following[side]))
            face.material_index = hello.slots[REFLECTIONS[side]]
    for ring, bead, neighbour in ((rings[0], beads[0], beads[1]), (rings[-1], beads[-1], beads[-2])):
        tip = part.verts.new(bead + (bead - neighbour).normalized() * radius * 0.7)
        for side in range(SIDES):
            face = part.faces.new((ring[side], ring[(side + 1) % SIDES], tip))
            face.material_index = hello.slots["Glass"]
    for face in part.faces:
        face.smooth = True
    bmesh.ops.recalc_face_normals(part, faces=part.faces)
    bmesh.ops.transform(part, matrix=placed, verts=part.verts)
    hello.add_painted(part)


def bend_at(x):
    """How much higher the waves are here, in waves."""
    return 0.45 * math.sin(3.4 * x + 0.9) + 0.14 * math.sin(8 * x)


def top_at(x):
    """Half the height of the panel here, with its round corners."""
    into = max(abs(x) - (HALF_WIDTH - CORNER), 0)
    return HALF_HEIGHT - CORNER + math.sqrt(max(CORNER * CORNER - into * into, 0))


def waves():
    part = bmesh.new()
    places = [HALF_WIDTH * math.sin(math.pi / 2 * (2 * column / COLUMNS - 1)) for column in range(COLUMNS + 1)]
    steps = [wave + step for wave in range(-1, WAVES + 1) for step in WAVE_STEPS]
    rows = [[swollen(part, x, step) for x in places] for step in steps]
    for step, low, high in zip(steps, rows, rows[1:]):
        for column in range(COLUMNS):
            face = part.faces.new((low[column], low[column + 1], high[column + 1], high[column]))
            face.smooth = True
            face.material_index = hello.slots["Seam" if step % 1 > 0.9 else "Wave"]
    rim = [*rows[0], *(row[-1] for row in rows[1:]), *rows[-1][-2::-1], *(row[0] for row in rows[-2:0:-1])]
    back = [part.verts.new((corner.co.x, 0, corner.co.z)) for corner in rim]
    for corner in range(len(rim)):
        following = (corner + 1) % len(rim)
        part.faces.new((rim[corner], back[corner], back[following], rim[following])).material_index = hello.slots["Wave"]
    # What is over the edge was brought back to it.
    bmesh.ops.remove_doubles(part, verts=part.verts, dist=0.001)
    hello.add_painted(part)


def swollen(part, x, step):
    top = top_at(x)
    z = min(max(((step - bend_at(x)) / WAVES * 2 - 1) * HALF_HEIGHT, -top), top)
    to_the_edge = min((HALF_WIDTH - abs(x)) / 0.1, (top - abs(z)) / 0.1, 1)
    swell = math.sqrt(math.sin(math.pi * (step % 1)) * max(to_the_edge, 0))
    return part.verts.new((x, -FLAT - SWELL * swell, z))


for build_part in (waves, line):
    build_part()
hello.save("Hello_Line", (0, IN_FRONT, 0))
