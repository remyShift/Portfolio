"""Paints the fabrics, twice as large as they are kept so that their lines have no steps."""

import numpy as np
from PIL import Image, ImageDraw

FINER = 2
rng = np.random.default_rng(11)


def noise(x, y):
    """Soft bumps from -1 to 1, one unit apart."""
    x, y = np.broadcast_arrays(x, y)
    column, row = np.floor(x), np.floor(y)
    across, down = x - column, y - row
    across, down = across**2 * (3 - 2 * across), down**2 * (3 - 2 * down)

    def at(i, j):
        value = np.sin((column + i) * 127.1 + (row + j) * 311.7) * 43758.5453
        return value - np.floor(value)

    top = at(0, 0) + (at(1, 0) - at(0, 0)) * across
    bottom = at(0, 1) + (at(1, 1) - at(0, 1)) * across
    return (top + (bottom - top) * down) * 2 - 1


class Print:
    """A fabric being painted. Sizes and places are in pixels of the image that is kept."""

    def __init__(self, width, height, colour):
        self.width, self.height = width, height
        self.image = Image.new("RGB", (width * FINER, height * FINER), colour)
        self.pen = ImageDraw.Draw(self.image, "RGBA")
        self.mask = None

    def _place(self, points):
        return [(float(x) * FINER, float(y) * FINER) for x, y in points]

    def area(self, points, colour):
        self.pen.polygon(self._place(points), fill=colour)

    def box(self, left, top, width, height, colour):
        self.pen.rectangle([left * FINER, top * FINER, (left + width) * FINER, (top + height) * FINER], fill=colour)

    def line(self, points, width, colour, dash=None):
        for piece in _dashed(np.array(points, float), dash) if dash else [points]:
            self.pen.line(self._place(piece), fill=colour, width=max(1, round(width * FINER)), joint="curve")

    def oval(self, centre, radii, colour, turn=0.0):
        self.area(oval_points(centre, radii, turn), colour)

    def mottle(self, size, low, high, grain=0.0):
        """Darkens and lightens what is already painted, as a worn material."""
        self._multiply(self._bumps(size) * (high - low) / 2 + (high + low) / 2 + self._grain(grain))

    def fade(self, centre, radii, colour, strength):
        """A soft stain, strong in its middle."""
        y, x = np.mgrid[: self.image.height, : self.image.width] / FINER
        far = np.hypot((x - centre[0]) / radii[0], (y - centre[1]) / radii[1])
        cover = (np.clip(1 - far, 0, 1) * strength)[..., None]
        painted = np.asarray(self.image, float)
        self._replace(painted + (np.array(colour) - painted) * cover)

    def _bumps(self, size):
        y, x = np.mgrid[: self.image.height, : self.image.width] / (size * FINER)
        return noise(x, y) * 0.5 + noise(x * 2.3 + 9, y * 2.3) * 0.3 + noise(x * 5 + 3, y * 5) * 0.2

    def _grain(self, amount):
        # Why repeated: finer than a pixel of the kept image, it would only fade away.
        grain = (rng.random((self.height, self.width)) - 0.5) * amount
        return grain.repeat(FINER, 0).repeat(FINER, 1)

    def _multiply(self, by):
        self._replace(np.asarray(self.image, float) * by[..., None])

    def _replace(self, painted):
        self.image.paste(Image.fromarray(np.clip(painted, 0, 255).astype(np.uint8)))

    def cut_out(self, shapes, holes=()):
        """Keeps only these shapes, each a list of points. The rest of the fabric is see-through."""
        self.mask = Image.new("L", self.image.size, 0)
        pen = ImageDraw.Draw(self.mask)
        for outlines, value in ((shapes, 255), (holes, 0)):
            for outline in outlines:
                pen.polygon(self._place(outline), fill=value)

    def kept(self):
        image = self.image.copy()
        if self.mask:
            image.putalpha(self.mask)
        return image.resize((self.width, self.height), Image.LANCZOS)


def oval_points(centre, radii, turn=0.0, start=0.0, end=2 * np.pi, count=48):
    angle = np.linspace(start, end, count)
    x, y = radii[0] * np.cos(angle), radii[1] * np.sin(angle)
    return np.stack([centre[0] + x * np.cos(turn) - y * np.sin(turn), centre[1] + x * np.sin(turn) + y * np.cos(turn)], 1)


def curve(start, *bends, count=24):
    """The points of a line made of Bézier curves. Each bend is one or two handles, then where it arrives."""
    points = [np.array([start], float)]
    for bend in bends:
        handles = np.array([points[-1][-1], *bend], float)
        t = np.linspace(0, 1, count)[1:, None]
        while len(handles.shape) == 2:
            handles = np.repeat(handles[:, None], len(t), 1)
        while len(handles) > 1:
            handles = handles[:-1] + (handles[1:] - handles[:-1]) * t
        points.append(handles[0])
    return np.concatenate(points)


def _dashed(points, dash):
    """The drawn pieces of a line, from the length of a dash and that of the gap after it."""
    length = np.append(0, np.cumsum(np.linalg.norm(np.diff(points, axis=0), axis=1)))
    drawn, gap = dash
    for start in np.arange(0, length[-1], drawn + gap):
        steps = np.linspace(start, min(start + drawn, length[-1]), 4)
        yield np.stack([np.interp(steps, length, points[:, i]) for i in (0, 1)], 1)


def relief(slope_x, slope_y):
    """The image of a relief, from how much it goes up to the right and to the top at each pixel."""
    normal = np.stack([-slope_x, -slope_y, np.ones_like(slope_x)], -1)
    normal /= np.linalg.norm(normal, axis=-1, keepdims=True)
    return Image.fromarray(np.round((normal * 0.5 + 0.5) * 255).astype(np.uint8))
