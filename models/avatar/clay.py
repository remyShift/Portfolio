"""Rough shapes that melt into one another, then the surface around them.

A shape is a function: how far some points are from it, less than 0 inside. Points are an array of x, y, z.
"""

import numpy as np

# How many slices of the box are measured at once.
STEP = 24


def bone(start, end, thick, thin):
    """A stick, round at both ends, whose thickness changes along the way."""
    start, end = np.array(start, float), np.array(end, float)
    way = end - start

    def distance(points):
        along = np.clip(((points - start) @ way) / (way @ way), 0, 1)
        return np.linalg.norm(points - start - along[..., None] * way, axis=-1) - (thick + (thin - thick) * along)

    return distance


def pebble(middle, size):
    middle, size = np.array(middle, float), np.array(size, float)

    def distance(points):
        inside = (points - middle) / size
        reach = np.linalg.norm(inside, axis=-1)
        return reach * (reach - 1) / np.maximum(np.linalg.norm(inside / size, axis=-1), 1e-6)

    return distance


def slab(middle, half, round_by):
    middle, half = np.array(middle, float), np.array(half, float) - round_by

    def distance(points):
        beyond = np.abs(points - middle) - half
        return np.linalg.norm(np.maximum(beyond, 0), axis=-1) + np.minimum(beyond.max(-1), 0) - round_by

    return distance


def limb(sections):
    """Upright, as wide and as deep as told at each height: (height, half width, half depth, middle x, middle z)."""
    table = np.array(sorted(sections), float)
    heights = table[:, 0]

    def distance(points):
        height = np.clip(points[..., 1], heights[0], heights[-1])
        width, depth, x, z = (smooth_between(height, heights, table[:, column]) for column in (1, 2, 3, 4))
        across = np.stack([(points[..., 0] - x) / width, (points[..., 2] - z) / depth], -1)
        reach = np.linalg.norm(across, axis=-1)
        slope = np.linalg.norm(across / np.stack([width, depth], -1), axis=-1)
        around = reach * (reach - 1) / np.maximum(slope, 1e-6)
        ends = np.abs(points[..., 1] - (heights[0] + heights[-1]) / 2) - (heights[-1] - heights[0]) / 2
        return np.maximum(around, ends)

    return distance


def smooth_between(at, places, values):
    """Through each value, without a corner."""
    slopes = np.gradient(values, places)
    span = np.clip(np.searchsorted(places, at, "right") - 1, 0, len(places) - 2)
    gap = places[span + 1] - places[span]
    way = (at - places[span]) / gap
    return (
        values[span] * (1 + 2 * way) * (1 - way) ** 2
        + slopes[span] * gap * way * (1 - way) ** 2
        + values[span + 1] * way**2 * (3 - 2 * way)
        + slopes[span + 1] * gap * way**2 * (way - 1)
    )


def melt(softness, *shapes):
    """One shape, with a hollow as soft as told where they meet."""

    def distance(points):
        result = shapes[0](points)
        for shape in shapes[1:]:
            other = shape(points)
            blend = np.maximum(softness - np.abs(result - other), 0) / softness
            result = np.minimum(result, other) - blend**2 * softness / 4
        return result

    return distance


def carve(softness, shape, hole):
    filled = melt(softness, lambda points: -shape(points), hole)
    return lambda points: -filled(points)


def surface(shape, low, high, grain):
    """Corners and four-sided faces of the surface: one corner in each cell that it crosses, in the middle of its cuts."""
    low = np.array(low, float)
    size = np.ceil((np.array(high) - low) / grain).astype(int) + 1
    field = measure(shape, low, size, grain)
    corners, place_of = corners_of(field)
    return low + corners * grain, faces_of(field < 0, place_of)


def measure(shape, low, size, grain):
    y, z = (low[axis] + np.arange(size[axis]) * grain for axis in (1, 2))
    slices = []
    for first in range(0, size[0], STEP):
        x = low[0] + np.arange(first, min(first + STEP, size[0])) * grain
        slices.append(shape(np.stack(np.meshgrid(x, y, z, indexing="ij"), -1)))
    return np.concatenate(slices)


def corners_of(field):
    cells = tuple(length - 1 for length in field.shape)
    total, cuts = np.zeros((*cells, 3)), np.zeros(cells)
    for axis in range(3):
        ends = np.moveaxis(field, axis, 0)
        first, second = ends[:-1], ends[1:]
        crossed = (first < 0) != (second < 0)
        way = np.where(crossed, first / np.where(crossed, first - second, 1), 0)
        crossed, way = (np.moveaxis(values, 0, axis) for values in (crossed, way))
        others = [other for other in range(3) if other != axis]
        for near in ((0, 0), (0, 1), (1, 0), (1, 1)):
            side = [slice(None)] * 3
            for other, offset in zip(others, near):
                side[other] = slice(offset, offset + cells[other])
            cut, along = crossed[tuple(side)], way[tuple(side)]
            cuts += cut
            total[..., axis] += along
            for other, offset in zip(others, near):
                total[..., other] += cut * offset
    kept = cuts > 0
    place_of = np.full(cells, -1)
    place_of[kept] = np.arange(kept.sum())
    return np.argwhere(kept) + total[kept] / cuts[kept][:, None], place_of


def faces_of(inside, place_of):
    faces = []
    for axis in range(3):
        first, second = ((axis + 1) % 3, (axis + 2) % 3)
        ends = np.moveaxis(inside, axis, 0)
        crossed = np.moveaxis(ends[:-1] != ends[1:], 0, axis)
        spots = np.argwhere(crossed)
        spots = spots[(spots[:, first] > 0) & (spots[:, second] > 0)]
        around = []
        for back_first, back_second in ((1, 1), (0, 1), (0, 0), (1, 0)):
            cell = spots.copy()
            cell[:, first] -= back_first
            cell[:, second] -= back_second
            around.append(place_of[tuple(cell.T)])
        quads = np.stack(around, -1)
        looks_back = ~inside[tuple(spots.T)]
        quads[looks_back] = quads[looks_back][:, ::-1]
        faces.append(quads)
    return np.concatenate(faces)
