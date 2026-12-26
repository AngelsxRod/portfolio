"""Escenas 3D del sitio, hechas con las piezas del logo de Kaled.

Uso (Python 3.13 con `bpy` 5.3 y Pillow instalados en un entorno aparte):
    python escenas.py SALIDA [--borrador] [--muestras=N] [escena ...]

Cada escena sale como WebP con fondo transparente para apoyarse en cualquier
color de la marca. Con --borrador sale rápido y en pequeño. Las escenas
`inicio-*` son las capas de `inicio`, para animar la K en la portada.
"""

import math
import os
import random
import sys

import bpy
from mathutils import Matrix, Vector
from PIL import Image, ImageChops

PALETTE = {
    "ink": "#24272b",
    "graphite": "#3a3e45",
    "steel": "#a9b0bc",
    "white": "#f4f6fa",
    "blue": "#2f55ff",
    "sky": "#7e97ff",
    "deep": "#1c36b8",
    "pale": "#cdd7ff",
}


def linear(hex_color):
    values = [int(hex_color[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return [
        c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in values
    ] + [1]


def material(name):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = linear(PALETTE[name])
    bsdf.inputs["Roughness"].default_value = 0.42
    bsdf.inputs["Coat Weight"].default_value = 0.12
    bsdf.inputs["Coat Roughness"].default_value = 0.2
    return mat


def finish(obj, mat, bevel):
    obj.data.materials.append(material(mat))
    if bevel:
        mod = obj.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 4
        mod.limit_method = "ANGLE"
    for face in obj.data.polygons:
        face.use_smooth = True
    obj.modifiers.new("normals", "WEIGHTED_NORMAL")
    return obj


class Group:
    """Origen local: coloca y gira varias piezas juntas."""

    def __init__(self, at=(0, 0, 0), turn=0.0, tilt=0.0, scale=1.0, lean=0.0):
        self.root = bpy.data.objects.new("group", None)
        bpy.context.collection.objects.link(self.root)
        self.root.location = at
        self.root.rotation_euler = (
            math.radians(tilt),
            math.radians(lean),
            math.radians(turn),
        )
        self.root.scale = (scale,) * 3

    def _add(self, obj):
        obj.parent = self.root
        return obj

    def box(self, size, at, mat, bevel=0.04):
        """`at` es el centro de la base."""
        bpy.ops.mesh.primitive_cube_add(size=1)
        obj = bpy.context.object
        obj.data.transform(
            Matrix.Diagonal((*size, 1))
        )
        obj.location = (at[0], at[1], at[2] + size[2] / 2)
        return self._add(finish(obj, mat, min(bevel, min(size) * 0.45)))

    def prism(self, points, depth, at, mat, bevel=0.04, flat=False):
        """Silueta en XZ con grosor en Y; `flat` la acuesta en el suelo."""
        n = len(points)
        half = depth / 2
        verts = [(x, -half, z) for x, z in points] + [(x, half, z) for x, z in points]
        faces = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))]
        faces += [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
        mesh = bpy.data.meshes.new("prism")
        mesh.from_pydata(verts, [], faces)
        obj = bpy.data.objects.new("prism", mesh)
        bpy.context.collection.objects.link(obj)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.mesh.normals_make_consistent(inside=False)
        bpy.ops.object.mode_set(mode="OBJECT")
        obj.location = at
        if flat:
            obj.rotation_euler = (-math.pi / 2, 0, 0)
        return self._add(finish(obj, mat, bevel))

    def quarter(self, r, depth, at, corner, mat, bevel=0.04, flat=False):
        """Cuarto de círculo; `at` es el ángulo recto y `corner` dónde está."""
        sx = 1 if corner[1] == "l" else -1
        sz = -1 if corner[0] == "t" else 1
        points = [(0, 0)] + [
            (
                sx * r * math.cos(a * math.pi / 2 / 40),
                sz * r * math.sin(a * math.pi / 2 / 40),
            )
            for a in range(41)
        ]
        return self.prism(points, depth, at, mat, bevel, flat)

    def cylinder(self, r, depth, at, mat, axis="z", bevel=0.03):
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, vertices=96)
        obj = bpy.context.object
        obj.location = at
        if axis == "y":
            obj.rotation_euler = (math.pi / 2, 0, 0)
        elif axis == "x":
            obj.rotation_euler = (0, math.pi / 2, 0)
        return self._add(finish(obj, mat, bevel))

    def sphere(self, r, at, mat):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=64, ring_count=32)
        obj = bpy.context.object
        obj.location = at
        return self._add(finish(obj, mat, 0))

    def torus(self, r, thick, at, mat, axis="y"):
        bpy.ops.mesh.primitive_torus_add(
            major_radius=r, minor_radius=thick, major_segments=96, minor_segments=24
        )
        obj = bpy.context.object
        obj.location = at
        if axis == "y":
            obj.rotation_euler = (math.pi / 2, 0, 0)
        return self._add(finish(obj, mat, 0))

    def tube(self, points, r, mat):
        curve = bpy.data.curves.new("tube", "CURVE")
        curve.dimensions = "3D"
        curve.bevel_depth = r
        curve.bevel_resolution = 8
        curve.use_fill_caps = True
        spline = curve.splines.new("BEZIER")
        spline.bezier_points.add(len(points) - 1)
        for bez, co in zip(spline.bezier_points, points):
            bez.co = co
            bez.handle_left_type = bez.handle_right_type = "AUTO"
        obj = bpy.data.objects.new("tube", curve)
        bpy.context.collection.objects.link(obj)
        curve.materials.append(material(mat))
        return self._add(obj)


# --- Objetos -------------------------------------------------------------


def logo(at, height, depth=0.55, base="white", accent="blue", turn=0):
    s = height / 52
    g = Group(at, turn)
    g.box((18 * s, depth, 52 * s), (-14 * s, 0, 0), base, 0.05)
    g.quarter(24 * s, depth, (-1 * s, 0, 0), "bl", base, 0.05)
    g.quarter(24 * s, depth, (-1 * s, 0, 52 * s), "tl", accent, 0.05)
    return g


def window(at, w=3.4, h=2.3, turn=0, tilt=0, body="white", accent="blue", art="sky"):
    """Ventana de navegador con bloques de contenido en relieve."""
    g = Group(at, turn, tilt)
    t = 0.18
    f = -t / 2
    g.box((w, t, h), (0, 0, 0), body, 0.07)
    g.box((w, t + 0.05, 0.3), (0, 0, h - 0.3), "ink", 0.07)
    for i, color in enumerate(("blue", "sky", "white")):
        g.sphere(0.055, (-w / 2 + 0.2 + i * 0.18, f - 0.04, h - 0.15), color)
    left = -w / 2 + 0.25
    g.box((w * 0.4, 0.09, 0.17), (left + w * 0.2, f - 0.02, h - 0.8), "ink", 0.03)
    g.box((w * 0.3, 0.09, 0.17), (left + w * 0.15, f - 0.02, h - 1.08), "ink", 0.03)
    g.box((w * 0.36, 0.06, 0.07), (left + w * 0.18, f - 0.02, h - 1.32), "steel", 0.02)
    g.box((w * 0.28, 0.06, 0.07), (left + w * 0.14, f - 0.02, h - 1.48), "steel", 0.02)
    g.box((w * 0.24, 0.14, 0.26), (left + w * 0.12, f - 0.04, h - 1.95), accent, 0.05)
    r = min(w * 0.36, h - 0.75)
    g.box((r, 0.08, r), (w / 2 - 0.22 - r / 2, f - 0.01, 0.22), "pale", 0.03)
    g.quarter(r * 0.86, 0.2, (w / 2 - 0.22 - r * 0.93, f - 0.07, 0.22 + r * 0.93), "tl", art, 0.03)
    return g


def phone(at, turn=0, tilt=0, screen="blue", scale=1.0):
    g = Group(at, turn, tilt, scale)
    g.box((0.98, 0.16, 1.95), (0, 0, 0), "ink", 0.075)
    g.box((0.86, 0.03, 1.78), (0, -0.08, 0.085), screen, 0.015)
    g.quarter(0.56, 0.08, (-0.32, -0.12, 1.66), "tl", "white", 0.02)
    g.box((0.62, 0.06, 0.09), (0, -0.11, 0.86), "white", 0.02)
    g.box((0.42, 0.06, 0.09), (-0.1, -0.11, 0.7), "white", 0.02)
    g.box((0.64, 0.1, 0.24), (0, -0.12, 0.26), "ink", 0.05)
    return g


def contact_card(at, body="white", face="blue", turn=0, tilt=0, scale=1.0):
    g = Group(at, turn, tilt, scale)
    g.box((1.75, 0.1, 1.1), (0, 0, 0), body, 0.045)
    ink = "white" if body in ("blue", "ink", "deep") else "ink"
    g.cylinder(0.17, 0.1, (-0.5, -0.07, 0.75), face, "y")
    g.quarter(0.3, 0.1, (-0.5, -0.07, 0.2), "br", face, 0.02)
    g.quarter(0.3, 0.1, (-0.5, -0.07, 0.2), "bl", face, 0.02)
    g.box((0.75, 0.07, 0.12), (0.3, -0.05, 0.7), ink, 0.03)
    g.box((0.6, 0.06, 0.07), (0.225, -0.05, 0.48), "steel", 0.02)
    g.box((0.46, 0.06, 0.07), (0.155, -0.05, 0.3), "steel", 0.02)
    return g


def envelope(at, turn=0, tilt=0, body="white", flap="blue", scale=1.0):
    g = Group(at, turn, tilt, scale)
    g.box((2.6, 0.26, 1.7), (0, 0, 0), body, 0.07)
    g.prism([(-1.24, 1.66), (1.24, 1.66), (0.12, 0.72), (-0.12, 0.72)], 0.12, (0, -0.15, 0), flap, 0.04)
    g.cylinder(0.2, 0.12, (0, -0.25, 0.84), "ink", "y", 0.03)
    return g


def bubble(at, turn=0, body="blue", scale=1.0, dots="white"):
    g = Group(at, turn, 0, scale)
    g.box((1.7, 0.3, 1.05), (0, 0, 0.35), body, 0.14)
    g.quarter(0.5, 0.3, (-0.55, 0, 0.42), "tl", body, 0.05)
    for i in range(3):
        g.sphere(0.12, (-0.42 + i * 0.42, -0.15, 0.88), dots)
    return g


def volcano(at, height, mat, cap="pale", scale=1.0, smoke=False):
    """Cono con cumbre clara y, si está activo, con humo."""
    g = Group(at, 0, 0, scale)
    r = height * 0.98
    cut = 0.74
    top = 0.06 * height
    mid = r + (top - r) * cut
    for z0, z1, r0, r1, m in (
        (0, height * cut, r, mid, mat),
        (height * cut, height, mid, top, cap),
    ):
        bpy.ops.mesh.primitive_cone_add(radius1=r0, radius2=r1, depth=z1 - z0, vertices=128)
        obj = bpy.context.object
        obj.location = (0, 0, (z0 + z1) / 2)
        g._add(finish(obj, m, 0.02))
    if smoke:
        for x, y, z, size in ((0.02, 0, 1.05, 0.07), (0.1, 0.02, 1.15, 0.1), (0.24, 0, 1.24, 0.13), (0.42, 0.03, 1.29, 0.1)):
            g.sphere(size * height, (x * height, y * height, z * height), "white")
    return g


def plant(at, scale=1.0):
    g = Group(at, 0, 0, scale)
    g.cylinder(0.34, 0.5, (0, 0, 0.25), "white")
    g.cylinder(0.28, 0.04, (0, 0, 0.5), "ink")
    random.seed(4)
    for i in range(7):
        a = i * 2 * math.pi / 7 + 0.3
        leaf = Group((0, 0, 0.5), math.degrees(a), 0, 1, 0)
        leaf.root.parent = g.root
        leaf.root.rotation_euler = (0, math.radians(18 + 14 * (i % 3)), a)
        leaf.quarter(0.62 + 0.12 * (i % 2), 0.05, (0, 0, 0), "bl", ("blue", "sky", "deep")[i % 3], 0.02)
    return g


def mug(at, mat="blue", turn=0):
    g = Group(at, turn)
    g.cylinder(0.26, 0.5, (0, 0, 0.25), mat, bevel=0.04)
    g.cylinder(0.21, 0.02, (0, 0, 0.5), "ink", bevel=0.005)
    g.torus(0.15, 0.04, (0.3, 0, 0.26), mat)
    return g


# --- Escenas -------------------------------------------------------------


INICIO = dict(size=(1600, 1200), target=(1.25, 0.4, 1.65), distance=22, turn=-14, height=15)


def inicio():
    inicio_fondo()
    logo((0.1, 0.5, 0), 3.7, 0.8)
    inicio_frente()
    return INICIO


def inicio_fondo():
    window((-2.0, 1.4, 0), 2.6, 1.95, turn=14)
    volcano((3.2, 2.6, 0), 2.2, "deep", "sky", smoke=True)
    return INICIO


def inicio_frente():
    phone((2.15, -0.35, 0), turn=-16, scale=0.95)
    contact_card((-1.55, -0.85, 0), "blue", "white", turn=12, tilt=-10, scale=0.85)
    g = Group((0.85, -1.15, 0))
    g.sphere(0.27, (0, 0, 0.27), "blue")
    g.sphere(0.15, (0.52, 0.1, 0.15), "white")
    g.quarter(0.5, 0.3, (-0.85, 0.05, 0), "bl", "sky")
    return dict(INICIO, shadows=False)


def inicio_pieza(index):
    """Una sola pieza de la K: 0 barra, 1 cuarto de abajo, 2 cuarto azul."""

    def scene():
        pieces = logo((0.1, 0.5, 0), 3.7, 0.8).root.children
        for i, piece in enumerate(pieces):
            piece.hide_render = i != index
        return dict(INICIO, shadows=False)

    return scene


def web():
    window((-0.35, 0.6, 0), 4.0, 2.7, turn=10)
    phone((1.95, -0.6, 0), turn=-14, scale=1.0)
    g = Group((-1.5, -0.75, 0))
    g.quarter(0.7, 0.4, (0, 0, 0), "bl", "blue")
    g.sphere(0.2, (0.98, -0.1, 0.2), "sky")
    return dict(target=(0.2, 0, 1.2), distance=14)


def crm():
    """Tarjetas de clientes ordenadas en un mismo cajón."""
    g = Group((0, 0, 0))
    g.box((2.7, 2.9, 0.18), (0, 0, 0), "ink", 0.06)
    g.box((2.7, 0.16, 0.62), (0, -1.45, 0), "ink", 0.06)
    g.box((0.9, 0.1, 0.24), (0, -1.55, 0.2), "sky", 0.04)
    g.box((2.7, 0.16, 0.9), (0, 1.45, 0), "ink", 0.06)
    for i, (body, face, x) in enumerate(
        (("white", "blue", 0), ("sky", "ink", 0.12), ("white", "deep", -0.1), ("ink", "sky", 0.08), ("pale", "blue", -0.05))
    ):
        contact_card((x, -1.05 + i * 0.5, 0.2 + i * 0.27), body, face, tilt=-9, scale=1.3)
    bubble((1.95, -1.5, 0), turn=-12, body="white", scale=0.8, dots="blue")
    return dict(target=(0.25, -0.1, 1.15), distance=14, turn=-20)


def automatizacion():
    """Una cinta lleva piezas sueltas y las entrega ordenadas."""
    g = Group((0, 0, 0))
    g.box((5.4, 1.15, 0.3), (0, 0, 0.45), "ink", 0.12)
    for x in (-2.0, 0, 2.0):
        g.box((0.22, 0.95, 0.5), (x, 0, 0), "steel", 0.04)
    for i in range(9):
        g.cylinder(0.09, 0.1, (-2.4 + i * 0.6, -0.58, 0.6), "steel", "y", 0.02)
    g.box((1.35, 1.6, 0.42), (0, 0, 1.95), "blue", 0.08)
    g.box((0.24, 1.6, 1.95), (-0.56, 0, 0), "blue", 0.08)
    g.box((0.24, 1.6, 1.95), (0.56, 0, 0), "blue", 0.08)
    g.quarter(0.32, 0.12, (-0.16, -0.82, 2.0), "bl", "white", 0.02)
    g.sphere(0.24, (-2.3, 0.05, 0.99), "sky")
    g.quarter(0.46, 0.4, (-1.75, 0, 0.76), "bl", "white")
    g.sphere(0.17, (-1.0, 0.1, 0.92), "white")
    for i, m in enumerate(("white", "blue", "sky")):
        g.box((0.5, 0.5, 0.3), (1.15, 0, 0.75 + i * 0.31), m, 0.04)
    for i, m in enumerate(("blue", "white")):
        g.box((0.5, 0.5, 0.3), (1.95, 0, 0.75 + i * 0.31), m, 0.04)
    return dict(target=(0, 0, 1.05), distance=15, turn=-24, height=20)


def sistema():
    """Módulos que encajan en un mueble a la medida."""
    g = Group((0, 0, 0))
    w, h, d = 3.6, 3.0, 1.0
    g.box((w, d, 0.14), (0, 0, 0), "ink", 0.04)
    g.box((w, d, 0.14), (0, 0, h - 0.14), "ink", 0.04)
    g.box((0.14, d, h), (-w / 2 + 0.07, 0, 0), "ink", 0.04)
    g.box((0.14, d, h), (w / 2 - 0.07, 0, 0), "ink", 0.04)
    g.box((w, 0.06, h), (0, d / 2, 0), "graphite", 0.02)
    g.box((0.12, d, h), (0.1, 0, 0), "ink", 0.03)
    g.box((w / 2, d, 0.12), (-0.85, 0, 1.62), "ink", 0.03)
    g.box((w / 2, d, 0.12), (0.95, 0, 0.98), "ink", 0.03)
    f = -d / 2
    g.box((1.52, 0.9, 0.66), (0.95, -0.28, 0.2), "blue", 0.05)
    g.cylinder(0.08, 0.12, (0.95, f - 0.27, 0.53), "white", "y")
    g.box((1.52, 0.9, 1.3), (-0.84, 0.0, 0.2), "white", 0.05)
    for i, k in enumerate((0.4, 0.7, 0.98)):
        g.box((0.24, 0.1, k), (-1.3 + i * 0.45, f + 0.03, 0.32), ("sky", "blue", "deep")[i], 0.03)
    g.quarter(0.95, 0.6, (-1.45, -0.1, 1.76), "bl", "sky")
    g.sphere(0.23, (-0.3, -0.15, 1.98), "white")
    for i, m in enumerate(("white", "blue", "pale", "white", "sky")):
        g.box((0.2, 0.7, 1.15 + 0.12 * (i % 3)), (0.36 + i * 0.23, 0, 1.12), m, 0.03)
    g.quarter(0.62, 0.5, (-1.35, 0, h), "bl", "blue")
    plant((1.1, 0, h), 0.8)
    e = Group((2.35, -0.95, 0), -18)
    e.box((0.75, 0.75, 0.6), (0, 0, 0), "blue", 0.05)
    e.quarter(0.6, 0.6, (-0.3, 0, 0.62), "bl", "white")
    return dict(target=(0.2, 0, 1.6), distance=17, turn=-18)


def proceso():
    """Cuatro escalones; en el último, la pieza terminada."""
    g = Group((0, 0, 0))
    for i, m in enumerate(("pale", "sky", "blue", "ink")):
        g.box((1.3, 1.6, 0.55 * (i + 1)), (-2.1 + i * 1.36, 0, 0), m, 0.05)
    bubble((-2.1, 0, 0.56), scale=0.55, body="blue")
    p = Group((-0.74, 0, 1.1), 0, 0, 0.75)
    p.box((1.0, 0.1, 1.25), (0, 0, 0), "white", 0.04)
    for i, k in enumerate((0.6, 0.72, 0.5)):
        p.box((k, 0.06, 0.09), (-0.36 + k / 2, -0.05, 0.92 - i * 0.22), "ink" if i == 0 else "steel", 0.02)
    p.quarter(0.24, 0.08, (0.36, -0.06, 0.12), "br", "blue", 0.02)
    b = Group((0.62, 0, 1.65))
    b.box((0.28, 0.4, 0.72), (-0.22, 0, 0), "white", 0.03)
    b.quarter(0.33, 0.4, (0.0, 0, 0), "bl", "white", 0.03)
    b.quarter(0.3, 0.4, (0.3, -0.62, 0.0), "br", "sky", 0.03)
    logo((1.98, 0, 2.2), 1.35, 0.5, "white", "blue")
    return dict(target=(0, 0, 1.6), distance=16, turn=-22, height=18)


def escritorio():
    """La mesa de Kaled, con los volcanes de Guatemala detrás."""
    g = Group((0, 0, 0))
    volcano((-2.3, 3.6, 0), 2.7, "blue", smoke=True)
    volcano((0.9, 4.5, 0), 3.5, "deep", "sky")
    volcano((3.1, 3.9, 0), 2.1, "sky")
    g.box((6.2, 2.5, 0.2), (0, 0, 0), "white", 0.08)
    lap = Group((-0.1, 0.05, 0.2), 8)
    lap.box((2.3, 1.45, 0.1), (0, 0, 0), "steel", 0.045)
    for r in range(4):
        for c in range(10):
            lap.box((0.17, 0.17, 0.03), (-0.9 + c * 0.2, 0.38 - r * 0.2, 0.095), "ink", 0.01)
    lap.box((0.6, 0.32, 0.015), (0, -0.52, 0.095), "graphite", 0.005)
    scr = Group((0, 0.74, 0.08), 0, -14)
    scr.root.parent = lap.root
    scr.box((2.3, 0.08, 1.5), (0, 0, 0), "ink", 0.035)
    scr.box((2.14, 0.02, 1.34), (0, -0.04, 0.08), "pale", 0.005)
    scr.box((0.34, 0.05, 0.96), (-0.36, -0.06, 0.27), "ink", 0.01)
    scr.quarter(0.45, 0.05, (-0.12, -0.06, 0.27), "bl", "ink", 0.01)
    scr.quarter(0.45, 0.05, (-0.12, -0.06, 1.23), "tl", "blue", 0.01)
    mug((1.75, -0.35, 0.2), "blue", -30)
    plant((-2.35, 0.35, 0.2), 1.15)
    n = Group((-1.85, -0.75, 0.2), 14)
    n.box((0.95, 0.68, 0.09), (0, 0, 0), "ink", 0.03)
    n.box((0.07, 0.69, 0.1), (0.33, 0, 0), "blue", 0.02)
    n.cylinder(0.035, 0.9, (0.0, 0.0, 0.13), "sky", "x", 0.01)
    b = Group((2.45, 0.45, 0.2))
    for i, m in enumerate(("ink", "blue", "white", "sky")):
        b.box((0.95 - i * 0.05, 0.66, 0.15), (0, 0, i * 0.155), m, 0.03)
    b.sphere(0.2, (0.05, 0, 0.82), "white")
    return dict(size=(1600, 1200), target=(0.2, 0.6, 1.45), distance=23.5, turn=-10, height=17)


def contacto():
    envelope((-0.55, 0.35, 0), turn=12, tilt=-8, scale=1.15)
    bubble((1.55, -0.35, 0), turn=-14, scale=1.05)
    bubble((0.95, 0.85, 1.35), turn=-6, body="ink", scale=0.75, dots="sky")
    g = Group((-1.6, -0.95, 0))
    g.sphere(0.2, (0, 0, 0.2), "sky")
    g.quarter(0.45, 0.3, (0.45, 0, 0), "bl", "white")
    return dict(target=(0.2, 0, 1.15), distance=14.8)


def servicios():
    """Un pedestal por servicio, con el volcán detrás."""
    volcano((1.2, 4.2, 0), 3.1, "deep", "sky", smoke=True)
    volcano((-2.3, 3.8, 0), 2.1, "sky")
    g = Group((0, 0, 0))
    g.box((1.5, 1.4, 1.5), (-2.4, 0.2, 0), "graphite", 0.06)
    window((-2.4, 0.2, 1.5), 1.35, 1.25, turn=8)
    g.box((1.5, 1.4, 0.7), (-0.8, -0.1, 0), "blue", 0.06)
    contact_card((-0.8, 0.15, 0.7), "white", "blue", tilt=-9, scale=0.75)
    contact_card((-0.75, -0.25, 0.7), "sky", "ink", tilt=-9, scale=0.75)
    g.box((1.5, 1.4, 1.1), (0.8, 0.0, 0), "pale", 0.06)
    for i, m in enumerate(("white", "blue", "sky")):
        g.box((0.62, 0.62, 0.32), (0.62, 0, 1.1 + i * 0.33), m, 0.04)
    g.sphere(0.2, (1.22, -0.25, 1.3), "blue")
    g.box((1.5, 1.4, 0.45), (2.4, -0.3, 0), "white", 0.06)
    logo((2.4, -0.3, 0.45), 1.35, 0.5, "ink", "blue")
    return dict(size=(1600, 1200), target=(0.35, 0.6, 1.5), distance=23, turn=-16, height=16)


def trabajos():
    """Sitios terminados, expuestos frente a los volcanes."""
    volcano((2.4, 4.4, 0), 3.0, "deep", "sky")
    volcano((-2.6, 4.6, 0), 2.6, "blue", smoke=True)
    window((-1.75, 0.9, 0), 3.0, 2.25, turn=20, accent="deep", art="blue")
    window((1.55, 0.7, 0), 2.9, 2.0, turn=-10, body="pale", accent="ink", art="deep")
    phone((0.1, -0.75, 0), turn=6, scale=0.95)
    g = Group((0, 0, 0))
    g.quarter(0.55, 0.35, (-1.75, -0.95, 0), "bl", "white")
    g.sphere(0.24, (-0.85, -1.0, 0.24), "blue")
    g.sphere(0.15, (1.35, -1.0, 0.15), "white")
    g.quarter(0.5, 0.35, (1.75, -0.8, 0), "bl", "sky")
    return dict(size=(1600, 1200), target=(0.35, 0.6, 1.45), distance=24, turn=-12, height=15)


def cordillera():
    """Panorámica para el cierre: ocupa todo el ancho de la página."""
    volcano((-9.2, 5.0, 0), 3.0, "blue", "sky")
    volcano((-5.6, 7.5, 0), 4.3, "ink", "pale")
    volcano((-1.6, 5.2, 0), 2.7, "sky", "white")
    volcano((2.3, 7.5, 0), 3.7, "ink", "pale", smoke=True)
    volcano((5.6, 5.4, 0), 3.0, "blue", "sky")
    volcano((9.4, 7.0, 0), 4.2, "ink", "pale")
    logo((-3.8, 1.6, 0), 1.9, 0.5, "white", "blue", turn=10)
    envelope((3.9, 1.4, 0), turn=-10, tilt=-8, scale=0.85)
    bubble((6.0, 1.0, 0), turn=-14, scale=0.75, body="white", dots="blue")
    g = Group((1.7, 0.9, 0))
    g.sphere(0.24, (0, 0, 0.24), "sky")
    g.quarter(0.55, 0.35, (-0.9, 0.1, 0), "bl", "white")
    return dict(size=(2400, 1000), target=(0, 3, 2.35), distance=44, turn=0, height=9)


def suelto():
    """La K desarmada, para las páginas de error."""
    a = Group((-1.5, 0.6, 0), 24)
    a.box((2.9, 0.6, 1.0), (0, 0, 0), "white", 0.05)
    b = Group((0.75, -0.5, 0), -18)
    b.quarter(1.35, 0.6, (0, 0, 0), "bl", "white", 0.05)
    c = Group((0.35, 1.35, 0.02), -32, 0, 1, 0)
    c.quarter(1.35, 0.6, (0, 0, 0), "bl", "blue", 0.05)
    Group((-1.25, -0.85, 0)).sphere(0.24, (0, 0, 0.24), "sky")
    phone((-1.7, 0.75, 1.0), turn=20, tilt=-12, scale=0.8)
    return dict(target=(0.1, 0.3, 0.85), distance=14)


SCENES = {
    f.__name__: f
    for f in (inicio, web, crm, automatizacion, sistema, proceso, escritorio, contacto, suelto, servicios, trabajos, cordillera)
}
SCENES |= {
    "inicio-fondo": inicio_fondo,
    "inicio-barra": inicio_pieza(0),
    "inicio-base": inicio_pieza(1),
    "inicio-azul": inicio_pieza(2),
    "inicio-frente": inicio_frente,
}


# --- Cámara, luz y salida ------------------------------------------------


def area(at, target, size, power, color=(1, 1, 1)):
    light = bpy.data.lights.new("area", "AREA")
    light.size = size
    light.energy = power
    light.color = color
    obj = bpy.data.objects.new("area", light)
    bpy.context.collection.objects.link(obj)
    obj.location = at
    obj.rotation_euler = (Vector(target) - Vector(at)).to_track_quat("-Z", "Y").to_euler()


def export(png, webp):
    """Difumina las sombras en los bordes para que no se note el recorte."""
    image = Image.open(png)
    width, height = image.size
    margin = width // 9
    ramp = lambda n: [min(1, min(i, n - 1 - i) / margin) for i in range(n)]
    smooth = lambda v: v * v * (3 - 2 * v)
    row = Image.new("L", (width, 1))
    row.putdata([round(255 * smooth(v)) for v in ramp(width)])
    column = Image.new("L", (1, height))
    column.putdata([round(255 * smooth(v)) for v in ramp(height)])
    fade = ImageChops.multiply(row.resize(image.size), column.resize(image.size))
    # Solo afecta a las sombras: las piezas son opacas.
    alpha = image.getchannel("A")
    soft = ImageChops.multiply(alpha, fade)
    image.putalpha(Image.composite(alpha, soft, alpha.point(lambda a: 255 if a > 250 else 0)))
    image.save(webp, quality=84, method=6)


def render(name, out, draft, samples):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    spec = SCENES[name]()
    target = spec["target"]
    distance = spec["distance"]
    turn = math.radians(spec.get("turn", -16))
    lift = math.radians(spec.get("height", 17))

    camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
    scene.collection.objects.link(camera)
    camera.location = (
        target[0] + distance * math.cos(lift) * math.sin(-turn),
        target[1] - distance * math.cos(lift) * math.cos(turn),
        target[2] + distance * math.sin(lift),
    )
    camera.rotation_euler = (Vector(target) - camera.location).to_track_quat("-Z", "Y").to_euler()
    camera.data.lens = spec.get("lens", 85)
    scene.camera = camera

    bpy.ops.mesh.primitive_plane_add(size=80)
    floor = bpy.context.object
    # Sin sombras, el suelo solo ilumina: la capa se apoya sobre otra.
    floor.is_shadow_catcher = spec.get("shadows", True)
    floor.visible_camera = floor.is_shadow_catcher

    area((-6, -6, 9), target, 5, 820)
    area((8, -4, 5), target, 6, 260, (0.86, 0.9, 1))
    area((2, 9, 8), target, 5, 480, (0.8, 0.86, 1))
    world = bpy.data.worlds.new("world")
    scene.world = world
    world.use_nodes = True
    background = world.node_tree.nodes.get("Background")
    background.inputs[0].default_value = (0.86, 0.9, 1, 1)
    background.inputs[1].default_value = 0.38

    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    backend = "METAL" if sys.platform == "darwin" else "OPTIX"
    prefs.compute_device_type = backend
    prefs.get_devices()
    for device in prefs.devices:
        device.use = device.type == backend
    scene.cycles.device = "GPU"
    scene.cycles.samples = 48 if draft else samples
    scene.cycles.use_denoising = True
    scene.render.film_transparent = True
    scene.view_settings.view_transform = "Standard"
    width, height = spec.get("size", (1200, 1000))
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 45 if draft else 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    png = os.path.join(out, f"{name}.png")
    scene.render.filepath = png
    bpy.ops.render.render(write_still=True)
    if not draft:
        export(png, os.path.join(out, f"{name}.webp"))


if __name__ == "__main__":
    out, *rest = sys.argv[1:]
    out = os.path.abspath(out)
    os.makedirs(out, exist_ok=True)
    draft = "--borrador" in rest
    samples = next((int(r.split("=")[1]) for r in rest if r.startswith("--muestras=")), 512)
    for scene_name in [r for r in rest if not r.startswith("--")] or SCENES:
        render(scene_name, out, draft, samples)
