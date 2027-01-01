"""The denim of the jeans and the flowers sewn on it, where the patches of the site leave room."""

import numpy as np

from paint import Print, noise, rng

# On half of the fabric, the front of a leg, how far the patches of the site go down, and the lines of flowers between them.
FRONT = 0.145
PATCHES = (0.19, 0.355, 0.52, 0.685)
LINES = (0.263, 0.287, 0.428, 0.452, 0.592, 0.617, 0.765, 0.835, 0.905, 0.96)
COLUMNS = (-0.24, -0.17, -0.1, -0.03, 0.04, 0.11, 0.18, 0.26, 0.35, 0.45, 0.55, 0.65)
GREEN, LIGHT_GREEN = "#5d6b2a", "#7d8a3b"


def denim():
    width, height = 3072, 2048
    print_ = Print(width, height, "#303238")
    for leg in (0, 0.5):
        for aside, down, wide, high, strength in ((0, 0.27, 0.075, 0.15, 0.45), (0.01, 0.55, 0.08, 0.09, 0.38), (0, 0.8, 0.06, 0.1, 0.2)):
            place = ((leg + (FRONT + aside) / 2) * width, down * height)
            print_.fade(place, (wide * width, high * height), (150, 151, 158), strength)
    print_.mottle(24, 0.72, 1.2, 0.16)
    for leg in (0, 0.5):
        _seam(print_, (leg + 0.189) * width, 0)
        _seam(print_, (leg + 0.4375) * width, 0.25)
    for down in (0.975, 0.98):
        print_.line([(0, down * height), (width, down * height)], 3, "#8b8c95", dash=(11, 6))
    for leg in (0, 0.5):
        for kind, aside, down in _garden():
            _sew(print_, kind, leg, (FRONT + aside) % 1, down)
    return print_.kept()


def _seam(print_, x, start):
    top, bottom = start * print_.height, print_.height
    print_.line([(x, top), (x, bottom)], 6, "#15161a")
    print_.line([(x + 9, top), (x + 9, bottom)], 10, (165, 166, 174, 70), dash=(12, 19))
    print_.line([(x + 9, top), (x + 9, bottom)], 3, "#8b8c95", dash=(9, 5))


def _garden():
    """What is sewn on a leg: the kind of flower, how far from its front, how far down."""
    sewn = []
    for line, down in enumerate(LINES):
        for column, aside in enumerate(COLUMNS):
            if (column + line) % 2:
                kind = BOUQUETS[(column * 3 + line * 5) % len(BOUQUETS)]
            else:
                kind = _moth if (column * 2 + line) % 3 else _butterfly
            sewn.append((kind, aside + rng.normal(0, 0.005), down + rng.normal(0, 0.004)))
    for row, down in enumerate(PATCHES):
        sewn += [
            (BOUQUETS[(row * 2 + 1) % len(BOUQUETS)], 0.2, down - 0.022),
            (BOUQUETS[(row * 3 + 4) % len(BOUQUETS)], 0.21, down + 0.03),
            (_moth, 0.17, down + 0.004),
            (BOUQUETS[(row * 3 + 2) % len(BOUQUETS)], -0.235, down),
        ]
    return sewn


class _Thread:
    """Sews around a place, as small as the real flowers, turned a little. Its sizes are those of a flower 25 wide."""

    def __init__(self, print_, x, y, turn):
        self.print_, self.middle = print_, np.array([x, y])
        # The fabric of a leg is wider than it is high on the image.
        size = 0.8 * print_.height / 2048
        cos, sin = np.cos(turn), np.sin(turn)
        self.axes = np.array([(cos * 0.93, sin * 1.02), (-sin * 0.93, cos * 1.02)]) * size
        self.size = size

    def line(self, points, width, colour):
        self.print_.line(np.asarray(points, float) @ self.axes + self.middle, width * self.size, colour)

    def area(self, points, colour):
        self.print_.area(np.asarray(points, float) @ self.axes + self.middle, colour)


def _sew(print_, kind, leg, across, down):
    thread = _Thread(print_, (leg + across / 2) * print_.width, down * print_.height, across * 9 + down * 5)
    before = print_.image.crop(_other_leg(print_, leg))
    kind(thread)
    # Why: a flower at the edge of the fabric of a leg would end on the other one.
    print_.image.paste(before, _other_leg(print_, leg))


def _other_leg(print_, leg):
    half = print_.image.width // 2
    return (half, 0, half * 2, print_.image.height) if leg == 0 else (0, 0, half, print_.image.height)


def _flower(thread, centre, size, petals, colours, heart):
    centre = np.array(centre, float)
    for petal in range(petals):
        turn = petal / petals * 2 * np.pi + centre[0]
        for stitch in range(13):
            aside = stitch / 12 - 0.5
            far = size * (0.72 + 0.3 * np.cos(aside * 2.6))
            end = turn + aside * 4.6 / petals
            start = centre + size * 0.12 * np.array([np.cos(turn), np.sin(turn)])
            thread.line([start, centre + far * np.array([np.cos(end), np.sin(end)])], size * 0.1, colours[(stitch + petal) % len(colours)])
        gap = turn + np.pi / petals
        thread.line([centre, centre + size * 0.7 * np.array([np.cos(gap), np.sin(gap)])], size * 0.05, (20, 10, 14, 90))
    heart_turn = np.linspace(0, 2 * np.pi, 16)
    thread.area(centre + size * 0.2 * np.stack([np.cos(heart_turn), np.sin(heart_turn)], 1), heart)


def _leaf(thread, base, size, turn):
    cos, sin = np.cos(turn), np.sin(turn)
    for stitch in range(-7, 8):
        aside = stitch / 7
        bend = np.array([(aside * 0.1, 0), (aside * 0.33, -0.45), (aside * 0.08, -(1.1 - abs(aside) * 0.2))]) * size
        thread.line(bend @ np.array([(cos, sin), (-sin, cos)]) + base, size * 0.1, GREEN if stitch % 2 else LIGHT_GREEN)


def _white(thread):
    for centre in ((-24, -14), (16, -26), (2, 16), (38, 8)):
        _flower(thread, centre, 24, 5, ("#fbf3ee", "#f4d9d6", "#e0697a"), "#b81f38")


def _rose(thread):
    for base, size, turn in (((-26, 8), 34, -1), ((30, -20), 34, 0.9), ((8, 44), 30, 2.6)):
        _leaf(thread, base, size, turn)
    for centre, size in (((-6, -26), 25), ((18, 4), 27), ((-10, 28), 23)):
        _flower(thread, centre, size, 6, ("#d98fc8", "#c674b6", "#e8b0da"), "#a4509a")
        _flower(thread, centre, size * 0.55, 5, ("#edbde2", "#be68ab"), "#934087")


def _red(thread):
    for leaf in range(6):
        right = 1 if leaf % 2 else -1
        _leaf(thread, (right * 14, leaf * 15 - 30), 32, right * 1.1)
    for centre, size in (((0, -36), 25), ((-20, 18), 17), ((20, 30), 17)):
        _flower(thread, centre, size, 6, ("#cf1b29", "#a51020", "#e0434e"), "#5e0812")


def _daisy(thread):
    _leaf(thread, (30, -20), 32, 0.8)
    _leaf(thread, (-30, 26), 30, -2)
    _flower(thread, (-12, -10), 33, 9, ("#ffffff", "#e9edf0"), "#e2b32c")
    _flower(thread, (24, 26), 26, 10, ("#ffffff", "#dfe5ea"), "#e2b32c")


def _moth(thread):
    for side in (-1, 1):
        for turn, size in ((-0.6, 17), (0.55, 12)):
            for stitch in range(-4, 5):
                end = turn + stitch * 0.09
                thread.line([(0, 0), (side * np.cos(end) * size, np.sin(end) * size)], 2.6, "#e88a93" if stitch % 2 else "#d6455a")
    thread.line([(0, -9), (0, 9)], 3, "#2a1418")


def _butterfly(thread):
    for turn, size, colour in ((-0.9, 20, "#f1efe8"), (-0.2, 17, "#d8d5cc")):
        around = np.linspace(0, 2 * np.pi, 20)
        wing = np.stack([np.cos(around) * size * 0.62 + size * 0.6, np.sin(around) * size * 0.32], 1)
        cos, sin = np.cos(turn), np.sin(turn)
        thread.area(wing @ np.array([(cos, sin), (-sin, cos)]), colour)
    thread.line([(-3, -6), (2, 13)], 3, "#cfcac0")


BOUQUETS = (_white, _rose, _red, _daisy, _rose, _white, _daisy, _red)
