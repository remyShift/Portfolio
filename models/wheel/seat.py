"""Builds the seats of a wheel of 7 again, in wheel.blend. Run export.py after it.

/Applications/Blender.app/Contents/MacOS/Blender -b models/wheel/wheel.blend -P models/wheel/seat.py

The seat of a wheel of 6, made narrower: its edges stay at the same distance from the bars, and its corners stay round.
"""

import math

import bpy

MODEL_COUNT = 6
SEAT_COUNT = 7
# Between the edge of a seat and the middle of a bar.
GAP = 0.075
# Of its miniature: how far from the axle, and how large.
HEIGHT, SCALE = 1.9, 0.86


def remove_the_former_one(name):
    for former in (f"{name}_Miniature", name):
        if former in bpy.data.objects:
            bpy.data.objects.remove(bpy.data.objects[former])
    if name in bpy.data.meshes:
        bpy.data.meshes.remove(bpy.data.meshes[name])


def half_a_seat(count, radius):
    """The angle from its middle to its edge, this far from the axle."""
    return math.pi / count - math.asin(GAP / radius)


def narrowed(corner):
    radius, turn = math.hypot(corner.x, corner.z), math.atan2(corner.x, corner.z)
    turn *= half_a_seat(SEAT_COUNT, radius) / half_a_seat(MODEL_COUNT, radius)
    return (radius * math.sin(turn), corner.y, radius * math.cos(turn))


def build():
    name = f"Seat_{SEAT_COUNT}"
    remove_the_former_one(name)
    model = bpy.data.objects[f"Seat_{MODEL_COUNT}"]
    seat = model.copy()
    seat.data = model.data.copy()
    seat.name = seat.data.name = name
    for corner in seat.data.vertices:
        corner.co = narrowed(corner.co)
    place = bpy.data.objects[f"Seat_{MODEL_COUNT}_Miniature"].copy()
    place.name = f"{name}_Miniature"
    place.parent = seat
    place.location.z = HEIGHT
    place.scale = (SCALE,) * 3
    for part in (seat, place):
        bpy.data.collections["Wheel"].objects.link(part)
    bpy.ops.wm.save_mainfile()


build()
