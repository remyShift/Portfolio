"""The denim of the jeans and the flowers sewn on it, where the patches of the site leave room."""

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

from paint import FINER, Print, curve, noise, rng

# On half of the fabric, the front of a leg, how far the patches of the site go down, and the lines of flowers between them.
FRONT = 0.145
PATCHES = (0.19, 0.355, 0.52, 0.685)
LINES = (0.275, 0.44, 0.605, 0.785, 0.9)
COLUMNS = (-0.22, -0.09, 0.03, 0.15, 0.27, 0.4, 0.54, 0.66)
# Of the leg, from the middle of its front: the seam on its outer side and the one on its inner side.
OUTER_SEAM, INNER_SEAM = 0.375, 0.875
DENIM, THREAD = "#49494d", "#a8a7a8"
GREENS = ("#55642a", "#6c7c35", "#8a9a4c")
# Where the light comes from on a stitch, as it shines more along one way.
LIGHT = np.array([-0.6, -0.8])


def denim():
    width, height = 3072, 2048
    print_ = Print(width, height, DENIM)
    _wear(print_)
    for leg in (0, 0.5):
        _seam(print_, (leg + OUTER_SEAM / 2) * width, 0)
        _seam(print_, (leg + INNER_SEAM / 2) * width, 0.25)
        _front_pocket(print_, leg * width)
    _hem(print_)
    for leg in (0, 0.5):
        for kind, aside, down, size in _garden():
            _sew(print_, kind, leg, (FRONT + aside) % 1, down, size)
    return print_.kept()


def _wear(print_):
    """What years of washing do to black denim: uneven threads from top to bottom, pale thighs and knees, creases."""
    width, height = print_.width, print_.height
    for leg in (0, 0.5):
        for aside, down, wide, high, strength in ((0, 0.3, 0.1, 0.2, 0.42), (0.01, 0.56, 0.1, 0.13, 0.4), (0, 0.82, 0.08, 0.14, 0.22)):
            place = ((leg + (FRONT + aside) / 2) * width, down * height)
            print_.fade(place, (wide * width, high * height), (146, 147, 151), strength)
    y, x = np.mgrid[: print_.image.height, : print_.image.width] / FINER
    threads = noise(x / 3.1, y / 90) * 0.5 + noise(x / 9 + 40, y / 210) * 0.5
    clouds = noise(x / 70, y / 90) * 0.5 + noise(x / 26 + 7, y / 30) * 0.3 + noise(x / 9, y / 11) * 0.2
    creases = np.clip(noise(x / 130 + y / 60, y / 34 - x / 500) - 0.35, 0, 1)
    print_.multiply(1 + threads * 0.075 + clouds * 0.16 + creases * 0.35)


def _seam(print_, x, start):
    """Two layers that were sewn together: a dark line, a row of stitches, and the cloth that wears on its bumps."""
    top, bottom = start * print_.height, print_.height
    for y in np.arange(top, bottom, 9):
        wear = 60 + 50 * noise(y / 13.0, x)
        print_.line([(x + 4, y), (x + 20, y + 5)], 5, (172, 175, 182, int(max(0, wear))))
    print_.line([(x, top), (x, bottom)], 5, "#17181c")
    print_.line([(x + 26, top), (x + 26, bottom)], 3, (20, 21, 25, 130))
    for aside in (8, 18):
        print_.line([(x + aside, top), (x + aside, bottom)], 3, THREAD, dash=(10, 5))


def _front_pocket(print_, left):
    """Its curved opening, from the belt to the outer seam."""
    width, height = print_.width, print_.height
    opening = curve((left + 0.255 * width / 2, 0), [(left + 0.262 * width / 2, 0.085 * height), (left + OUTER_SEAM * width / 2, 0.1 * height)])
    print_.line(opening, 6, "#17181c")
    for inwards in (12, 24):
        print_.line(opening + [-inwards * 0.8, inwards * 0.6], 3, THREAD, dash=(10, 5))


def _hem(print_):
    """Turned up twice and sewn: it twists, and its ridges go pale."""
    width, height = print_.width, print_.height
    for x in np.arange(0, width, 13):
        high = 0.968 + 0.004 * noise(x / 40.0, 3)
        print_.line([(x, height * 0.995), (x + 13, high * height)], 6, (176, 178, 184, 110))
    print_.line([(0, 0.962 * height), (width, 0.962 * height)], 4, "#17181c")
    print_.line([(0, 0.967 * height), (width, 0.967 * height)], 3, THREAD, dash=(10, 5))


def _garden():
    """What is sewn on a leg: the kind of flower, how far from its front, how far down, how large."""
    sewn = []
    for line, down in enumerate(LINES):
        for column, aside in enumerate(COLUMNS):
            kind = KINDS[(column * 3 + line * 5) % len(KINDS)]
            place = (aside + rng.normal(0, 0.014), down + rng.normal(0, 0.012))
            sewn.append((kind, *place, rng.uniform(0.85, 1.15) * 1.25))
            small = _butterfly if (column + line) % 3 else _bud
            sewn.append((small, place[0] + 0.062, place[1] + rng.choice([-0.045, 0.045]), 1.1))
    for row, down in enumerate(PATCHES):
        sewn.append((KINDS[(row * 3 + 1) % len(KINDS)], 0.235, down + 0.01, 1.05))
        sewn.append((KINDS[(row * 2 + 4) % len(KINDS)], -0.27, down - 0.01, 0.9))
    return sewn


class _Thread:
    """Sews around a place, turned a little. Its sizes are those of a flower 25 wide."""

    REACH = 130

    def __init__(self, size, turn):
        self.image = Image.new("RGBA", (self.REACH * 2 * FINER,) * 2)
        self.pen = ImageDraw.Draw(self.image)
        cos, sin = np.cos(turn), np.sin(turn)
        self.axes = np.array([(cos, sin), (-sin, cos)]) * size * FINER
        self.size = size * FINER

    def _place(self, points):
        return np.asarray(points, float) @ self.axes + self.REACH * FINER

    def stitch(self, start, end, width, colour):
        """A thread of silk: it shines more or less with the way it goes."""
        ends = self._place([start, end])
        way = ends[1] - ends[0]
        shine = abs(way @ LIGHT) / (np.linalg.norm(way) + 1e-6)
        light = np.array([int(colour[i : i + 2], 16) for i in (1, 3, 5)]) * (0.72 + 0.4 * shine + rng.normal(0, 0.05))
        self.pen.line([tuple(end) for end in ends], tuple(np.clip(light, 0, 255).astype(int)), max(1, round(width * self.size)))


def _sew(print_, kind, leg, across, down, size):
    """Sews a flower over the fabric, with the shade that its thickness throws."""
    thread = _Thread(size, rng.uniform(-0.5, 0.5))
    kind(thread)
    half, high = print_.image.width // 2, print_.image.height
    left = int((across / 2 + leg) * print_.image.width) - thread.image.width // 2
    top = int(down * high) - thread.image.height // 2
    # Why: a flower at the edge of the fabric of a leg would end on the other one.
    start = half if leg else 0
    box = (max(0, start - left), max(0, -top), min(thread.image.width, start + half - left), min(thread.image.height, high - top))
    if box[2] <= box[0] or box[3] <= box[1]:
        return
    sewn = thread.image.getchannel("A")
    shade = ImageChops.offset(sewn, 5, 7).filter(ImageFilter.GaussianBlur(5)).point(lambda value: int(value * 0.75))
    place = (left + box[0], top + box[1])
    print_.image.paste(Image.new("RGB", thread.image.size, "#0c0c0f").crop(box), place, shade.crop(box))
    print_.image.paste(thread.image.convert("RGB").crop(box), place, sewn.crop(box))


def _petal(thread, centre, turn, long, wide, colours):
    """Satin stitch: threads side by side from its middle to its edge, darker near the heart."""
    cos, sin = np.cos(turn), np.sin(turn)
    axes = np.array([(cos, sin), (-sin, cos)])
    for side in (-1, 1):
        for far in np.linspace(0.1, 1, 15):
            edge = np.array([far * long, side * wide * np.sin(np.pi * min(far, 0.97) ** 0.85) ** 0.7])
            root = np.array([max(0, far - 0.34) * long, side * wide * 0.04])
            middle = (root + edge) / 2
            deep, light = colours[0 if far < 0.35 else 1], colours[1 if far < 0.6 else 2]
            thread.stitch(centre + root @ axes, centre + middle @ axes, long * 0.1, deep)
            thread.stitch(centre + middle @ axes, centre + edge @ axes, long * 0.1, light)


def _flower(thread, centre, size, petals, colours, heart, wide=None):
    centre = np.array(centre, float)
    wide = size * (wide or 1.9 / petals)
    for petal in range(petals):
        _petal(thread, centre, (petal + rng.uniform(-0.1, 0.1)) / petals * 2 * np.pi + centre[0], size * rng.uniform(0.92, 1.08), wide, colours)
    for _ in range(26):
        # Small knots, one against the other.
        knot = centre + rng.normal(0, size * 0.085, 2)
        thread.stitch(knot, knot + [size * 0.05, size * 0.03], size * 0.08, heart)


def _leaf(thread, base, size, turn):
    _petal(thread, np.array(base, float), turn, size * 1.1, size * 0.27, GREENS)


def _stem(thread, *points):
    way = curve(points[0], list(points[1:]), count=16)
    for start, end in zip(way, way[1:]):
        thread.stitch(start, end, 2.6, GREENS[0])


WHITE, PINK, RED = ("#d8909a", "#f3ddd6", "#fffaf2"), ("#a04a92", "#cf7fbe", "#efb6dd"), ("#6e0812", "#b81624", "#e5444c")
YELLOW = "#e2ae2a"


def _white(thread):
    _stem(thread, (-6, 2), (4, 34), (-8, 62))
    for base, size, turn in (((-6, 40), 26, 0.5), ((-4, 30), 24, 2.6), ((20, -18), 24, -0.6)):
        _leaf(thread, base, size, turn)
    for centre, size in (((-14, -12), 26), ((18, -26), 20), ((20, 12), 22)):
        _flower(thread, centre, size, 5, WHITE, "#b81f38")


def _rose(thread):
    _stem(thread, (0, 0), (10, 36), (2, 66))
    for base, size, turn in (((-16, 0), 30, 2.7), ((16, -16), 30, -0.7), ((6, 42), 28, 0.5), ((5, 50), 26, 2.5)):
        _leaf(thread, base, size, turn)
    for centre, size in (((-4, -28), 21), ((14, 0), 23), ((-14, 16), 20)):
        _flower(thread, centre, size, 6, PINK, "#7d3071")
        _flower(thread, centre, size * 0.55, 5, PINK[1:] + PINK[2:], "#7d3071")


def _red(thread):
    _stem(thread, (0, -30), (6, 10), (-4, 62))
    for leaf in range(6):
        right = 1 if leaf % 2 else -1
        _leaf(thread, (right * 2, leaf * 13 - 18), 27, np.pi / 2 - right * 1.25)
    for centre, size in (((0, -36), 23), ((-16, 2), 14), ((17, 16), 14)):
        _flower(thread, centre, size, 6, RED, "#3c0409")


def _daisy(thread):
    _stem(thread, (-6, 0), (6, 34), (0, 60))
    _leaf(thread, (4, 36), 28, 0.3)
    _leaf(thread, (2, 46), 26, 2.7)
    _flower(thread, (-10, -10), 30, 11, ("#c9ccd2", "#eef0f2", "#ffffff"), YELLOW, wide=0.13)
    _flower(thread, (22, 18), 21, 10, ("#c9ccd2", "#eef0f2", "#ffffff"), YELLOW, wide=0.14)


def _bud(thread):
    _stem(thread, (0, 0), (2, 10), (-2, 22))
    _leaf(thread, (0, 14), 13, 0.6)
    _flower(thread, (0, -4), 10, 5, RED, YELLOW)


def _butterfly(thread):
    colours = ("#a8323f", "#e0808a", "#f6cfc9")
    for side in (0, 1):
        for turn, size in ((-0.75, 17), (0.5, 12)):
            _petal(thread, np.zeros(2), np.pi - turn if side else turn, size, size * 0.42, colours)
    thread.stitch((0, -8), (0, 8), 3, "#2a1418")


KINDS = (_white, _rose, _red, _daisy, _rose, _white, _red, _daisy)
