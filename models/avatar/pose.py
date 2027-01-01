"""The pose of the avatar: one for the whole page, in the middle of a jump.

Axes of the avatar: x to its left, y up, z towards the visitor. Each limb is two directions, and its elbow or its knee bends in their plane.
"""

from dataclasses import dataclass

import numpy as np

NAMES = ["hips", "torso", "head"] + [
    side + part for side in ("left", "right") for part in ("UpperArm", "Forearm", "Hand", "Thigh", "Shin", "Foot")
]


@dataclass(frozen=True)
class Limb:
    upper: tuple[float, float, float]
    lower: tuple[float, float, float]


# Seen by the visitor: its right arm is on the left of the screen.
LEFT_ARM = Limb(upper=(0.8, -0.56, 0.15), lower=(0.55, 0.62, 0.45))
RIGHT_ARM = Limb(upper=(-0.8, -0.55, 0.18), lower=(-0.72, 0.05, 0.6))
LEFT_LEG = Limb(upper=(0.66, -0.5, 0.56), lower=(0.06, -0.88, -0.46))
RIGHT_LEG = Limb(upper=(-0.3, -0.88, 0.36), lower=(-0.06, -0.72, -0.69))
# In radians, around x, y and z.
TORSO = (0.06, 0.08, -0.05)
HIPS = (0.0, -0.06, 0.07)
HEAD = (-0.02, 0.38, -0.1)
FOOT = {"left": (0.3, 0.2, 0.0), "right": (0.45, -0.2, 0.0)}


def turned(x: float, y: float, z: float) -> np.ndarray:
    (cx, cy, cz), (sx, sy, sz) = np.cos([x, y, z]), np.sin([x, y, z])
    about_x = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    about_y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    about_z = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return about_z @ about_y @ about_x


def _frame(along: np.ndarray, hinge: np.ndarray) -> np.ndarray:
    along = along / np.linalg.norm(along)
    hinge = hinge - (hinge @ along) * along
    hinge = hinge / np.linalg.norm(hinge)
    return np.stack([along, hinge, np.cross(along, hinge)], 1)


def turns(at: dict[str, np.ndarray]) -> dict[str, np.ndarray]:
    """How far each joint is turned from the model, whose joints are `at` these places."""
    found = {"hips": turned(*HIPS), "torso": turned(*TORSO), "head": turned(*TORSO) @ turned(*HEAD)}
    limbs = (
        ("leftUpperArm", "leftForearm", "leftHand", LEFT_ARM),
        ("rightUpperArm", "rightForearm", "rightHand", RIGHT_ARM),
        ("leftThigh", "leftShin", "leftFoot", LEFT_LEG),
        ("rightThigh", "rightShin", "rightFoot", RIGHT_LEG),
    )
    for upper, lower, end, limb in limbs:
        rest_upper, rest_lower = at[lower] - at[upper], at[end] - at[lower]
        new_upper, new_lower = np.array(limb.upper), np.array(limb.lower)
        rest_hinge, new_hinge = np.cross(rest_upper, rest_lower), np.cross(new_upper, new_lower)
        found[upper] = _frame(new_upper, new_hinge) @ _frame(rest_upper, rest_hinge).T
        found[lower] = _frame(new_lower, new_hinge) @ _frame(rest_lower, rest_hinge).T
        side = "left" if upper.startswith("left") else "right"
        found[end] = found[lower] @ (turned(*FOOT[side]) if end.endswith("Foot") else np.eye(3))
    return found


HOLDERS = {"hips": None, "torso": "hips", "head": "torso"} | {
    side + part: holder if holder in ("torso", "hips") else side + holder
    for side in ("left", "right")
    for part, holder in {
        "UpperArm": "torso",
        "Forearm": "UpperArm",
        "Hand": "Forearm",
        "Thigh": "hips",
        "Shin": "Thigh",
        "Foot": "Shin",
    }.items()
}


def matrices(at: dict[str, np.ndarray], turn: dict[str, np.ndarray]) -> dict[str, np.ndarray]:
    """What takes each point of the model to its place in the pose, for each joint that holds it."""
    places: dict[str, np.ndarray] = {}
    found = {}
    for name in NAMES:
        holder = HOLDERS[name]
        places[name] = places[holder] + turn[holder] @ (at[name] - at[holder]) if holder else at[name]
        found[name] = np.eye(4)
        found[name][:3, :3] = turn[name]
        found[name][:3, 3] = places[name] - turn[name] @ at[name]
    return found
