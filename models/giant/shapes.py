"""The pieces that the giant is made of: grids of points, tubes, and blocks laid side by side."""

from dataclasses import dataclass

import numpy as np

from body import along


@dataclass
class Piece:
    """A mesh with its fabric. `places` is where each of its points is on the fabric, from 0 to 1."""

    name: str
    fabric: str
    points: np.ndarray
    faces: list
    places: np.ndarray
    # How many times each face is cut in four, to round what the simulation left with angles.
    rounded: int = 0
    # The part of its points that are kept, once rounded.
    kept: float = 1
    # The sides of the jacket are flat, and laid on the chest by the shader of the site: nothing around them casts a shade.
    shaded: bool = True
    # A colour for each point, over its fabric.
    colours: np.ndarray | None = None
    smooth: bool = True
    # Sewn on another one: it gets the shade of the folds, and throws none.
    sewn: bool = False
    # How dark its folds get, from 0 to 1.
    darkest: float = 0.12


def grid_faces(rows, columns, closed=False):
    """The faces of a grid, turned to who sees its columns go to the right and its rows go down."""
    number = np.arange(rows * columns).reshape(rows, columns)
    left = number if closed else number[:, :-1]
    right = np.roll(number, -1, 1) if closed else number[:, 1:]
    return np.stack([left[1:], right[1:], right[:-1], left[:-1]], -1).reshape(-1, 4).tolist()


def grid_piece(name, fabric, points, *, places=None, flipped=False, **details):
    """A grid of points, (rows, columns, 3), with its fabric spread from the left to the right and from the top down."""
    rows, columns = points.shape[:2]
    faces = grid_faces(rows, columns)
    if flipped:
        faces = [face[::-1] for face in faces]
    if places is None:
        across, down = np.meshgrid(np.linspace(0, 1, columns), np.linspace(1, 0, rows))
        places = np.stack([across, down], -1)
    return Piece(name, fabric, points.reshape(-1, 3), faces, places.reshape(-1, 2), **details)


def close(grid):
    """The first column again at the end, where the fabric comes back to where it starts."""
    return np.concatenate([grid, grid[:, :1]], 1)


def lifted(points, height):
    """A grid of points pushed away from its surface."""
    across, down = np.gradient(points, axis=1), np.gradient(points, axis=0)
    out = np.cross(down, across)
    return points + out / np.linalg.norm(out, axis=-1, keepdims=True) * np.asarray(height)[..., None]


BOX_CORNERS = np.array([(x, y, z) for x in (-0.5, 0.5) for y in (-0.5, 0.5) for z in (-0.5, 0.5)])
# The front, the back, the right, the left, the top, then the bottom.
BOX_FACES = np.array([(1, 5, 7, 3), (4, 0, 2, 6), (5, 4, 6, 7), (0, 1, 3, 2), (3, 7, 6, 2), (0, 4, 5, 1)])
FACE_PLACES = np.array([(0, 0), (1, 0), (1, 1), (0, 1)])


def boxes(centres, sizes, turns=0.0):
    """Blocks as separate faces, each with the whole fabric on it: points, faces, places."""
    centres, sizes = np.broadcast_arrays(np.asarray(centres, float), np.asarray(sizes, float))
    corners = BOX_CORNERS[BOX_FACES].reshape(-1, 3)[None] * sizes[:, None]
    turns = np.broadcast_to(turns, len(centres))[:, None]
    x, z = corners[..., 0], corners[..., 2]
    corners = np.stack([x * np.cos(turns) + z * np.sin(turns), corners[..., 1], z * np.cos(turns) - x * np.sin(turns)], -1)
    points = (corners + centres[:, None]).reshape(-1, 3)
    return points, np.arange(len(points)).reshape(-1, 4).tolist(), np.tile(FACE_PLACES, (len(points) // 4, 1))


def turned(profile, sides, centre=(0, 0, 0)):
    """A shape turned around an upright axis, from marks (radius, height), as a grid that starts at its top."""
    profile = np.array(profile, float)
    angle = np.linspace(0, 2 * np.pi, sides + 1)
    radius, height = profile[:, :1], profile[:, 1:2]
    grid = np.stack([radius * np.sin(angle), np.broadcast_to(height, (len(profile), sides + 1)), radius * np.cos(angle)], -1)
    return grid + np.asarray(centre)


def rope(points, radius, count=24, sides=7):
    """A round cord through these points, whatever the way it goes, as a grid that faces out."""
    path = along(np.array(points, float), count)
    way = np.gradient(path, axis=0)
    way /= np.linalg.norm(way, axis=1, keepdims=True)
    # The axis that it never follows, or its sides would turn over.
    apart = np.eye(3)[np.abs(way).max(0).argmin()]
    aside = np.cross(apart, way)
    aside /= np.linalg.norm(aside, axis=1, keepdims=True)
    front = np.cross(way, aside)
    turn = np.linspace(0, 2 * np.pi, sides + 1)[:, None]
    return path[:, None] + radius * (aside[:, None] * np.cos(turn) - front[:, None] * np.sin(turn))


def joined(name, fabric, pieces, **details):
    """Several (points, faces, places) in one mesh."""
    points, faces, places, start = [], [], [], 0
    for some_points, some_faces, some_places in pieces:
        points.append(some_points)
        places.append(some_places)
        faces += [[start + number for number in face] for face in some_faces]
        start += len(some_points)
    return Piece(name, fabric, np.concatenate(points), faces, np.concatenate(places), **details)


def as_parts(grid, flipped=False):
    """A grid in the shape that `joined` takes."""
    piece = grid_piece("", "", grid, flipped=flipped)
    return piece.points, piece.faces, piece.places
