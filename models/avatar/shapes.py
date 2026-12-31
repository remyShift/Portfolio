"""The skin of Rémy, as rough shapes, standing with his arms along his body and his palms to the front.

Axes and sizes are those of the scene: x to the left of the avatar, y up, z towards the visitor, the hips at the origin.
The joints are those of `src/portfolios/fitting-room/scene/skeleton.ts`.
"""

import numpy as np

from clay import bone, limb, melt, pebble, slab

SHOULDER = (0.55, 1.4, 0)
ELBOW, WRIST = -0.7, -1.38
NECK = 1.8

# Of each finger, from the first to the little one: where it starts, its length, its thickness, how far it leans.
FINGERS = (
    (0.068, -0.195, 0.2, 0.0275, 0.17),
    (0.022, -0.21, 0.222, 0.0285, 0.05),
    (-0.024, -0.203, 0.205, 0.027, -0.07),
    (-0.066, -0.182, 0.158, 0.0235, -0.24),
)
# How much each part of a finger comes forward, more and more to its tip.
CURL = (0.16, 0.42, 0.62)
PARTS = (0.44, 0.3, 0.26)


def left_arm():
    """From the shoulder joint, its hand included."""
    arm = limb(
        [
            (0.12, 0.1, 0.1, 0, 0),
            (0.02, 0.152, 0.15, 0.0, 0),
            (-0.15, 0.158, 0.155, 0.012, 0),
            (-0.32, 0.136, 0.15, 0.006, 0.006),
            (-0.5, 0.118, 0.13, 0, 0.002),
            (-0.66, 0.116, 0.108, 0, -0.008),
            (-0.78, 0.13, 0.112, 0.004, 0),
            (-0.92, 0.122, 0.106, 0.004, 0.004),
            (-1.1, 0.096, 0.082, 0, 0.002),
            (-1.26, 0.078, 0.062, 0, 0),
            (-1.38, 0.074, 0.053, 0, 0),
            (-1.44, 0.08, 0.045, 0, 0),
        ]
    )
    elbow = pebble((0, ELBOW - 0.02, -0.075), (0.052, 0.075, 0.05))
    wrist_bone = pebble((-0.052, WRIST + 0.05, -0.028), (0.027, 0.032, 0.027))
    return melt(0.05, arm, elbow, wrist_bone, moved(hand(), (0, WRIST, 0)))


def hand():
    palm = melt(
        0.05,
        slab((0.002, -0.115, 0), (0.092, 0.105, 0.04), 0.038),
        # The heel of the thumb, and that of the little finger.
        pebble((0.052, -0.09, 0.022), (0.05, 0.078, 0.034)),
        pebble((-0.052, -0.105, 0.016), (0.036, 0.08, 0.03)),
    )
    thumb = melt(
        0.02,
        bone((0.055, -0.06, 0.012), (0.118, -0.125, 0.034), 0.042, 0.033),
        bone((0.118, -0.125, 0.034), (0.146, -0.195, 0.046), 0.033, 0.0315),
        bone((0.146, -0.195, 0.046), (0.153, -0.255, 0.05), 0.031, 0.024),
    )
    fingers = [finger(*shape) for shape in FINGERS]
    # Why each one melts with the palm only: side by side, they would melt into a mitten.
    joined = [melt(0.03, palm, shape) for shape in (*fingers, melt(0.03, thumb))]
    return lambda points: np.min([shape(points) for shape in joined], axis=0)


def finger(x, y, length, thickness, lean):
    start, angle, shapes = np.array([x, y, 0.004]), 0.0, []
    for number, (part, curl) in enumerate(zip(PARTS, CURL)):
        angle = curl
        way = np.array([np.sin(lean) * np.cos(angle), -np.cos(lean) * np.cos(angle), np.sin(angle)])
        end = start + way * length * part
        thick = thickness * (1 - 0.09 * number)
        shapes.append(bone(start, end, thick, thick * 0.9))
        # A knuckle.
        shapes.append(pebble(start, (thick * 1.06, thick * 1.1, thick * 1.05)))
        start = end
    return melt(0.012, *shapes)


def head():
    """Without a face, until the scan of Rémy takes its place. From the neck joint."""
    skull = pebble((0, 0.42, -0.03), (0.33, 0.38, 0.375))
    jaw = pebble((0, 0.2, 0.07), (0.262, 0.29, 0.25))
    cheeks = pebble((0, 0.3, 0.09), (0.29, 0.22, 0.25))
    chin = pebble((0, -0.035, 0.2), (0.12, 0.07, 0.08))
    nose = melt(0.05, bone((0, 0.4, 0.33), (0, 0.255, 0.385), 0.022, 0.036), pebble((0, 0.24, 0.36), (0.056, 0.03, 0.045)))
    brow = pebble((0, 0.44, 0.27), (0.24, 0.05, 0.07))
    neck = limb(
        [
            (0.2, 0.165, 0.17, 0, -0.06),
            (0.0, 0.16, 0.165, 0, -0.05),
            (-0.14, 0.175, 0.17, 0, -0.045),
            (-0.26, 0.26, 0.2, 0, -0.05),
            (-0.4, 0.42, 0.24, 0, -0.05),
        ]
    )
    ears = [
        pebble((side * 0.335, 0.32, -0.02), (0.035, 0.1, 0.062)) for side in (-1, 1)
    ]
    face = melt(0.1, melt(0.16, skull, cheeks, jaw), chin, brow)
    return melt(0.045, melt(0.06, face, nose), melt(0.06, neck), *ears)


def moved(shape, by):
    return lambda points: shape(points - np.array(by, float))
