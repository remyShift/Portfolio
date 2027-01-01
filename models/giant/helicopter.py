"""The helicopter of the police, which comes to see who this giant is. Its nose is towards +z and its rotor turns around y."""

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from city import _coloured
from paint import FINER, Print
from prints import FONT
from shapes import as_parts, boxes, joined, rope, turned

# Half of its width, then its lowest and its highest, from the nose to the end of the tail.
SECTIONS = (
    (1.1, 0.03, -0.17, -0.1), (1.0, 0.2, -0.33, 0.06), (0.75, 0.36, -0.44, 0.28), (0.35, 0.45, -0.48, 0.52),
    (-0.2, 0.46, -0.48, 0.58), (-0.7, 0.4, -0.4, 0.58), (-1.05, 0.2, -0.04, 0.5), (-1.35, 0.11, 0.14, 0.4), (-2.4, 0.07, 0.22, 0.36),
)
NOSE, TAIL = SECTIONS[0][0], SECTIONS[-1][0]
LOW, HIGH = -0.5, 0.62
# The mast of the rotor, and how long it all is in the units of the scene.
MAST = np.array([0, 0.84, -0.15])
LENGTH = 1
SIZE = LENGTH / (NOSE - TAIL + 0.25)
NAVY, WHITE, RED, STEEL, BLACK, BLUE = "#14264f", "#eef1f5", "#d22b36", "#a9b0ba", "#17181c", "#2f7dff"
PAINT = (1024, 328)


def helicopter():
    """Its body, its glass, its lights, then its rotor, which the scene turns: it is around its own mast."""
    return [_body(), _glass(), _fittings(), _beacons(), _rotor()]


def _scaled(points, middle=(0, 0, 0)):
    return (np.asarray(points, float) - middle) * SIZE


def _section(z):
    marks = np.array(SECTIONS[::-1])
    fine = np.linspace(TAIL, NOSE, 400)
    wide = 17
    values = []
    for column in range(1, 4):
        straight = np.pad(np.interp(fine, marks[:, 0], marks[:, column]), wide // 2, mode="reflect", reflect_type="odd")
        values.append(np.interp(z, fine, np.convolve(straight, np.ones(wide) / wide, "valid")))
    return values


def _skin(z, turn, side, over=0.0):
    """A point of the body: `turn` goes from its highest line to its lowest one, down the side."""
    half, low, high = _section(z)
    cos, sin = np.cos(turn), np.sin(turn)
    # Squarer than an oval.
    x = np.abs(sin) ** 0.8 * (half + over)
    y = (high + low) / 2 + np.sign(cos) * np.abs(cos) ** 0.8 * ((high - low) / 2 + over)
    return np.stack([side * x, y, z], -1)


def _half(z, turns, side, over=0.0):
    turn, z = np.meshgrid(turns, z)
    grid = _skin(z, turn, side, over)
    return grid if side < 0 else grid[:, ::-1]


def _body():
    """Both of its sides, each with its own half of the paint, so that POLICE reads on both."""
    sides = []
    for side in (-1, 1):
        grid = _half(np.linspace(NOSE, TAIL, 60), np.linspace(0, np.pi, 17), side)
        points, faces, _ = as_parts(_scaled(grid))
        along_it = (NOSE - grid[..., 2]) / (NOSE - TAIL)
        u = along_it if side > 0 else 1 - along_it
        v = (grid[..., 1] - LOW) / (HIGH - LOW)
        sides.append((points, faces, np.stack([u, v / 2 + (0.5 if side > 0 else 0)], -1).reshape(-1, 2)))
    return joined("Helicopter", "police", sides, darkest=0.4)


def paint_of_the_police(font_folder):
    """Navy blue, with a white belly, a red line between both, and its name on the doors and on the tail."""
    width, height = PAINT
    halves = [_side(font_folder, side) for side in (1, -1)]
    whole = Image.new("RGB", (width, height * 2))
    for number, half in enumerate(halves):
        whole.paste(half, (0, number * height))
    return whole


def _side(font_folder, side):
    width, height = PAINT
    print_ = Print(width, height, NAVY)

    def at(z, y):
        far = (NOSE - z) / (NOSE - TAIL)
        return (far if side > 0 else 1 - far) * width, (HIGH - y) / (HIGH - LOW) * height

    wave = [(1.1, -0.2), (0.5, -0.16), (-0.3, -0.16), (-0.9, 0.1), (-1.3, 0.26), (-2.4, 0.29)]
    print_.area([at(*mark) for mark in wave] + [at(-2.4, LOW), at(1.1, LOW)], WHITE)
    print_.line([at(*mark) for mark in wave], 9, RED)
    for z in (0.32, -0.28):
        print_.line([at(z, 0.5), at(z, -0.4)], 1.6, "#0a1226")
    pen = ImageDraw.Draw(print_.image)
    font = ImageFont.truetype(str(font_folder / FONT), 60 * FINER)
    font.set_variation_by_axes([32, 900])
    x, y = at(-0.2, 0.05)
    pen.text((x * FINER, y * FINER), "POLICE", WHITE, font=font, anchor="mm")
    print_.mottle(60, 0.94, 1.04, 0.03)
    return print_.kept()


def _glass():
    """The windscreen in two parts and the window of each door. What is left between them is their frame."""
    panes = []
    for side in (-1, 1):
        for front, back, top, bottom in ((1.0, 0.38, 0.16, 1.62), (0.27, -0.22, 0.75, 1.45), (-0.33, -0.66, 0.8, 1.4)):
            panes.append(as_parts(_scaled(_half(np.linspace(front, back, 12), np.linspace(top, bottom, 12), side, 0.008))))
    return joined("HelicopterGlass", "glass", panes, shaded=False)


def _oval(middle, radii, sides=18):
    up = np.linspace(np.pi / 2, -np.pi / 2, 11)
    grid = turned(np.stack([np.cos(up) + 1e-4, np.sin(up)], 1), sides)
    return as_parts(_scaled(grid * radii + np.array(middle)))


def _fittings():
    parts = [
        (_oval((0, 0.6, -0.3), (0.3, 0.17, 0.62)), NAVY),
        (_bar([(0, 0.66, -0.15), (0, 0.84, -0.15)], 0.05), STEEL),
        # The light that it throws on him, under its nose.
        (_oval((0, -0.5, 0.66), (0.1, 0.1, 0.1)), BLACK),
        (_oval((0, -0.52, 0.72), (0.075, 0.075, 0.07)), WHITE),
    ]
    for side in (-1, 1):
        parts.append((_oval((side * 0.17, 0.58, -0.82), (0.07, 0.07, 0.12)), BLACK))
        foot = [(side * 0.45, -0.66, 0.86), (side * 0.45, -0.76, 0.7), (side * 0.45, -0.78, 0.3), (side * 0.45, -0.78, -0.75)]
        parts.append((_bar(foot, 0.026), BLACK))
        for z in (0.36, -0.45):
            parts.append((_bar([(side * 0.18, -0.46, z), (side * 0.36, -0.58, z), (side * 0.45, -0.77, z)], 0.022), BLACK))
    return _coloured("HelicopterFittings", parts + _tail(), smooth=True)


def _bar(points, radius):
    return as_parts(_scaled(rope(points, radius, 14)))


def _slab(outline, thick, x=0.0):
    """A flat piece that stands along the tail, from its outline (z, y)."""
    outline = np.array(outline, float)
    count = len(outline)
    points = np.concatenate([np.column_stack([np.full(count, x + half), outline[:, 1], outline[:, 0]]) for half in (-thick / 2, thick / 2)])
    faces = [list(range(count))[::-1], list(range(count, 2 * count)), *([i, (i + 1) % count, (i + 1) % count + count, i + count] for i in range(count))]
    # Each face keeps its own corners, so that its edges stay sharp.
    corners = np.concatenate([np.array(face) for face in faces])
    starts = np.cumsum([0, *map(len, faces)])
    own = [list(range(start, end)) for start, end in zip(starts, starts[1:])]
    return _scaled(points[corners]), own, np.zeros((len(corners), 2))


def _tail():
    """The small rotor turns in a ring, under a fin, with a wing on each side."""
    turn = np.linspace(0, 2 * np.pi, 25)
    middle = np.array([0, 0.3, -2.58])
    ring = np.stack([np.zeros(25), 0.25 * np.cos(turn), 0.25 * np.sin(turn)], -1) + middle
    parts = [(_bar_of(ring, 0.055), NAVY), (_oval(middle, (0.06, 0.06, 0.06)), STEEL)]
    for blade in np.arange(8) * np.pi / 4:
        end = middle + np.array([0, np.cos(blade), np.sin(blade)]) * 0.23
        parts.append((_bar([middle, (middle + end) / 2, end], 0.014), STEEL))
    parts.append((_slab([(-2.45, 0.5), (-2.72, 0.5), (-2.95, 1.0), (-2.78, 1.0)], 0.05), RED))
    points, faces, places = boxes([(0, 0.32, -1.95)], (0.95, 0.03, 0.2))
    parts.append(((_scaled(points), faces, places), WHITE))
    for side in (-1, 1):
        parts.append((_slab([(-1.82, 0.22), (-2.1, 0.22), (-2.18, 0.52), (-2.02, 0.52)], 0.03, side * 0.48), RED))
    return parts


def _bar_of(path, radius):
    return as_parts(_scaled(rope(path, radius, 40, 9)))


def _beacons():
    return _coloured("Beacons", [(_oval((0, 0.79, -0.62), (0.07, 0.06, 0.07), 10), BLUE), (_oval((0, -0.5, -0.3), (0.06, 0.05, 0.06), 10), BLUE)], shaded=False, smooth=True)


def _rotor():
    """Four blades, a little bent down by their own weight, and their hub."""
    parts = [(as_parts(_scaled(turned([(0.001, 0.07), (0.1, 0.05), (0.12, -0.04), (0.001, -0.05)], 14))), STEEL)]
    far = np.linspace(0.08, 1.75, 10)
    for turn in np.arange(4) * np.pi / 2:
        half = np.interp(far, (0.08, 0.3, 1.75), (0.03, 0.065, 0.06))
        drop = -0.05 * (far / 1.75) ** 2
        flat = np.stack([np.stack([side * half, drop + side * 0.012, far], -1) for side in (-1, 1)], 1)
        cos, sin = np.cos(turn), np.sin(turn)
        blade = np.stack([flat[..., 0] * cos + flat[..., 2] * sin, flat[..., 1], flat[..., 2] * cos - flat[..., 0] * sin], -1)
        parts.append((as_parts(_scaled(blade)), BLACK))
    return _coloured("Rotor", parts, shaded=False)
