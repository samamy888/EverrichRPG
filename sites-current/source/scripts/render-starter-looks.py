"""Run with Blender: blender -b -t 4 -P scripts/render-starter-looks.py -- GLB_DIR OUTPUT_DIR"""
from pathlib import Path
import sys
import bpy
from mathutils import Vector

source, out = map(Path, sys.argv[sys.argv.index('--') + 1:])
out.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = 32
sc.cycles.use_denoising = False
sc.render.resolution_x, sc.render.resolution_y = 340, 420
sc.render.resolution_percentage = 100
sc.render.film_transparent = True
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGBA'
sc.view_settings.view_transform = 'Standard'
sc.world = bpy.data.worlds.new('Daylight')
sc.world.use_nodes = True
sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.55, .62, .76, 1)
sc.world.node_tree.nodes['Background'].inputs[1].default_value = .40

def aim(o, target):
    o.rotation_euler = (Vector(target) - o.location).to_track_quat('-Z', 'Y').to_euler()

def area(name, position, watts, color, size):
    data = bpy.data.lights.new(name, 'AREA')
    data.energy, data.color, data.shape, data.size = watts, color, 'DISK', size
    o = bpy.data.objects.new(name, data)
    sc.collection.objects.link(o)
    o.location = position
    aim(o, (0,0,.65))

area('Key', (-2.9,-3.4,4.5), 325, (1.0,.91,.82), 4)
area('Fill', (3.6,-2.2,2.3), 135, (.81,.91,1), 3.5)
area('Rim', (1.9,2.2,4.1), 240, (.84,.95,1), 3.4)
camera_data = bpy.data.cameras.new('Full body')
camera_data.type = 'ORTHO'
camera_data.ortho_scale = 1.70
camera = bpy.data.objects.new('Full body camera', camera_data)
sc.collection.objects.link(camera)
camera.location = (.42,-3.8,1.13)
aim(camera,(0,0,.69))
sc.camera = camera

for file in sorted(source.glob('*.glb')):
    before = set(sc.objects)
    bpy.ops.import_scene.gltf(filepath=str(file))
    added = set(sc.objects)-before
    sc.render.filepath = str(out/(file.stem+'.png'))
    bpy.ops.render.render(write_still=True)
    for obj in added:
        bpy.data.objects.remove(obj, do_unlink=True)
