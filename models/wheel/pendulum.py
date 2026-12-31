"""Builds the miniature of the pendulum again, in wheel.blend. Run export.py after it.

/Applications/Blender.app/Contents/MacOS/Blender -b models/wheel/wheel.blend -P models/wheel/pendulum.py

It needs a build of the site (`pnpm build`), for its typeface. The first screen of the page, as a block of painted clay:
the rope cuts it in two, and its tile hangs in front.
"""

import math
import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parent))
from miniature import Miniature, built_font  # noqa: E402  Why here: Blender runs the script, the folder is not on its path.

# The colours of the page.
COLOURS = {
    "Red": "#c4122f",
    "Red_Light": "#e42a4d",
    "Pink": "#f3c6d8",
    "Cream": "#fff4e6",
    "Rope": "#1b0309",
    "Rope_Light": "#4d1626",
}

HALF_WIDTH = 0.55
TOP, BOTTOM = 0.82, -0.86
FRONT = -0.2
# The rope leans as on the first screen.
HOOK = (-0.14, FRONT - 0.03, TOP)
LEAN = math.atan(1 / 1.18)
ROPE_LENGTH = 0.64
STRANDS = 26

pendulum = Miniature("Pendulum", COLOURS)
DISPLAY = built_font("Unbounded")


def screen():
    pendulum.box("Red", (-HALF_WIDTH, HALF_WIDTH), (0, FRONT), (BOTTOM, TOP), 0.03, segments=2)
    # The other side of the rope, down to the edge.
    edge = HALF_WIDTH - 0.03
    outline = [(HOOK[0], TOP - 0.03), (edge, TOP - 0.03), (edge, TOP - (edge - HOOK[0]) / math.tan(LEAN))]
    pendulum.plate("Pink", outline, (FRONT + 0.01, FRONT - 0.012))


def question():
    pendulum.lettering("?", "Cream", DISPLAY, (-0.12, FRONT - 0.004, -0.42), (0.46, 0.66), bold=0.02)


def rope():
    """Along the whole cut. Two strands, twisted."""
    length = (HALF_WIDTH - 0.02 - HOOK[0]) / math.sin(LEAN)
    x, y, z = HOOK
    with pendulum.turned(-LEAN, HOOK):
        for strand in range(STRANDS):
            low = z - (strand + 1) * length / STRANDS
            colour = "Rope_Light" if strand % 2 else "Rope"
            pendulum.cone(colour, (x, y, low + length / STRANDS / 2), (0.021, 0.021), length / STRANDS, 8)


def tile():
    x, y, z = HOOK
    middle, half = z - ROPE_LENGTH, 0.19
    with pendulum.turned(-LEAN, HOOK):
        pendulum.box("Red_Light", (x - half, x + half), (y, y - 0.16), (middle - half, middle + half), 0.07, segments=3)
        pendulum.lettering("R", "Cream", DISPLAY, (x, y - 0.16, middle), (0.19, 0.17), bold=0.02)


for build_part in (screen, question, rope, tile):
    build_part()
pendulum.save("Pendulum_Rope", (HOOK[0], FRONT, 0.2))
