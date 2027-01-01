"""The flowers embroidered on the jeans, where the patches of the site leave room.

They are not painted on the denim: each one is a small fabric of its own, a little thicker in its middle, whose threads have
their relief. That is what tells them from a print.
"""

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

from denim import FRONT
from paint import curve, relief, rng
from shapes import grid_faces, joined

# How far down a leg the patches of the site are, and the lines of flowers between them.
PATCHES = (0.19, 0.355, 0.52, 0.685)
# One place in this many stays without flowers.
BARE = 6
LINES = (0.275, 0.44, 0.605, 0.785, 0.9)
COLUMNS = (-0.17, -0.085, 0.0, 0.085, 0.17)
GREENS = ("#3f5220", "#647a30", "#8fa452")
# Where the light comes from on a stitch, as silk shines more along one way.
LIGHT = np.array([-0.6, -0.8])
# A drawing is sewn in a square of this many pixels, twice as large before it is kept, and reaches this far from its middle.
SQUARE, FINER, REACH = 320, 3, 76
# A leg, around and down, in the units of the scene.
LEG = np.array([4.5, 5.6])
# What the threads add to the denim: on the edge of a flower, then in its middle.
THIN, THICK = 0.012, 0.03


class _Thread:
    """Sews in a square, from its middle. It keeps the colour of each stitch, and how high it lies."""

    def __init__(self):
        size = SQUARE * FINER
        self.image, self.height = Image.new("RGBA", (size, size)), Image.new("L", (size, size))
        self.pen, self.carver = ImageDraw.Draw(self.image), ImageDraw.Draw(self.height)
        self.size = size / 2 / REACH

    def _place(self, points):
        return np.asarray(points, float) * self.size + SQUARE * FINER / 2

    def stitch(self, start, end, width, colour, high=0.5):
        """A thread of silk, round: darker on its sides, and it shines more or less with the way it goes."""
        ends = self._place([start, end])
        way = ends[1] - ends[0]
        shine = abs(way @ LIGHT) / (np.linalg.norm(way) + 1e-6)
        light = np.array([int(colour[i : i + 2], 16) for i in (1, 3, 5)]) * (0.72 + 0.36 * shine + rng.normal(0, 0.06))
        line = [tuple(end) for end in ends]
        for part, shade, carved in ((1, 0.66, 0.72), (0.55, 1, 1)):
            wide = max(1, round(width * self.size * part))
            self.pen.line(line, tuple(np.clip(light * shade, 0, 255).astype(int)), wide)
            self.carver.line(line, int(np.clip(high + rng.normal(0, 0.05), 0.1, 1) * carved * 255), wide)

    def pad(self, outline, colour):
        """What is sewn first, and shows between the threads that come over it."""
        outline = [tuple(point) for point in self._place(outline)]
        self.pen.polygon(outline, colour)
        self.carver.polygon(outline, 90)

    def kept(self):
        """The flower with the shade that it throws on the denim around, and its relief."""
        sewn = self.image.getchannel("A")
        shade = ImageChops.offset(sewn, 5, 9).filter(ImageFilter.GaussianBlur(8)).point(lambda value: int(value * 0.7))
        painted = Image.new("RGB", sewn.size, "#08080a")
        painted.paste(self.image.convert("RGB"), mask=sewn)
        painted.putalpha(ImageChops.lighter(shade, sewn))
        height = np.asarray(self.height.filter(ImageFilter.GaussianBlur(1)).resize((SQUARE, SQUARE), Image.LANCZOS), float)
        height = height / 255 * 9
        return painted.resize((SQUARE, SQUARE), Image.LANCZOS), relief(np.gradient(height, axis=1), -np.gradient(height, axis=0))


def _petal(thread, centre, turn, long, wide, colours):
    """Satin stitch: threads side by side from its middle to its edge, darker near the heart, over a padding."""
    cos, sin = np.cos(turn), np.sin(turn)
    axes = np.array([(cos, sin), (-sin, cos)])
    strand = max(0.9, long * 0.045)

    def edge_at(far, side):
        return np.array([far * long, side * wide * np.sin(np.pi * min(far, 0.97) ** 0.85) ** 0.7])

    outline = [centre + edge_at(far, side) @ axes for side, way in ((-1, 1), (1, -1)) for far in np.linspace(0.05, 1, 14)[::way]]
    thread.pad(outline, colours[1])
    for start, end in zip(outline, outline[1:]):
        thread.stitch(start, end, strand * 1.7, colours[0], 0.25)
    for side in (-1, 1):
        for far in np.linspace(0.06, 1, max(14, int(long / strand * 1.5))):
            edge = edge_at(far, side) * rng.uniform(0.95, 1.03)
            root = np.array([max(0, far - 0.36) * long, side * wide * 0.03])
            parts = (0, rng.uniform(0.35, 0.6), 1)
            deep, light = colours[0 if far < 0.35 else 1], colours[1 if far < 0.55 else 2]
            for start, end, colour, high in ((parts[0], parts[1], deep, 0.6), (parts[1], parts[2], light, 0.85)):
                ends = [centre + (root + (edge - root) * part) @ axes for part in (start, end)]
                thread.stitch(*ends, strand, colour, high)


def _flower(thread, centre, size, petals, colours, heart, wide=None):
    centre = np.array(centre, float)
    wide = size * (wide or 1.9 / petals)
    for petal in range(petals):
        _petal(thread, centre, (petal + rng.uniform(-0.1, 0.1)) / petals * 2 * np.pi + centre[0], size * rng.uniform(0.92, 1.08), wide, colours)
    for _ in range(34):
        # Small knots, one against the other.
        knot = centre + rng.normal(0, size * 0.085, 2)
        thread.stitch(knot, knot + [size * 0.05, size * 0.03], size * 0.07, heart, 1)


def _leaf(thread, base, size, turn):
    _petal(thread, np.array(base, float), turn, size * 1.1, size * 0.27, GREENS)


def _stem(thread, *points):
    way = curve(points[0], list(points[1:]), count=16)
    for start, end in zip(way, way[1:]):
        # A rope of short stitches, each a little across.
        aside = np.array([-(end - start)[1], (end - start)[0]]) * 0.3
        thread.stitch(start - aside, end + aside, 2.4, GREENS[rng.integers(2)], 0.6)


WHITE, PINK, RED = ("#c98790", "#eed3cc", "#fbf3ea"), ("#a04a92", "#cf7fbe", "#efb6dd"), ("#6e0812", "#b81624", "#e5444c")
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
    _stem(thread, (0, 0), (8, 36), (-6, 74))
    _leaf(thread, (0, 46), 44, 0.6)
    _flower(thread, (0, -24), 42, 5, RED, YELLOW)


def _butterfly(thread):
    colours = ("#a8323f", "#e0808a", "#f6cfc9")
    for side in (0, 1):
        for turn, size in ((-0.75, 68), (0.5, 50)):
            _petal(thread, np.zeros(2), np.pi - turn if side else turn, size, size * 0.42, colours)
    thread.stitch((0, -32), (0, 34), 7, "#2a1418")


# What is sewn in each square: four large flowers, then a smaller daisy, a bud and a butterfly.
DRAWINGS = (_white, _rose, _red, _daisy, _rose, _white, _bud, _butterfly)
LARGE = 6
ACROSS = 4


def embroidery():
    """Every drawing beside the others, and the relief of its threads."""
    painted = Image.new("RGBA", (ACROSS * SQUARE, len(DRAWINGS) // ACROSS * SQUARE))
    carved = Image.new("RGB", painted.size, (128, 128, 255))
    for number, draw in enumerate(DRAWINGS):
        thread = _Thread()
        draw(thread)
        place = (number % ACROSS * SQUARE, number // ACROSS * SQUARE)
        for whole, part in zip((painted, carved), thread.kept()):
            whole.paste(part, place)
    return painted, carved


def flowers(legs):
    """Those of both legs, each one lying on the folds of the denim."""
    sewn = [_sew(leg, side, *flower) for side, leg in legs.items() for flower in _garden()]
    return joined("Flowers", "embroidery", sewn, sewn=True)


def _garden():
    """What is sewn on a leg: the drawing, how far from its front, how far down, how large."""
    for line, down in enumerate(LINES):
        for column, aside in enumerate(COLUMNS):
            # The inner side of a leg only starts under the hips.
            if line == 0 and column == 0:
                continue
            # Some denim shows between them, or they read as a printed fabric.
            if (column + line * 2) % BARE == 3:
                continue
            place = np.array([aside + rng.normal(0, 0.012), down + rng.normal(0, 0.012)])
            yield (column * 3 + line * 5) % LARGE, *place, rng.uniform(0.5, 0.66)
            small = LARGE + (column + line) % 2
            yield small, place[0] + 0.05, place[1] + rng.choice([-0.045, 0.045]), rng.uniform(0.13, 0.18)
    for row, down in enumerate(PATCHES):
        yield (row * 3 + 1) % LARGE, 0.17, down + 0.01, 0.46
        yield (row * 2 + 4) % LARGE, -0.17, down - 0.01, 0.46


def _sew(leg, side, drawing, aside, down, size, steps=7):
    """The square of a drawing, turned a little, laid on the fabric."""
    across, up = np.meshgrid(np.linspace(-0.5, 0.5, steps), np.linspace(-0.5, 0.5, steps))
    turn = rng.uniform(-0.5, 0.5)
    turned = np.stack([across * np.cos(turn) - up * np.sin(turn), across * np.sin(turn) + up * np.cos(turn)], -1) * size / LEG
    points, facing = leg.at(FRONT + aside + turned[..., 0], down + turned[..., 1])
    middle = np.clip(1 - np.hypot(across, up) * 2, 0, 1)
    points = points + facing * (THIN + (THICK - THIN) * np.sqrt(middle))[..., None]
    faces = [face[::side] for face in grid_faces(steps, steps)]
    places = (np.stack([across + 0.5, up + 0.5], -1) + [drawing % ACROSS, drawing // ACROSS]) / [ACROSS, len(DRAWINGS) // ACROSS]
    return points.reshape(-1, 3), faces, (places * [1, -1] + [0, 1]).reshape(-1, 2)
