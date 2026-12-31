"""What the scripts that build a miniature share: its shapes, its colours and its place in wheel.blend.

A miniature is seen from the front: x to the right, z up, and y from its back, at 0, to the visitor, negative.
"""

import math
from contextlib import contextmanager
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector

BUILT_FONTS = Path(__file__).resolve().parents[2] / ".next" / "static" / "media"


def built_font(family, style=""):
    """A typeface of the site, as next/font downloads it. Its files have no name to know them by, and `.p.` is the Latin
    alphabet."""
    for file in sorted(BUILT_FONTS.glob("*.p.*.woff2")):
        font = bpy.data.fonts.load(str(file))
        if font.name.startswith(f"{family} ") and style in font.name:
            return font
        bpy.data.fonts.remove(font)
    raise SystemExit(f"{family} is not in {BUILT_FONTS}: run `pnpm build` first.")


def linear(colour):
    channels = [int(colour[start : start + 2], 16) / 255 for start in (1, 3, 5)]
    return (*(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels), 1)


class Miniature:
    """Replaces `Miniature_<name>` and the empty where the camera goes in. What was changed by hand in them is lost."""

    def __init__(self, name, colours):
        self.name = name
        self.colours = colours
        self.slots = {colour: slot for slot, colour in enumerate(colours)}
        self.shape = bmesh.new()

    def material_of(self, colour):
        name = f"{self.name}_{colour}"
        material = bpy.data.materials.get(name) or bpy.data.materials.new(name)
        material.use_nodes = True
        surface = next(node for node in material.node_tree.nodes if node.type == "BSDF_PRINCIPLED")
        surface.inputs["Base Color"].default_value = linear(self.colours[colour])
        surface.inputs["Roughness"].default_value = 0.7
        material.diffuse_color = linear(self.colours[colour])
        return material

    def add(self, part, colour):
        for face in part.faces:
            face.material_index = self.slots[colour]
        self.add_painted(part)

    def add_painted(self, part):
        """A part whose faces already have their colours."""
        passing = bpy.data.meshes.new("Part")
        part.to_mesh(passing)
        part.free()
        self.shape.from_mesh(passing)
        bpy.data.meshes.remove(passing)

    def box(self, colour, x, y, z, bevel=0, segments=1):
        """Each axis goes from a side to the other."""
        part = bmesh.new()
        bmesh.ops.create_cube(part, size=1)
        size = [abs(end - start) for start, end in (x, y, z)]
        middle = [(start + end) / 2 for start, end in (x, y, z)]
        placed = Matrix.Translation(middle) @ Matrix.Diagonal((*size, 1))
        bmesh.ops.transform(part, matrix=placed, verts=part.verts)
        if bevel:
            # The corners too, once they are round enough to be seen.
            geom = part.edges[:] + (part.verts[:] if segments > 1 else [])
            bmesh.ops.bevel(part, geom=geom, offset=bevel, segments=segments, profile=0.5, affect="EDGES")
        self.add(part, colour)

    def cone(self, colour, at, radii, height, sides, turned=Matrix()):
        """The first radius is the one of its foot."""
        part = bmesh.new()
        bmesh.ops.create_cone(part, cap_ends=True, segments=sides, radius1=radii[0], radius2=radii[1], depth=height)
        bmesh.ops.transform(part, matrix=Matrix.Translation(at) @ turned, verts=part.verts)
        self.add(part, colour)

    def disc(self, colour, at, radius, depth, sides):
        """Faces the visitor."""
        self.cone(colour, at, (radius, radius), depth, sides, Matrix.Rotation(math.pi / 2, 4, "X"))

    def beam(self, colour, x, profile):
        """An outline in y and z, pulled along x."""
        part = bmesh.new()
        start, end = ([part.verts.new((side, y, z)) for y, z in profile] for side in x)
        for corner in range(len(profile)):
            following = (corner + 1) % len(profile)
            part.faces.new((start[corner], start[following], end[following], end[corner]))
        part.faces.new(start[::-1])
        part.faces.new(end)
        bmesh.ops.recalc_face_normals(part, faces=part.faces)
        self.add(part, colour)

    def plate(self, colour, outline, y):
        """An outline in x and z, pulled from its back to the visitor."""
        part = bmesh.new()
        back, front = ([part.verts.new((x, depth, z)) for x, z in outline] for depth in y)
        for corner in range(len(outline)):
            following = (corner + 1) % len(outline)
            part.faces.new((back[corner], back[following], front[following], front[corner]))
        part.faces.new(back[::-1])
        part.faces.new(front)
        bmesh.ops.recalc_face_normals(part, faces=part.faces)
        self.add(part, colour)

    def lettering(self, words, colour, font, at, size, resolution=2, bold=0):
        """Words that fill this width and this height, whatever the font."""
        curve = bpy.data.curves.new("Lettering", "FONT")
        curve.body = words
        curve.font = font
        curve.align_x = curve.align_y = "CENTER"
        curve.resolution_u = resolution
        curve.extrude = 0.004
        curve.offset = bold
        written = bpy.data.objects.new("Lettering", curve)
        bpy.context.scene.collection.objects.link(written)
        bpy.context.view_layer.update()

        part = bmesh.new()
        part.from_mesh(written.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh())
        low = Vector([min(corner.co[axis] for corner in part.verts) for axis in (0, 1)] + [0])
        high = Vector([max(corner.co[axis] for corner in part.verts) for axis in (0, 1)] + [0])
        scale = Matrix.Diagonal((size[0] / (high.x - low.x), size[1] / (high.y - low.y), 1, 1))
        upright = Matrix.Translation(at) @ Matrix.Rotation(math.pi / 2, 4, "X")
        bmesh.ops.transform(part, matrix=upright @ scale @ Matrix.Translation(-(low + high) / 2), verts=part.verts)
        # Nobody sees the back of the letters.
        bmesh.ops.delete(part, geom=[face for face in part.faces if face.normal.y > 0.5], context="FACES")
        self.add(part, colour)
        bpy.data.objects.remove(written)
        bpy.data.curves.remove(curve)

    @contextmanager
    def turned(self, angle, at):
        """What is built inside turns around this point, as a clock would for the visitor."""
        before = len(self.shape.verts)
        yield
        self.shape.verts.ensure_lookup_table()
        place = Matrix.Translation(at)
        around = place @ Matrix.Rotation(angle, 4, "Y") @ place.inverted()
        bmesh.ops.transform(self.shape, matrix=around, verts=self.shape.verts[before:])

    def save(self, entrance, at):
        """In wheel.blend, with the empty where the camera goes in."""
        name = f"Miniature_{self.name}"
        remove_the_former_one(name, entrance)
        mesh = bpy.data.meshes.new(name)
        for colour in self.colours:
            mesh.materials.append(self.material_of(colour))
        self.shape.to_mesh(mesh)
        self.shape.free()
        miniature = bpy.data.objects.new(name, mesh)
        door = bpy.data.objects.new(entrance, None)
        door.parent = miniature
        door.location = at
        door.empty_display_size = 0.2
        for part in (miniature, door):
            bpy.data.collections["Miniatures"].objects.link(part)
        remove_unused_fonts()
        bpy.ops.wm.save_mainfile()


def remove_the_former_one(name, entrance):
    for former in (entrance, name):
        if former in bpy.data.objects:
            bpy.data.objects.remove(bpy.data.objects[former])
    if name in bpy.data.meshes:
        bpy.data.meshes.remove(bpy.data.meshes[name])


def remove_unused_fonts():
    """The letters are shapes by now. A font left in the file would add up at each run, with its path on this Mac."""
    for font, users in bpy.data.user_map(subset=bpy.data.fonts).items():
        if not users:
            bpy.data.fonts.remove(font)
