"""A leg of the jeans once it has fallen, to lay something on it by its place on the fabric."""

from dataclasses import dataclass

import numpy as np


@dataclass
class Leg:
    # Its points by how far down they are, then around, from its inner side and back to it.
    points: np.ndarray
    # How far down the fabric each row is, from 0 to 1.
    down: np.ndarray

    def at(self, across, down):
        """Where these places of the fabric are, both from 0 to 1, and which way they face."""
        row = np.interp(down, self.down, np.arange(len(self.down)))
        column = np.asarray(across) % 1 * (self.points.shape[1] - 1)
        points = self._between(row, column)
        aside = self._between(row, column + 1) - self._between(row, column - 1)
        facing = np.cross(aside, self._between(row + 1, column) - self._between(row - 1, column))
        outwards = points - self.points[np.round(row).astype(int), :-1].mean(-2)
        facing *= np.sign((facing * outwards * [1, 0, 1]).sum(-1, keepdims=True))
        return points, facing / np.linalg.norm(facing, axis=-1, keepdims=True)

    def _between(self, row, column):
        rows, columns = len(self.down) - 1, self.points.shape[1] - 1
        row, column = np.clip(row, 0, rows), column % columns
        top, left = np.minimum(row.astype(int), rows - 1), np.minimum(column.astype(int), columns - 1)
        low, right = (row - top)[..., None], (column - left)[..., None]
        high, under = self.points[top, left], self.points[top + 1, left]
        high = high + (self.points[top, left + 1] - high) * right
        return high + (under + (self.points[top + 1, left + 1] - under) * right - high) * low
