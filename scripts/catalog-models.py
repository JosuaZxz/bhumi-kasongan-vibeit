"""Rebuild the three catalog previews with Blender 5.2 in background mode.

blender -b --factory-startup --python-exit-code 1 -P scripts/catalog-models.py
"""
from math import atan2, cos, hypot, pi, sin, tau
from pathlib import Path

import bpy


OUTPUT = Path(__file__).resolve().parents[1] / "public" / "models"


def activate(obj):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj


def mesh(name, vertices, faces):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def lathe(name, profile):
    # Trace the outside upwards, then the inner wall back down. Round only
    # along the profile so a hand-turned rim stays light enough for mobile.
    for _ in range(2):
        profile = [profile[0]] + [
            (r + (s-r)*t, z + (h-z)*t)
            for (r, z), (s, h) in zip(profile, profile[1:])
            for t in (.25, .75)
        ] + [profile[-1]]
    n = 96
    rings = [(r, z) for r, z in profile if r > .0001]
    vertices = [(r*cos(tau*i/n), r*sin(tau*i/n), z)
                for r, z in rings for i in range(n)]
    faces = [(j*n+i, j*n+(i+1)%n, (j+1)*n+(i+1)%n, (j+1)*n+i)
             for j in range(len(rings)-1) for i in range(n)]
    last = len(vertices)-n
    if profile[0][0] == 0:
        faces.extend([tuple(reversed(range(n))), tuple(range(last, last+n))])
    else:
        faces.extend((last+i, last+(i+1)%n, (i+1)%n, i) for i in range(n))
    return mesh(name, vertices, faces)


def apply(obj, mod):
    activate(obj)
    bpy.ops.object.modifier_apply(modifier=mod.name)


def bevel(obj, width, segments=3):
    mod = obj.modifiers.new("Soft clay edges", "BEVEL")
    mod.width, mod.segments = width, segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = .65
    apply(obj, mod)


def box(pos, dimensions, radius):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    obj = bpy.context.object
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bevel(obj, radius, 6)
    return obj


def cut(obj, cutter):
    mod = obj.modifiers.new("Opening", "BOOLEAN")
    mod.operation, mod.object = "DIFFERENCE", cutter
    mod.solver = "EXACT"
    apply(obj, mod)
    bpy.data.objects.remove(cutter, do_unlink=True)


def anggrek():
    # The foot and vessel share a continuous drainage channel.
    lathe("layer_base_foot", [(.066,0),(.40,0),(.42,.007),(.42,.06),
        (.41,.09),(.39,.105),(.064,.105),(.059,.09),(.059,.01)])
    rings = []
    for i in range(3):
        r, h = .555+.013*i, .66+.06*i
        rings.extend([(r-.006,h-.019),(r+.012,h-.011),(r+.014,h+.003),
                      (r+.009,h+.012),(r+.001,h+.015)])
    lathe("layer_body_planter", [(.061,.098),(.40,.098),(.43,.102),(.44,.13),
        (.53,.55),*rings,(.601,.86),(.609,.918),(.563,.918),
        (.373,.16),(.33,.133),(.066,.133),(.059,.125)])
    lathe("layer_top_rolled_rim", [(.567,.91),(.612,.91),(.668,.93),(.68,.975),
        (.678,1.025),(.652,1.055),(.593,1.06),(.56,1.036),(.55,1.003),(.55,.916)])


def anglo():
    lathe("layer_base_foot", [(0,0),(.55,0),(.60,.018),(.61,.077),
        (.525,.115),(.493,.158),(.44,.158),(.39,.117),(0,.117)])
    body = lathe("layer_body_firebox", [(.392,.115),(.476,.115),(.493,.156),
        (.468,.207),(.455,.42),(.46,.60),(.47,.64),(.491,.645),(.494,.663),
        (.48,.672),(.49,.685),(.513,.688),(.517,.71),(.50,.72),
        (.37,.72),(.37,.67),(.39,.58),(.39,.22),(.402,.14)])
    cut(body, box((0,-.47,.39), (.43,.48,.34), .085))
    bevel(body, .009)
    brazier = lathe("layer_top_brazier", [(0,.71),(.493,.71),(.53,.77),
        (.64,.93),(.698,1.20),(.69,1.29),(.65,1.31),(.56,1.31),
        (.55,1.28),(.51,.948),(.40,.81),(.33,.792),(0,.792)])
    for i in range(7):
        a = i*tau/6
        r = .225 if i else 0
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=.052, depth=.32,
            location=(r*cos(a),r*sin(a),.745))
        cut(brazier, bpy.context.object)
    bevel(brazier, .006)
    for i in range(3):
        a = i*tau/3 + pi/2
        rest = box((.574*cos(a),.574*sin(a),1.31), (.22,.16,.15), .035)
        rest.name = "layer_top_rest_%d" % i
        rest.rotation_euler.z = a


def kuali():
    lathe("layer_base_foot", [(0,0),(.385,0),(.43,.01),(.485,.056),
        (.45,.076),(.38,.09),(0,.09)])
    lathe("layer_body_pot", [(.393,.027),(.45,.025),(.55,.11),(.68,.30),
        (.71,.60),(.65,.79),(.61,.88),(.60,.96),(.66,1.00),(.66,1.035),
        (.61,1.05),(.56,1.03),(.54,.98),(.583,.81),(.647,.61),(.623,.34),
        (.51,.154),(.395,.088),(.38,.06)])
    lathe("layer_top_lid", [(0,1.326),(.18,1.298),(.415,1.22),(.514,1.12),
        (.529,1.005),(.55,1.0),(.56,1.027),(.61,1.044),(.60,1.08),
        (.56,1.09),(.54,1.17),(.45,1.26),(.22,1.34),(.095,1.39),
        (.075,1.43),(.16,1.47),(.15,1.53),(.07,1.55),(0,1.55)])
    for side in (-1,1):
        bpy.ops.mesh.primitive_torus_add(major_segments=64, minor_segments=20,
            major_radius=.16, minor_radius=.044, location=(side*.66,0,.84),
            rotation=(pi/2,-side*.55,0))
        handle = bpy.context.object
        handle.name = "layer_body_handle_%s" % side
        handle.scale = (1.5,.64,1)


def finish(obj, name, offset):
    activate(obj)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    data = obj.data
    data.name = obj.name
    # Booleans and stock primitives may leave an empty UVMap ahead of ours.
    while data.uv_layers:
        data.uv_layers.remove(data.uv_layers[0])
    for p in data.polygons:
        p.use_smooth = True
    uv = data.uv_layers.new(name="Clay")
    colors = data.color_attributes.new(name="Kiln", type="FLOAT_COLOR", domain="POINT")
    for v in data.vertices:
        x,y,z = v.co
        radial = hypot(x,y)
        inside = v.normal.x*x + v.normal.y*y < -.06
        shade = .95 if not inside else .56
        if name == "anglo" and z < .82 and radial < .412:
            shade = .14
        elif name == "anggrek" and inside:
            shade = .27 + .55*z
        elif name == "kuali" and inside and z < 1.01:
            shade = .32
        colors.data[v.index].color = (shade,shade,shade,1)
        v.co.z -= offset
    for p in data.polygons:
        coords = [data.vertices[i].co for i in p.vertices]
        us = [atan2(v.x,-v.y)/tau+.5 for v in coords]
        for loop, v, u in zip(p.loop_indices, coords, us):
            if max(us)-min(us)>.5 and u<.5:
                u += 1
            uv.data[loop].uv = (u,v.z*.47+.5)
    data.update()
    assert len(data.polygons) > 0 and not data.validate(), obj.name


for build, offset in [(anggrek,.53), (anglo,.6925), (kuali,.775)]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    build()
    name = build.__name__
    for obj in list(bpy.context.scene.objects):
        finish(obj, name, offset)
    bpy.ops.export_scene.gltf(filepath=str(OUTPUT / (name+".glb")), export_format="GLB",
        export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7,
        export_vertex_color="ACTIVE", export_materials="NONE")
