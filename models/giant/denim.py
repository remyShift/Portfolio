"""The denim of the jeans: its threads, which repeat, where years of washing made it pale, and its seams."""

import numpy as np
from PIL import Image

from paint import noise, relief, rng
from shapes import grid_faces, joined

# Of half of the fabric, which is a leg: the middle of its front, from its inner side, and how many times the threads repeat.
FRONT = 0.25
REPEATS = (10, 6)
# On a leg, its inner seam then its outer one, a little in front of where they are on real jeans: nobody sees its back.
SEAMS = (0.03, 0.465)
HEM = 0.972
SIZE, THREAD = 1024, 4


def _soft(across, down, size=SIZE):
    """Bumps of this size in pixels, that repeat without an edge. Most of them are between -1 and 1."""
    far = np.fft.fftfreq(size)
    keep = np.exp(-2 * np.pi**2 * ((far * across) ** 2 + (far[:, None] * down) ** 2))
    bumps = np.fft.ifft2(np.fft.fft2(rng.normal(size=(size, size))) * keep).real
    return bumps / bumps.std() / 2


def _weave(size=SIZE):
    """Three threads down for one across, one step further on each row: where the thread across shows, and how high each is."""
    y, x = np.mgrid[:size, :size]
    step = (x // THREAD + y // THREAD) % 4
    across = np.sin((x % THREAD + 0.5) / THREAD * np.pi)
    along = np.sin(((y + (x // THREAD) * THREAD) % (4 * THREAD) - THREAD + 0.5) / (3 * THREAD) * np.pi)
    is_pale = step == 0
    return is_pale, np.where(is_pale, 0.25 * np.sin((y % THREAD + 0.5) / THREAD * np.pi), across * (0.45 + 0.55 * along))


def threads():
    """Black threads down, never twice as thick nor as black, over grey ones: as pale as the denim gets, `worn` darkens it."""
    is_pale, height = _weave()
    of_each = rng.normal(0, 0.16, SIZE // THREAD).repeat(THREAD)
    slubs = _soft(2.2, 46) * 0.3 + _soft(1.2, 12) * 0.16
    black = np.array([0.125, 0.127, 0.139]) * np.clip(1 + of_each + slubs + _soft(9, 9) * 0.14, 0.2, 3)[..., None]
    grey = np.array([0.3, 0.3, 0.31]) * np.clip(1 + _soft(20, 1.5) * 0.25 + slubs * 0.5, 0.2, 2)[..., None]
    light = np.where(is_pale[..., None], grey, black * (0.5 + 0.7 * height[..., None]))
    return Image.fromarray((np.clip(light, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8))


def weave():
    """The relief of its threads."""
    _, height = _weave(SIZE // 2)
    height = height * 1.1 + _soft(2, 40, SIZE // 2) * 0.5
    right = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) / 2
    up = (np.roll(height, 1, 0) - np.roll(height, -1, 0)) / 2
    return relief(right, up)


def worn(places):
    """How pale the denim is at each place of the fabric: on the thighs, on the knees, on the folds of the hips."""
    aside, down = (places[:, 0] * 2) % 1 - FRONT, 1 - places[:, 1]
    pale = np.full(len(places), 0.3)
    for middle, wide, high, strength in ((0.3, 0.15, 0.2, 0.5), (0.58, 0.15, 0.12, 0.46), (0.84, 0.13, 0.12, 0.2)):
        pale += strength * np.exp(-((aside / wide) ** 2) - ((down - middle) / high) ** 2)
    # The creases of who sits down, fanned out from the middle of the hips.
    creases = np.maximum(0, np.sin((down - abs(aside + 0.2) * 0.35) * 105)) ** 3
    pale += 0.22 * creases * np.exp(-((aside / 0.16) ** 2) - ((down - 0.24) / 0.07) ** 2)
    pale *= 1 + 0.16 * noise(aside * 11 + places[:, 0] * 2 // 1 * 7, down * 9) + 0.1 * noise(aside * 30, down * 24)
    for seam in SEAMS:
        pale += 0.12 * np.exp(-(((aside + FRONT - seam) / 0.02) ** 2))
    return np.clip(pale, 0.15, 1)[:, None] * [0.98, 0.99, 1]


def seam():
    """A strip of two layers sewn together, that repeats down: it puckers between its stitches, which are grey."""
    wide, long = 128, 512
    y, x = np.mgrid[:long, :wide]
    cloth = np.asarray(threads().crop((0, 0, wide, long)), float)
    pucker = np.sin(y / 64 * 2 * np.pi + np.sin(x / 30) * 1.3) * 0.5 + 0.5
    edge = np.minimum(x, wide - 1 - x) / 14
    painted = cloth * (0.72 + 0.5 * pucker + 0.5 * np.exp(-((edge - 0.9) ** 2) * 6))[..., None] * np.clip(edge, 0.25, 1)[..., None]
    height = pucker * 5 + np.minimum(edge, 1) * 7
    for row in (34, 94):
        along, off = (y % 32 - 16) / 12, (x - row) / 4.2
        stitch = np.clip(1 - along**4 - off**2, 0, 1)[..., None]
        dark = np.exp(-(off**2) / 5)[..., None] * 0.55
        painted = painted * (1 - dark)
        painted = painted + (np.array([196, 190, 184]) * (0.7 + 0.3 * stitch) - painted) * np.minimum(1, stitch * 4)
        height = height - dark[..., 0] * 4 + stitch[..., 0] * 5
    right, up = (np.gradient(height, axis=1), -np.gradient(height, axis=0))
    return Image.fromarray(np.clip(painted, 0, 255).astype(np.uint8)), relief(right, up)


def seams(legs):
    """Down both sides of each leg, and around its hem."""
    strips = []
    for side, leg in legs.items():
        bulge = np.array([0, 0.012, 0.016, 0.012, 0])
        for middle in SEAMS:
            down, across = np.meshgrid(np.linspace(0.29, 0.985, 110), np.linspace(-1, 1, 5), indexing="ij")
            strips.append(_strip(leg, side, middle + across * 0.009, down, bulge, (across / 2 + 0.5, down * 11)))
        across, down = np.meshgrid(np.linspace(0, 1, 90), np.linspace(-1, 1, 5))
        strips.append(_strip(leg, side, across, HEM + down * 0.016, bulge[:, None], (down / 2 + 0.5, across * 9)))
    return joined("Seams", "seam", [strip[:3] for strip in strips], colours=np.concatenate([strip[3] for strip in strips]), sewn=True)


def _strip(leg, side, across, down, bulge, places):
    points, facing = leg.at(across, down)
    grid = points + facing * (bulge + 0.006)[..., None]
    faces = [face[::side] for face in grid_faces(*grid.shape[:2])]
    on_fabric = np.stack([across.ravel() % 1 / 2, 1 - down.ravel()], 1)
    return grid.reshape(-1, 3), faces, np.stack(places, -1).reshape(-1, 2), np.minimum(1, worn(on_fabric) * 1.15)
