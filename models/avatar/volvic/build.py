"""Makes Volvic, the cat of Rémy, afloat and awake, and writes public/models/volvic-afloat.glb.

/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P models/avatar/volvic/build.py
"""

import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix

HERE = Path(__file__).resolve().parent
sys.path += [str(HERE), str(HERE.parents[1])]
from coat import read, smooth  # noqa: E402  Why here: Blender runs the script, the folder is not on its path.
from lighter import make_lighter  # noqa: E402
from shape import A, BONES, EYE, EYES, TURNED, holds, measure, on_head, surface  # noqa: E402

OUTPUT = HERE.parents[2] / "public" / "models" / "volvic-afloat.glb"
PICTURE = 1024
FACES = 6500
HAIRS = 4500
chance = np.random.default_rng(3)


def to_blender(p):
    "Blender has z up, three.js has y."
    return np.c_[p[:, 0], -p[:, 2], p[:, 1]]


def across(p, e=0.004):
    "The way out of his skin."
    way = np.stack([measure(p + e * k) - measure(p - e * k) for k in np.eye(3, dtype=np.float32)], 1)
    return way / np.maximum(np.linalg.norm(way, axis=1), 1e-9)[:, None]


def add(name, points, faces, normals, uv, stuff):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(to_blender(points).tolist(), [], faces)
    mesh.uv_layers.new(name="uv").data.foreach_set("uv", uv.astype(np.float32).ravel())
    mesh.materials.append(stuff)
    return finish(bpy.data.objects.new(name, mesh), points, normals)


def finish(thing, points, normals, held=None):
    mesh = thing.data
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.normals_split_custom_set_from_vertices(to_blender(normals).tolist())
    for bone, shares in (held or holds(points)).items():
        group = thing.vertex_groups.new(name=bone)
        for index in np.nonzero(shares > 0.02)[0]:
            group.add([int(index)], float(shares[index]), "REPLACE")
    if not thing.users_collection:
        bpy.context.collection.objects.link(thing)
    return thing


def make_body():
    points, faces = surface(0.016)
    mesh = bpy.data.meshes.new("Body")
    mesh.from_pydata(to_blender(points).tolist(), [], faces.tolist())
    body = bpy.data.objects.new("Body", mesh)
    bpy.context.collection.objects.link(body)
    bpy.context.view_layer.objects.active = body
    body.select_set(True)
    body.modifiers.new("fewer", "DECIMATE").ratio = FACES / (2 * len(faces))
    bpy.ops.object.modifier_apply(modifier="fewer")
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=1.25, island_margin=0.006)
    bpy.ops.object.mode_set(mode="OBJECT")
    mesh.uv_layers[0].name = "uv"
    co = np.empty(len(mesh.vertices) * 3, np.float32)
    mesh.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    return body, np.c_[co[:, 0], co[:, 2], -co[:, 1]]


def spread(body, points):
    "Which point of him each dot of his picture shows."
    mesh = body.data
    mesh.calc_loop_triangles()
    uv = np.empty(len(mesh.loops) * 2, np.float32)
    mesh.uv_layers[0].data.foreach_get("uv", uv)
    uv = uv.reshape(-1, 2) * PICTURE - 0.5
    shown, seen = np.zeros((PICTURE, PICTURE, 3), np.float32), np.zeros((PICTURE, PICTURE), bool)
    for triangle in mesh.loop_triangles:
        a, b, c = uv[list(triangle.loops)]
        low = np.maximum(np.floor(np.min([a, b, c], 0) - 1), 0).astype(int)
        high = np.minimum(np.ceil(np.max([a, b, c], 0) + 1), PICTURE - 1).astype(int)
        x, y = np.meshgrid(np.arange(low[0], high[0] + 1), np.arange(low[1], high[1] + 1))
        area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(area) < 1e-9:
            continue
        second = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / area
        third = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / area
        shares = np.stack([1 - second - third, second, third], -1)
        inside = shares.min(-1) > -0.02
        shown[y[inside], x[inside]] = shares[inside] @ points[list(triangle.vertices)]
        seen[y[inside], x[inside]] = True
    return shown, seen


def bleed(picture, seen, dots=6):
    "Goes a little over the edge of each piece, where the graphics card looks too."
    picture, seen = picture.copy(), seen.copy()
    for _ in range(dots):
        total, count = np.zeros_like(picture), np.zeros(seen.shape, np.float32)
        for way in ((0, 1), (1, 0), (0, -1), (-1, 0)):
            there = np.roll(seen, way, (0, 1))
            count += there
            total += np.roll(picture, way, (0, 1)) * there[..., None]
        new = ~seen & (count > 0)
        picture[new] = total[new] / count[new][:, None]
        seen |= new
    return picture


def store(name, colours, is_colour=True):
    rows = np.ones((*colours.shape[:2], 4), np.float32)
    rows[..., :3] = colours
    picture = bpy.data.images.new(name, rows.shape[1], rows.shape[0])
    picture.colorspace_settings.name = "sRGB" if is_colour else "Non-Color"
    picture.pixels.foreach_set(rows.ravel())
    picture.update()
    picture.pack()
    return picture


def stuff(name, colours, roughness, relief=None):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    nodes, links = material.node_tree.nodes, material.node_tree.links
    surface_of = nodes["Principled BSDF"]
    surface_of.inputs["Roughness"].default_value = roughness
    shown = nodes.new("ShaderNodeTexImage")
    shown.image = colours
    links.new(shown.outputs[0], surface_of.inputs["Base Color"])
    if relief:
        raised, bump = nodes.new("ShaderNodeTexImage"), nodes.new("ShaderNodeNormalMap")
        raised.image = relief
        links.new(raised.outputs[0], bump.inputs["Color"])
        links.new(bump.outputs[0], surface_of.inputs["Normal"])
    return material


def paint(shown, seen):
    "His coat, the relief of it, and for each dot: where it is, the way out of him, the way of his fur."
    p = shown[seen]
    out = across(p)
    p = p - measure(p)[:, None] * out
    colour, flow, hair = read(p, out)
    # Darker where he is close to himself: under his belly, between his legs.
    open_air = np.mean([np.clip(measure(p + out * far) / far, 0, 1) for far in (0.03, 0.07, 0.14, 0.25)], 0)
    colour = colour * (0.45 + 0.55 * open_air)[:, None]
    coat = np.zeros((PICTURE, PICTURE, 3), np.float32)
    coat[seen] = colour
    height = np.zeros((PICTURE, PICTURE, 1), np.float32)
    height[seen, 0] = hair
    height = bleed(height, seen)[..., 0]
    slope = np.stack([np.roll(height, 1, 1) - np.roll(height, -1, 1), np.roll(height, 1, 0) - np.roll(height, -1, 0)], -1)
    relief = np.dstack([slope * 0.5, np.ones_like(height)])
    relief /= np.linalg.norm(relief, axis=-1)[..., None]
    return store("coat", bleed(coat, seen)), store("strands", relief * 0.5 + 0.5, False), colour, (p, out, flow)


def add_hairs(material, seen, colour, skin):
    "Some hairs stand out of the coat, so that his outline is soft. His whiskers are longer ones."
    p, out, flow = skin
    row, column = np.nonzero(seen)
    _, _, q = measure(p, True)
    is_face = (q[:, 2] > 0.1) & (np.abs(q[:, 0]) < 0.14) & (np.abs(q[:, 1]) < 0.16)
    picked = chance.choice(np.nonzero(~is_face)[0], HAIRS, replace=False)
    root, up, lie = p[picked], out[picked], flow[picked]
    aside = np.cross(up, lie)
    long = chance.uniform(0.03, 0.06, HAIRS)[:, None]
    end = root + long * (lie + up * chance.uniform(0.3, 0.6, HAIRS)[:, None] + aside * chance.normal(0, 0.2, HAIRS)[:, None])
    hairs = np.stack([root - aside * 0.0028 - up * 0.004, root + aside * 0.0028 - up * 0.004, end], 1)
    is_turned_away = (np.cross(hairs[:, 1] - hairs[:, 0], hairs[:, 2] - hairs[:, 0]) * up).sum(1) < 0
    hairs[is_turned_away] = hairs[is_turned_away][:, [1, 0, 2]]
    dots = (np.c_[column, row] + 0.5) / PICTURE

    whiskers = []
    for side in (1, -1):
        for number in range(5):
            start = on_head(side * 0.075, -0.085 - 0.01 * number, 0.235)
            far = on_head(side * (0.36 + 0.03 * (number % 2)), -0.03 - 0.05 * number, 0.2 - 0.02 * number)
            thick = TURNED @ A(0, 0.0035 * side, 0)
            whiskers.append([start + thick, start - thick, far])
    points = np.concatenate([hairs.reshape(-1, 3), np.array(whiskers, np.float32).reshape(-1, 3)])
    forward = np.broadcast_to(TURNED @ A(0, 0, 1), (30, 3))
    white = np.broadcast_to(dots[np.argmax(colour.sum(1))], (30, 2))
    faces = np.arange(len(points)).reshape(-1, 3).tolist()
    normals = np.concatenate([np.repeat(up, 3, 0), forward])
    return add("Hairs", points, faces, normals, np.concatenate([np.repeat(dots[picked], 3, 0), white]), material)


def draw_eye(size=128):
    y, x = np.mgrid[0:size, 0:size] / size * 2 - 1
    far, angle = np.hypot(x, y), np.arctan2(y, x)
    iris = np.array([0.6, 0.55, 0.17]) * (1 - 0.35 * far)[..., None]
    iris = iris + np.array([0.22, 0.3, 0.08]) * (smooth(0.2, 0.55, far) * (1 - smooth(0.6, 0.95, far)))[..., None]
    iris *= (1 + 0.13 * np.sin(angle * 41 + 3 * np.sin(angle * 7)))[..., None] * (1 - 0.8 * smooth(0.84, 1, far))[..., None]
    pupil = smooth(1.05, 0.9, np.hypot(x / 0.34, y / 0.74))[..., None]
    return store("eye", np.clip(iris * (1 - pupil) + 0.012 * pupil, 0, 1))


def add_eyes(rings=7, sides=16):
    points, faces, dots = [], [], []
    middle = []
    for eye in EYES:
        ahead = TURNED @ A(0.16 * np.sign(eye[0]), 0, 1)
        ahead /= np.linalg.norm(ahead)
        aside = np.cross(TURNED @ A(0, 1, 0), ahead)
        aside /= np.linalg.norm(aside)
        above, place, first = np.cross(ahead, aside), on_head(*eye), len(points)
        points.append(place + ahead * EYE)
        dots.append((0.5, 0.5))
        for ring in range(1, rings + 1):
            bend = ring / rings * 1.45
            for side in range(sides):
                turn = 2 * np.pi * side / sides
                way = np.cos(turn) * aside + np.sin(turn) * above
                points.append(place + EYE * (np.cos(bend) * ahead + np.sin(bend) * way))
                dots.append(0.5 + 0.49 * np.sin(bend) * np.array([np.cos(turn), np.sin(turn)]))
        middle += [place] * (len(points) - first)
        faces += [(first, first + 1 + k, first + 1 + (k + 1) % sides) for k in range(sides)]
        for ring in range(rings - 1):
            start = first + 1 + ring * sides
            faces += [(start + k, start + sides + k, start + sides + (k + 1) % sides, start + (k + 1) % sides) for k in range(sides)]
    points = np.array(points, np.float32)
    uv = np.array([dots[corner] for face in faces for corner in face])
    return add("Eyes", points, faces, (points - np.array(middle)) / EYE, uv, stuff("Eye", draw_eye(), 0.12))


def add_bones(meshes):
    rig = bpy.data.objects.new("Volvic", bpy.data.armatures.new("Volvic"))
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    bones = rig.data.edit_bones
    for name, (holder, at) in BONES.items():
        bone = bones.new(name)
        bone.head = to_blender(at[None])[0].tolist()
        # Straight up: in three.js, each bone has the axes of the cat.
        bone.tail = (bone.head[0], bone.head[1], bone.head[2] + 0.1)
        bone.parent = bones[holder] if holder else None
    # What a hat hangs on, in the axes of his head.
    hat = bones.new("hat")
    hat.length = 0.1
    swap = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]])
    placed = Matrix((swap @ TURNED).tolist()).to_4x4()
    placed.translation = to_blender(on_head(0, 0.17, -0.01)[None])[0].tolist()
    hat.tail = (0, 0, 0.1)
    hat.matrix = placed
    hat.parent = bones["head"]
    bpy.ops.object.mode_set(mode="OBJECT")
    for mesh in meshes:
        mesh.parent = rig
        mesh.modifiers.new("bones", "ARMATURE").object = rig


bpy.ops.wm.read_factory_settings(use_empty=True)
body, points = make_body()
shown, seen = spread(body, points)
coat, strands, colour, skin = paint(shown, seen)
body.data.materials.append(stuff("Fur", coat, 0.85, strands))
finish(body, points, across(points))
hairs = add_hairs(stuff("Hair", coat, 0.85), seen, colour, skin)
add_bones([body, hairs, add_eyes()])
bpy.ops.export_scene.gltf(
    filepath=str(OUTPUT), export_yup=True, export_image_format="WEBP", export_image_quality=72, export_animations=False, export_skins=True
)
make_lighter(OUTPUT)
print(f"{OUTPUT.name}: {OUTPUT.stat().st_size / 1000:.0f} KB")
