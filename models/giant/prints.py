"""What is painted on each fabric. The colours of the clothes are here."""

import numpy as np
from PIL import ImageDraw, ImageFont

from body import COLLAR, HALF_ROUND, HEM, mix, through
from paint import FINER, Print, curve, noise, oval_points, relief, rng

RED, DEEP_RED, WINE = "#c8162a", "#a3122b", "#6d0f20"
LEATHER, BLACK = "#3b3e40", "#0d0d0f"
FONT = "Inter.woff2"


def leather():
    """A side of the jacket, from the zip to the back: worn leather, a panel of mesh, a band of ribs."""
    width, height = 1024, 1536
    print_ = Print(width, height, LEATHER)
    print_.mottle(90, 0.5, 1.35, 0.1)

    def at(points):
        return [(s / HALF_ROUND * width, (COLLAR - y) / (COLLAR - HEM) * height) for s, y in points]

    marks = np.arange(-1.84, 1.5, 0.03)
    inner = through([(-1.75, 1.5), (-1.4, 1.02), (-0.95, 0.86), (-0.5, 1.02), (0.1, 1.42), (0.6, 1.36), (1.1, 0.98), (1.5, 0.6)], marks)
    outer = through([(-1.75, 1.75), (-1.2, 1.5), (-0.4, 1.62), (0.4, 1.68), (0.9, 1.5), (1.3, 1.0), (1.5, 0.62)], marks)
    inner, outer = at(zip(inner, marks)), at(zip(outer, marks))
    print_.area(inner + outer[::-1], "#1d1d1f")
    for (left, y), (right, _) in list(zip(inner, outer))[::1]:
        for x in np.arange(left + 5, right - 5, 13):
            print_.oval((x + (round(y / 10) % 2) * 6, y), (4.4, 3), "#050506")
    for edge in (inner, outer):
        print_.line(edge, 5, "#141413")
        print_.line([(x - 9, y) for x, y in edge], 1.6, "#6b6a61", dash=(7, 4))
    ribs = at([(0.46, -1.84)])[0]
    print_.box(ribs[0], ribs[1], width, height, BLACK)
    for x in np.arange(ribs[0], width, 14):
        print_.box(x, ribs[1], 6, height, "#1f1f23")
    print_.box(0, ribs[1] - 2, width, 4, "#121211")
    print_.box(0, at([(0, 1.74)])[0][1] - 3, width, 6, "#121211")
    print_.line(at([(1.78, -0.55), (1.72, -1.5)]), 7, "#161615")
    return print_.kept()


def sleeve():
    """The leather again, with the three stripes down the outside of the arm."""
    width, height = 768, 1152
    print_ = Print(width, height, LEATHER)
    print_.mottle(80, 0.5, 1.32, 0.1)
    cuff = height * 0.9
    for place in (0.56, 0.63, 0.70):
        x = place * width
        print_.box(x - 16, 0, 32, cuff, RED)
        for edge in (-17, 15):
            print_.box(x + edge, 0, 2.5, cuff, "#7d0a17")
        for edge in (-11, 10):
            print_.line([(x + edge, 0), (x + edge, cuff)], 1.4, "#ee5a66", dash=(6, 5))
    print_.box(0, cuff, width, height, BLACK)
    for x in np.arange(0, width, 12):
        print_.box(x, cuff, 5, height, "#222227")
    return print_.kept()


def hood():
    """Three panels, and the hem around its opening, at the top."""
    width, height = 1024, 384
    print_ = Print(width, height, LEATHER)
    print_.mottle(60, 0.5, 1.35, 0.1)
    for x in (0.3, 0.7):
        print_.line([(x * width, 0), (x * width, height)], 4, "#141413")
        for aside in (-7, 7):
            print_.line([(x * width + aside, 0), (x * width + aside, height)], 1.6, "#6b6a61", dash=(7, 4))
    hem = height * 0.2
    print_.line([(0, hem), (width, hem)], 3, "#1a1a19")
    print_.line([(0, hem - 6), (width, hem - 6)], 1.6, "#77766c", dash=(7, 4))
    return print_.kept()


def facing():
    """The band of leather inside, along the zip, with the stitches that hold the lining."""
    print_ = Print(128, 1024, LEATHER)
    print_.mottle(60, 0.5, 1.2, 0.1)
    print_.line([(116, 0), (116, 1024)], 1.8, "#77766c", dash=(8, 5))
    return print_.kept()


def lining():
    """Matte black cotton, covered with pale blades and crescents like those of its signs."""
    size = 512
    print_ = Print(size, size, "#1c1c20")
    for row in range(4):
        for column in range(4):
            centre = np.array([(column + (row % 2) * 0.5) * 128, row * 128.0])
            turn = (row * 7 + column * 3) % 8 * np.pi / 4 + 0.35
            shape = _spark((0, 0), 30, 58, 58) if (row + column) % 2 else _crescent(40)
            for across in (-size, 0, size):
                for down in (-size, 0, size):
                    print_.area(_turned(shape, turn) + centre + [across, down], "#8f8f95")
                    print_.line(_turned(oval_points((0, 0), (52, 20), 0.8), turn) + centre + [across + 62, down + 20], 2.4, "#5d5d64")
    print_.mottle(9, 0.82, 1.1, 0.12)
    return print_.kept()


def _crescent(radius):
    outside = oval_points((0, 0), (radius, radius), start=0.7, end=2 * np.pi - 0.7)
    inside = oval_points((radius * 0.36, 0), (radius * 0.75, radius * 0.75), start=2 * np.pi - 1.02, end=1.02)
    return np.concatenate([outside, inside])


def signs():
    """The trefoil, the dagger, and the moon with its star."""
    print_ = Print(960, 480, "#d8d7cc")
    for y in range(0, 480, 4):
        shine = 0.5 + 0.5 * abs(y / 240 - 1)
        print_.box(0, y, 960, 4, tuple(int(c * (0.72 + 0.28 * shine)) for c in (251, 250, 242)))
    leaf = curve((0, 0), [(-78, -52), (-62, -130), (0, -186)], [(62, -130), (78, -52), (0, 0)])
    leaves = [_turned(leaf, turn) + [180, 300] for turn in (0, -0.98, 0.98)]
    foot = curve((70, 252), [(180, 236), (290, 252)], [(268, 330), (214, 340)], [(180, 322)], [(146, 340)], [(92, 330), (70, 252)])
    stripes = [[(0, y), (360, y), (360, y + 12), (0, y + 12)] for y in (250, 278, 306)]
    between = [_thick(curve((180 + side * 4, 262), [(180 + side * 30, 200), (180 + side * 62, 150)]), 9) for side in (-1, 1)]
    dagger, star = _spark((490, 190), 78, 112, 270), _spark((672, 214), 84, 66, 66)
    moon, night = oval_points((800, 214), (122, 122)), oval_points((782, 208), (106, 106))
    print_.cut_out([*leaves, foot, moon], [*stripes, *between, night])
    pen = ImageDraw.Draw(print_.mask)
    for shape in (dagger, star):
        pen.polygon([(x * FINER, y * FINER) for x, y in shape], fill=255)
    return print_.kept()


def _turned(points, turn):
    cos, sin = np.cos(turn), np.sin(turn)
    return points @ np.array([(cos, sin), (-sin, cos)])


def _spark(centre, wide, up, down):
    x, y = centre
    return curve(
        (x, y - up),
        [(x + 7, y - 7), (x + wide, y)],
        [(x + 7, y + 7), (x, y + down)],
        [(x - 7, y + 7), (x - wide, y)],
        [(x - 7, y - 7), (x, y - up)],
    )


def _thick(points, width):
    way = np.gradient(points, axis=0)
    aside = np.stack([-way[:, 1], way[:, 0]], 1) / np.linalg.norm(way, axis=1, keepdims=True) * width / 2
    return np.concatenate([points + aside, (points - aside)[::-1]])


def jersey():
    """Grey, with threads of every grey, and the pocket in the front."""
    width, height = 1024, 632
    print_ = Print(width, height, "#a9acb0")
    print_.mottle(4, 0.86, 1.12, 0.22)

    def at(s, y):
        return (s + 3) / 6 * width, (1.5 - y) / (1.5 - HEM) * height

    for side in (-1, 1):
        edge = curve(at(side * 0.75, -0.62), [at(side * 0.85, -1.1), at(side * 1.15, -1.4)], [at(side * 1.15, -1.9)])
        print_.line(edge, 2.4, "#7a7e86")
        print_.line(edge + [side * 5, 0], 1.2, "#8b8f97", dash=(4, 3))
    print_.line([at(-0.75, -0.62), at(0.75, -0.62)], 2.4, "#7a7e86")
    return print_.kept()


def _gingham(print_, check):
    """Red and white checks, over the whole fabric."""
    red = (163, 18, 43, 140)
    for x in range(0, print_.width, check * 2):
        print_.box(x, 0, check - 1, print_.height, red)
    for y in range(0, print_.height, check * 2):
        print_.box(0, y, print_.width, check - 1, red)


def badge(font_folder):
    """A smile upside down, and « Give yourself a chance » around it. All sewn in gingham."""
    size, middle, radius = 1024, 512, 292
    print_ = Print(size, size, "#f6ece4")
    _gingham(print_, 15)
    font = ImageFont.truetype(str(font_folder / FONT), 100 * FINER)
    font.set_variation_by_axes([32, 900])
    letters = _letters_around(font, middle)
    turn = np.linspace(0, 2 * np.pi, 90)
    edge = radius + 14 + (rng.random(90) - 0.5) * 7
    face = np.stack([middle + edge * np.cos(turn), middle + edge * np.sin(turn)], 1)
    print_.cut_out([face])
    print_.mask.paste(255, mask=letters["around"])
    print_.image.paste(WINE, mask=letters["around"])
    checks = Print(size, size, "#e9c3c6")
    _gingham(checks, 15)
    print_.image.paste(checks.image, mask=letters["inside"])
    _paint_face(print_, middle, radius)
    return print_.kept()


def _paint_face(print_, middle, radius):
    def at(points):
        return _turned(np.asarray(points, float), -0.14) + middle

    print_.line(oval_points((middle, middle), (radius - 10, radius - 10)), 14, WINE)
    print_.line(at(curve((-262, -70), [(0, -20), (266, -84)])), 13, WINE)
    print_.line(at(curve((-250, 34), [(0, 62), (262, 20)])), 13, WINE)
    for top, bottom in (((-120, -50), (-108, 48)), ((10, -44), (14, 50)), ((136, -56), (142, 40))):
        print_.line(at([top, bottom]), 13, WINE)
    for eye in ((30, 118), (168, 98)):
        print_.area(at(oval_points(eye, (42, 88))), WINE)
    print_.line(at(oval_points((-128, 196), (66, 66), start=np.pi * 1.02, end=np.pi * 1.86)), 38, WINE)


def _letters_around(font, middle):
    from PIL import Image

    size = middle * 2 * FINER
    masks = {"around": Image.new("L", (size, size)), "inside": Image.new("L", (size, size))}
    for text, start, end, far in (("GIVE YOURSELF", -1.32, 1.32, -398), ("A CHANCE", 0.78, -0.78, 400)):
        for letter, turn in zip(text, np.linspace(start, end, len(text))):
            for name, stroke in (("around", 8 * FINER), ("inside", 0)):
                stamp = Image.new("L", (200 * FINER, 200 * FINER))
                ImageDraw.Draw(stamp).text((100 * FINER,) * 2, letter, 255, font, anchor="mm", stroke_width=stroke)
                stamp = stamp.rotate(-np.degrees(turn), Image.BICUBIC)
                x, y = middle - far * np.sin(turn), middle + far * np.cos(turn)
                masks[name].paste(255, (int((x - 100) * FINER), int((y - 100) * FINER)), stamp)
    return masks


def plaid():
    print_ = Print(1024, 512, "#c9283c")
    for step, wide, colour, start in ((64, 26, (243, 220, 200, 128), 0), (64, 5, (255, 244, 228, 190), 40), (64, 4, (122, 15, 34, 180), 54)):
        for x in range(start, 1024, step):
            print_.box(x, 0, wide, 512, colour)
        for y in range(start, 512, step):
            print_.box(0, y, 1024, wide, colour)
    print_.mottle(50, 0.9, 1.08, 0.08)
    return print_.kept()


def grain():
    """The relief of leather, that repeats: small cells with creases between them."""
    size, cells = 256, 420
    points = rng.random((cells, 2)) * size
    y, x = np.mgrid[:size, :size]
    nearest = np.full((2, size, size), 1e9)
    for point in points:
        away = np.stack([np.abs(x - point[0]), np.abs(y - point[1])])
        far = np.hypot(*np.minimum(away, size - away))
        nearest = np.sort(np.concatenate([nearest, far[None]]), 0)[:2]
    height = np.clip((nearest[1] - nearest[0]) / 3.2, 0, 1) * 1.6
    return _relief_of(height)


def knit():
    size = 128
    y, x = np.mgrid[:size, :size]
    height = np.abs(np.sin(x * np.pi / 8)) * (0.6 + 0.4 * np.sin((y + np.where(x // 8 % 2, 4, 0)) * np.pi / 4))
    return _relief_of(height * 1.6)


def weave():
    """Threads that go over and under each other."""
    size = 128
    y, x = np.mgrid[:size, :size]
    over = (x // 8 + y // 8) % 2
    across, up = np.abs(np.sin(x * np.pi / 8)), np.abs(np.sin(y * np.pi / 8))
    return _relief_of(np.where(over, across * (0.55 + 0.45 * up), up * (0.55 + 0.45 * across)) * 1.5)


def twill():
    """The slanted lines of denim."""
    size = 128
    y, x = np.mgrid[:size, :size]
    line = ((x + y) % 8) / 8
    height = np.minimum(line, 1 - line) * 3.2 + noise(x * 0.9, y * 0.9) * 0.25
    return _relief_of(height)


def _relief_of(height):
    right = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) / 2
    up = (np.roll(height, 1, 0) - np.roll(height, -1, 0)) / 2
    return relief(right, up)


def upper():
    """The top of the shoes, from the toe at the bottom to the ankle: black suede, a swoosh, a red heel."""
    size, length = 1024, 2.05
    print_ = Print(size, size, "#191a20")
    print_.mottle(60, 0.8, 1.3, 0.22)

    def both(shape):
        return [[((1 - u if side else u) * size, size - d / length * size) for u, d in shape] for side in (0, 1)]

    for shape, colour in (
        ([(0.12, 0.42), (0.2, 0.36), (0.27, 0.62), (0.22, 0.86), (0.14, 0.7)], "#262a33"),
        ([(0.05, 1.02), (0.24, 0.86), (0.32, 1.12), (0.3, 1.62), (0.06, 1.62)], "#262a33"),
        ([(0.36, 0.2), (0.5, 0.14), (0.5, 0.5), (0.4, 0.5)], "#262a33"),
        ([(0, 1.68), (0.2, 1.72), (0.3, 1.86), (0.3, 2.05), (0, 2.05)], "#d8322b"),
    ):
        for area in both(shape):
            print_.area(area, colour)
            print_.line([*area, area[0]], 2.4, "#0c0d11")
            print_.line([*area, area[0]], 1.4, "#5b606c", dash=(6, 5))
    swoosh = curve(
        (0.235, 0.98),
        [(0.17, 0.84), (0.07, 0.86), (0.075, 1.02)],
        [(0.09, 1.2), (0.21, 1.5), (0.27, 1.78)],
        [(0.23, 1.42), (0.15, 1.02), (0.235, 0.98)],
    )
    for area in both(swoosh):
        print_.area(area, "#ee6a2f")
        print_.line(area, 3, "#8d2f12")
    print_.area([(size * u, size - d / length * size) for u, d in ((0.4, 0.55), (0.6, 0.55), (0.6, 1.7), (0.4, 1.7))], "#1b1c22")
    return print_.kept()


def sole():
    """From the toe, around the shoe and back: pink foam, a window of air on each side of the heel, orange rubber."""
    width, height = 1536, 192
    print_ = Print(width, height, "#dc8794")
    for x in range(width):
        toe = abs(x / width - 0.5) * 2
        warm = np.clip((toe - 0.7) / 0.3, 0, 1)
        print_.box(x, 0, 1, height, tuple(int(c) for c in mix(np.array((220, 135, 148)), np.array((224, 100, 74)), warm)))
    print_.box(0, height * 0.78, width, height, "#e2492f")
    for i in range(34):
        print_.box((i + 0.15) / 34 * width, height * 0.68, width / 34 * 0.7, height * 0.12, "#e2492f")
    print_.box(width * 0.37, height * 0.3, width * 0.26, height * 0.42, "#22242b")
    for window in (0.385, 0.53):
        print_.box(window * width, height * 0.38, width * 0.085, height * 0.26, "#d6505c")
        print_.box((window + 0.01) * width, height * 0.42, width * 0.065, height * 0.05, "#f0b4b4")
    return print_.kept()
