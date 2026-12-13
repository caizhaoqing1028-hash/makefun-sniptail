"""Offline cloud sea for Sniptail. Run with Blender in background mode.

blender -b --factory-startup --python art/render.py -- game/art/clouds.jpg 1536 56
The rock faces, grass, ledges and maze are generated in the browser.
"""
import math
import os
import sys
import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
dest, width, samples = os.path.abspath(argv[0]), int(argv[1]), int(argv[2])
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
prefs = bpy.context.preferences.addons["cycles"].preferences
try:
    prefs.compute_device_type = "OPTIX"
    prefs.refresh_devices()
    for dev in prefs.devices:
        dev.use = dev.type == "OPTIX"
    if any(d.use for d in prefs.devices):
        scene.cycles.device = "GPU"
except (TypeError, RuntimeError):
    pass
scene.cycles.samples = samples
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 4
scene.cycles.volume_bounces = 3
scene.cycles.volume_step_rate = .065
scene.cycles.volume_max_steps = 2200
scene.render.resolution_percentage = 100
scene.render.resolution_x = width
scene.render.resolution_y = round(width * 9/16)
scene.render.image_settings.file_format = 'JPEG'
scene.render.image_settings.quality = 96
scene.render.filepath = dest
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.view_settings.exposure = 0.68

def node(kind):
    return nodes.new("ShaderNode" + kind)

def connect(value, into):
    if isinstance(value, (float, int, tuple)):
        into.default_value = value
    else:
        links.new(value, into)

def math_node(op, a, b=0):
    unit = node("Math")
    unit.operation = op
    connect(a, unit.inputs[0])
    connect(b, unit.inputs[1])
    return unit.outputs[0]

def noise(coords, scale, detail, roughness):
    unit = node("TexNoise")
    unit.noise_dimensions = "3D"
    connect(coords, unit.inputs["Vector"])
    unit.inputs["Scale"].default_value = scale
    unit.inputs["Detail"].default_value = detail
    unit.inputs["Roughness"].default_value = roughness
    return unit.outputs["Fac"]

def altitude(coords):
    separate = node("SeparateXYZ")
    connect(coords,separate.inputs[0])
    return separate.outputs["Z"]

world = bpy.data.worlds.new("High summer")
scene.world = world
world.use_nodes = True
nodes,links = world.node_tree.nodes,world.node_tree.links
nodes.clear()
sky = node("ValToRGB")
connect(math_node("ABSOLUTE", altitude(node("TexCoord").outputs["Generated"])),sky.inputs[0])
elements = sky.color_ramp.elements
elements[0].color = (1.16,1.28,1.55,1)
elements[1].color = (.048,.18,.44,1)
elements[1].position = .7
elements.new(.12).color = (.104,.435,1.05,1)
elements.new(.03).color = (1.19,1.27,1.42,1)
light = node("Background")
connect(sky.outputs[0],light.inputs[0])
light.inputs[1].default_value = 1.02
connect(light.outputs[0],node("OutputWorld").inputs["Surface"])

bpy.ops.object.camera_add(location=(0,-9,13))
camera = scene.camera = bpy.context.object
camera.rotation_euler = Vector((0,1,-.16)).to_track_quat('-Z','Y').to_euler()
camera.data.lens = 26
camera.data.clip_end = 700
bpy.ops.object.light_add(type='SUN')
sun = bpy.context.object
sun.rotation_euler = Vector((.6,-.27,-.75)).to_track_quat('-Z','Y').to_euler()
sun.data.energy = 7
sun.data.color = (1,.874,.666)
sun.data.angle = .105

bpy.ops.mesh.primitive_cube_add(location=(0,90,-5))
bank = bpy.context.object
bank.name = 'Cumulus bank'
bank.scale = (162,94,20)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
mist = bpy.data.materials.new('Sunlit water droplets')
mist.use_nodes = True
bank.data.materials.append(mist)
nodes,links = mist.node_tree.nodes,mist.node_tree.links
nodes.clear()
P = node("NewGeometry").outputs["Position"]
rolling = math_node("MULTIPLY",noise(P,.071,5,.51),.81)
wisps = math_node("MULTIPLY",noise(P,.38,4,.59),.19)
height = math_node("ABSOLUTE",math_node("ADD",altitude(P),4))
falloff = math_node("MULTIPLY",math_node("POWER",height,1.15),.007)
threshold = math_node("ADD",.49,falloff)
field = math_node("SUBTRACT",math_node("ADD",rolling,wisps),threshold)
cloud = node("VolumeScatter")
cloud.inputs['Color'].default_value = (.99,.994,1,1)
cloud.inputs['Anisotropy'].default_value = .28
connect(math_node("MULTIPLY",math_node("MAXIMUM",field,0),195),cloud.inputs['Density'])
connect(cloud.outputs[0],node("OutputMaterial").inputs['Volume'])
bpy.ops.render.render(write_still=True)
