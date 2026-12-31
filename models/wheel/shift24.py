"""Builds the miniature of the convenience store again, in wheel.blend. Run export.py after it.

/Applications/Blender.app/Contents/MacOS/Blender -b models/wheel/wheel.blend -P models/wheel/shift24.py

It replaces `Miniature_Shift24` and `Shift24_Door`, and what was changed by hand in them is lost. It needs a build of the
site (`pnpm build`), for the typeface of the sign, and a Mac, for the one of the Korean and of the small "24".
"""

import random
import sys
from pathlib import Path

import bpy

sys.path.append(str(Path(__file__).resolve().parent))
from miniature import Miniature, built_font  # noqa: E402  Why here: Blender runs the script, the folder is not on its path.

HEAVY = "/System/Library/Fonts/Supplemental/Arial Black.ttf"
KOREAN = "/System/Library/Fonts/AppleSDGothicNeo.ttc"

# The colours of the page: black, white, steel and one green. Red is for small things only.
COLOURS = {
    "Night": "#24272a",
    "Brick": "#4f3531",
    "Brick_Light": "#65443d",
    "Stone": "#9ba19e",
    "Pavement": "#4c5154",
    "Green": "#0b5a43",
    "Green_Dark": "#084634",
    "White": "#fbfdf9",
    "Glow": "#ffedc0",
    "Glass": "#dbe5e2",
    "Red": "#b3392b",
    "Ink": "#15181a",
    "Window": "#22333d",
    "Pale": "#c9d2cd",
    "Mustard": "#c79a4a",
}
# Twice in the list, twice as often on the shelves.
GOODS = ("Green", "Green", "Green_Dark", "White", "White", "Pale", "Pale", "Stone", "Red", "Mustard")

HALF_WIDTH = 0.55
SHOP_FRONT = -0.44
ROOF = 0.78
STRIPES = 10

# The same goods and the same bricks each time.
chance = random.Random(24)
shift24 = Miniature("Shift24", COLOURS)
box, cone, disc, beam, lettering = shift24.box, shift24.cone, shift24.disc, shift24.beam, shift24.lettering


def pavement():
    edge = HALF_WIDTH + 0.02
    box("Pavement", (-edge, edge), (0, -0.76), (-0.91, -0.85), 0.012)
    box("Stone", (-edge, edge), (-0.735, -0.765), (-0.912, -0.835), 0.008)


def shop():
    inside = HALF_WIDTH - 0.05
    box("Night", (-HALF_WIDTH, HALF_WIDTH), (0, -0.12), (-0.85, 0.06))
    box("Night", (-HALF_WIDTH, -inside), (0, SHOP_FRONT), (-0.85, 0))
    box("Night", (inside, HALF_WIDTH), (0, SHOP_FRONT), (-0.85, 0))
    box("Night", (-HALF_WIDTH, HALF_WIDTH), (0, SHOP_FRONT), (-0.06, 0.06))
    box("Glow", (-inside, inside), (-0.12, -0.13), (-0.85, -0.06))
    box("Glass", (-inside, inside), (-0.12, SHOP_FRONT), (-0.85, -0.835))
    shelves((-0.49, -0.17))
    shelves((0.17, 0.49))
    fridge()
    shop_window()


def shelves(x):
    for row in range(5):
        shelf = -0.82 + row * 0.145
        box("White", x, (-0.13, -0.33), (shelf - 0.014, shelf))
        left = x[0] + 0.012
        while left < x[1] - 0.05:
            width = chance.choice((0.034, 0.042, 0.052))
            height = chance.uniform(0.07, 0.1)
            box(chance.choice(GOODS), (left, left + width), (-0.2, -0.325), (shelf, shelf + height))
            left += width + 0.008


def fridge():
    box("Ink", (-0.15, 0.15), (-0.13, -0.17), (-0.835, -0.1))
    for middle in (-0.072, 0.072):
        box("Glass", (middle - 0.058, middle + 0.058), (-0.165, -0.176), (-0.79, -0.16))


def shop_window():
    frame = (SHOP_FRONT + 0.03, SHOP_FRONT)
    for post in (-0.5, -0.165, 0.165, 0.5):
        box("Stone", (post - 0.014, post + 0.014), frame, (-0.85, -0.06))
    box("Stone", (-0.5, 0.5), frame, (-0.86, -0.825))
    box("Stone", (-0.5, 0.5), frame, (-0.19, -0.165))


def sign():
    """What is read from far away."""
    edge = HALF_WIDTH + 0.034
    box("White", (-HALF_WIDTH - 0.03, HALF_WIDTH + 0.03), (-0.05, -0.56), (0, 0.29), 0.014)
    box("Green", (-edge, edge), (-0.05, -0.566), (0.245, 0.294), 0.01)
    box("Green", (-edge, edge), (-0.05, -0.566), (-0.004, 0.03), 0.01)
    lettering("SHIFT24", "Green", built_font("Archivo", "Italic"), (0, -0.564, 0.138), (0.98, 0.155))


def awning():
    edge = HALF_WIDTH + 0.02
    width = 2 * edge / STRIPES
    outline = [
        (SHOP_FRONT, -0.005),
        (-0.68, -0.095),
        (-0.68, -0.15),
        (-0.665, -0.15),
        (-0.665, -0.105),
        (SHOP_FRONT, -0.03),
    ]
    for stripe in range(STRIPES):
        left = -edge + stripe * width
        beam("Green_Dark" if stripe % 2 else "Green", (left, left + width), outline)


def upstairs():
    box("Brick", (-0.5, 0.5), (0, -0.4), (0.29, ROOF))
    for row in range(8):
        low = 0.315 + row * 0.058
        for column in range(9):
            left = -0.47 + column * 0.108 + (row % 2) * 0.05
            if chance.random() <= 0.42 and left + 0.08 <= 0.5:
                box("Brick_Light", (left, left + 0.08), (-0.398, -0.408), (low, low + 0.034))
    box("Stone", (-0.53, 0.53), (0, -0.43), (ROOF, ROOF + 0.045), 0.008)
    window(-0.27, "Glow")
    window(0.13, "Window")
    for slat in range(4):
        box("Mustard", (-0.38 + slat * 0.028, -0.37 + slat * 0.028), (-0.425, -0.431), (0.415, 0.675))


def window(middle, light):
    box("Ink", (middle - 0.15, middle + 0.15), (-0.39, -0.42), (0.39, 0.7))
    for pane in (middle - 0.07, middle + 0.07):
        box(light, (pane - 0.058, pane + 0.058), (-0.41, -0.428), (0.415, 0.675))
    box("Stone", (middle - 0.17, middle + 0.17), (-0.39, -0.45), (0.365, 0.39))


def sign_that_sticks_out():
    """As everywhere in Seoul: "24 hours"."""
    box("White", (0.34, 0.5), (-0.4, -0.6), (0.33, 0.74), 0.012)
    box("Green", (0.336, 0.504), (-0.4, -0.604), (0.7, 0.744), 0.008)
    lettering("24", "Green", bpy.data.fonts.load(HEAVY), (0.42, -0.604, 0.63), (0.12, 0.09))
    korean = bpy.data.fonts.load(KOREAN)
    for letter, height in (("시", 0.52), ("간", 0.405)):
        lettering(letter, "Ink", korean, (0.42, -0.604, height), (0.1, 0.09), resolution=1, bold=0.02)


def on_the_roof():
    cone("Stone", (-0.24, -0.2, 0.885), (0.13, 0.12), 0.12, 18)
    cone("Stone", (-0.24, -0.2, 0.955), (0.12, 0.03), 0.035, 18)
    box("White", (0.12, 0.34), (-0.1, -0.3), (0.825, 0.94), 0.01)
    disc("Ink", (0.23, -0.302, 0.882), 0.042, 0.01, 14)


def on_the_pavement():
    # The cone that keeps the place of a car.
    cone("Red", (-0.4, -0.6, -0.835), (0.065, 0.065), 0.03, 16)
    cone("Red", (-0.4, -0.6, -0.735), (0.042, 0.018), 0.19, 14)
    disc("White", (-0.4, -0.6, -0.6), 0.062, 0.018, 18)
    disc("Red", (-0.4, -0.606, -0.6), 0.062, 0.012, 18)
    disc("White", (-0.4, -0.614, -0.6), 0.042, 0.008, 16)
    # The table, with two cups, and its stool.
    cone("White", (0.33, -0.6, -0.665), (0.125, 0.125), 0.02, 20)
    cone("Stone", (0.33, -0.6, -0.76), (0.016, 0.016), 0.18, 8)
    cone("Stone", (0.33, -0.6, -0.845), (0.06, 0.06), 0.012, 14)
    cone("Green", (0.33, -0.62, -0.625), (0.024, 0.02), 0.065, 12)
    cone("Red", (0.4, -0.57, -0.63), (0.02, 0.026), 0.05, 12)
    cone("Green", (0.12, -0.63, -0.785), (0.058, 0.048), 0.13, 16)


for build_part in (pavement, shop, sign, awning, upstairs, sign_that_sticks_out, on_the_roof, on_the_pavement):
    build_part()
shift24.save("Shift24_Door", (0, -0.565, -0.2))
