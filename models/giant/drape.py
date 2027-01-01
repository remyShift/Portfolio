"""Drops a fabric on the body with the cloth simulation of Blender, and gives back where each of its points falls."""

from dataclasses import dataclass

import bpy
import numpy as np
from mathutils.noise import noise_vector

from shapes import grid_faces


@dataclass
class Fabric:
    """What is dropped. Points are in metres, z up: what weighs and what bends depends on the size."""

    points: np.ndarray
    faces: list
    # How much each point is held, from 0 to 1.
    held: np.ndarray
    # The same points as they were cut: what the fabric has too much makes its folds.
    cut: np.ndarray
    bending: float = 14
    stiffness: float = 38
    # Whether it stops on itself.
    meets_itself: bool = True


def drape(fabric, solids, frames=45):
    """`solids` are the grids that it falls on, each one closed on itself."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for solid in solids:
        rows, columns = solid.shape[:2]
        collider = _add_mesh(solid.reshape(-1, 3), grid_faces(rows, columns, closed=True))
        collider.modifiers.new("solid", "COLLISION")
        collider.collision.thickness_outer = 0.004
        collider.collision.cloth_friction = 14
    fallen = _add_mesh(fabric.points, fabric.faces)
    _hold(fallen, fabric.held)
    _cut(fallen, fabric.cut)
    _simulate(fallen, fabric, frames)
    mesh = fallen.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    places = np.empty(len(mesh.vertices) * 3)
    mesh.vertices.foreach_get("co", places)
    return places.reshape(-1, 3)


def uneven(points, tight):
    """Slow bumps, from -1 to 1 on each axis. The higher `tight` is, the closer they are."""
    return np.array([noise_vector(point * tight) for point in points])


def _simulate(fallen, fabric, frames):
    cloth = fallen.modifiers.new("cloth", "CLOTH")
    settings = cloth.settings
    settings.quality = 8
    settings.mass = 0.5
    settings.tension_stiffness = settings.compression_stiffness = fabric.stiffness
    settings.tension_damping = settings.compression_damping = 6
    settings.shear_stiffness = fabric.stiffness * 0.4
    settings.bending_model = "ANGULAR"
    settings.bending_stiffness = fabric.bending
    settings.bending_damping = 0.6
    settings.air_damping = 1.2
    settings.vertex_group_mass = "held"
    settings.rest_shape_key = fallen.data.shape_keys.key_blocks["cut"]
    collisions = cloth.collision_settings
    collisions.collision_quality = 4
    collisions.distance_min = 0.003
    collisions.use_self_collision = fabric.meets_itself
    collisions.self_distance_min = 0.003
    cloth.point_cache.frame_end = bpy.context.scene.frame_end = frames
    for frame in range(1, frames + 1):
        bpy.context.scene.frame_set(frame)


def _hold(fallen, held):
    group = fallen.vertex_groups.new(name="held")
    for index, weight in enumerate(np.ravel(held)):
        group.add([index], float(weight), "REPLACE")


def _cut(fallen, cut):
    fallen.shape_key_add(name="worn")
    key = fallen.shape_key_add(name="cut")
    key.data.foreach_set("co", np.ravel(cut))
    # Only its lengths count: the fabric starts as it is worn.
    key.value = 0


def _add_mesh(points, faces):
    mesh = bpy.data.meshes.new("fabric")
    mesh.from_pydata(np.asarray(points).tolist(), [], faces)
    made = bpy.data.objects.new("fabric", mesh)
    bpy.context.scene.collection.objects.link(made)
    return made
