# Using your own dragon

The dragon is one file: `assets/dragon.glb`. Replace it with your own model and reload the page.

The easiest way is probably to open `assets/dragon.glb` in [Blender](https://www.blender.org/), delete the body, put yours in its place, attach it to the skeleton that is already there, and export it again as glTF binary (`.glb`).

## What the world expects

**Direction and size.** He looks along +Z in the glTF file, with up as +Y. The size does not matter; he is scaled to fit.

**Movement clips** with exactly these names: `Idle`, `Roar`, `Fire`, `EggPlay`, `Hop`, `WingFlap`, `LookAround`, `Talk`.

**Bones.** Code moves some of these when he walks, swims and flies, so keep these names:

| Bones | Part |
|---|---|
| `bone_1` to `bone_4` | Spine, from the hips up |
| `bone_5`, `bone_6`, `bone_7` | Neck and head, head, snout |
| `bone_12` to `bone_15`, `bone_16` to `bone_19` | Front legs, left and right |
| `bone_20` to `bone_23`, `bone_24` to `bone_27` | Back legs, left and right |
| `bone_28` to `bone_31` | Tail |
| `bone_32` to `bone_35`, `bone_36` to `bone_39` | Wings, left and right, from the shoulder out |
| `flapL`, `flapR` | Extra pieces that fold away in the air. They can be empty |
| `egg` | His golden egg |

**Texture.** Give the body a color texture. A small one with a few color fields is enough, as in the stand-in. The world uses it to make him glow a little at night.

**Red.** In the first half of February a pink dragon visits. She is the same model with the red parts turned pink. If your dragon is another color, change that line in `src/holidays.js`.

Please only publish models that you made yourself or have permission to share.
