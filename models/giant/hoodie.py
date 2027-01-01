"""What the jacket opens on: a grey hoodie with a plaid hood, and the neck."""

import numpy as np

from body import HEM, chest, mix, smooth, through
from jacket import drop, uneven
from paint import noise
from shapes import grid_piece, lifted

TOP = 1.5
# Flatter than the jacket, and inside it.
INSIDE = np.array([0.93, 1, 0.7])
AROUND, DOWN = 110, 64
BADGE_SIZE, BADGE_HEIGHT = 1.62, 0.22


def hoodie():
    """Its front, with the embroidery that follows its folds."""
    s = (np.arange(AROUND) / AROUND - 0.5) * 3 * np.pi
    s, y = np.meshgrid(s, np.linspace(TOP, HEM, DOWN))
    hem = smooth(-1.85, -1.95, y)[..., None]
    worn = uneven(chest(s, y) * mix(INSIDE, INSIDE * [0.96, 1, 0.96], hem), 6)
    cut = chest(s, y) * INSIDE * [1.13, 1, 1.13]
    cut[..., 1] = TOP - (TOP - y) * 1.14
    solid_s, solid_y = np.meshgrid(np.arange(60) / 60 * 3 * np.pi, np.linspace(TOP + 0.1, HEM - 0.3, 40))
    solid = chest(solid_s, solid_y) * INSIDE * [0.93, 1, 0.93]
    fallen = drop(worn, cut, (y > 1.35) | (y < -1.95), solid, bending=5)
    front = np.abs(s[0]) < 2.6
    points, on_fabric = fallen[:, front], np.stack([s[:, front], y[:, front]], -1)
    places = (on_fabric - [-3, HEM]) / [6, TOP - HEM]
    return [grid_piece("Hoodie", "jersey", points, places=places, rounded=1, kept=0.55), _badge(points, on_fabric)]


def _badge(points, on_fabric):
    places = (on_fabric - [0, BADGE_HEIGHT]) / BADGE_SIZE + 0.5
    inside = (np.abs(places - 0.5) < 0.52).all(-1)
    rows, columns = np.flatnonzero(inside.any(1)), np.flatnonzero(inside.any(0))
    part = np.ix_(rows, columns)
    return grid_piece("Badge", "badge", lifted(points, np.full(points.shape[:2], 0.02))[part], places=places[part], rounded=1, sewn=True)


def plaid_hood():
    """Around the neck, lower in the front."""
    across, up = np.meshgrid(np.linspace(0, 1, 90), np.linspace(1, 0, 30))
    turn = (across - 0.5) * 2 * np.pi
    front = np.maximum(0, np.cos(turn)) ** 2.6
    fifth = np.arange(6) / 5
    radius = through(list(zip(fifth, (0.54, 0.66, 0.66, 0.57, 0.47, 0.46))), up)
    height = through(list(zip(fifth, (1.3, 1.5, 1.82, 1.98, 1.84, 1.36))), up)
    height = height + (height - 1.3) * mix(0.35, -0.5, front) - 0.1 * front
    grid = np.stack([radius * np.sin(turn), height, radius * mix(0.86, 1.1, front) * np.cos(turn)], -1)
    folds = noise(across * 26 + up * 5, up * 3 + across * 9) * 0.028 + noise(across * 9, up * 4) * 0.03
    return grid_piece("PlaidHood", "plaid", lifted(grid, folds * smooth(0, 0.12, across) * smooth(1, 0.88, across)), rounded=1, kept=0.4)


def neck():
    across, down = np.meshgrid(np.linspace(0, 1, 40), np.linspace(0, 1, 16))
    turn = (across - 0.5) * np.pi * 1.98
    radius = 0.5 + 0.1 * down**3
    return grid_piece("Neck", "skin", np.stack([radius * np.sin(turn), 3.35 - down * 2, 0.46 * np.cos(turn)], -1))
