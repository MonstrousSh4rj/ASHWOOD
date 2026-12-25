"""Convert a Mixamo FBX to a single-file GLB for the ASHWOOD 3D build.

Usage:
  blender.exe -b -P tools/fbx2glb.py -- <input.fbx> <output.glb>
"""
import bpy
import sys
import os


def main():
    argv = sys.argv
    if "--" not in argv:
        raise SystemExit("need -- <input.fbx> <output.glb>")
    args = argv[argv.index("--") + 1:]
    src, dst = os.path.abspath(args[0]), os.path.abspath(args[1])

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=src, automatic_bone_orientation=True,
                             use_anim=True, ignore_leaf_bones=False)

    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    acts = [a.name for a in bpy.data.actions]
    print("IMPORTED meshes=%d actions=%s" % (len(meshes), acts))

    # Keep the GLB small enough for a browser game.
    limit = 1024
    for img in bpy.data.images:
        w, h = img.size[0], img.size[1]
        if max(w, h) > limit:
            f = limit / float(max(w, h))
            img.scale(max(1, int(w * f)), max(1, int(h * f)))
            print("SCALED image %s %dx%d -> %dx%d" % (img.name, w, h, img.size[0], img.size[1]))

    os.makedirs(os.path.dirname(dst), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=dst,
        export_format="GLB",
        use_selection=False,
        export_animations=True,
        export_frame_range=True,
        export_anim_slide_to_zero=True,
        export_yup=True,
        export_apply=False,
        export_image_format="JPEG",
        export_jpeg_quality=85,
    )
    print("WROTE %s (%d bytes)" % (dst, os.path.getsize(dst)))


main()
