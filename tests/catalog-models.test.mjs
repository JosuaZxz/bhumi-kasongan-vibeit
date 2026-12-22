import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { CATALOG_ENTRIES } from "../src/data/kasongan.ts";

for (const item of CATALOG_ENTRIES) {
  test(`3D catalog: ${item.name} has a complete model and fallback`, () => {
    const id = item.silhouetteType;
    const glb = readFileSync(new URL(`../public/models/${id}.glb`, import.meta.url));
    assert.equal(glb.toString("ascii", 0, 4), "glTF");
    assert.equal(glb.readUInt32LE(4), 2);
    assert.equal(glb.readUInt32LE(8), glb.length);
    const scene = JSON.parse(glb.toString("utf8", 20, 20 + glb.readUInt32LE(12)));
    const nodes = scene.scenes[scene.scene ?? 0].nodes.map(index => scene.nodes[index]);
    for (const part of ["layer_base", "layer_top"]) {
      assert(nodes.some(node => node.name.includes(part)), `Missing ${part}`);
    }
    assert(nodes.some(node => !/layer_(base|top)/.test(node.name)));
    for (const mesh of scene.meshes) {
      for (const primitive of mesh.primitives) {
        const attributes = ["POSITION", "NORMAL", "COLOR_0"];
        // The vase's woven accent uses solid vertex colors, not a clay map.
        if (!mesh.name.includes("rattan")) attributes.push("TEXCOORD_0");
        for (const name of attributes) {
          assert(scene.accessors[primitive.attributes[name]]?.count > 0, `${mesh.name}: ${name}`);
        }
      }
    }
    const image = readFileSync(new URL(`../public/images/collection/${id}.webp`, import.meta.url));
    assert.equal(image.toString("ascii", 8, 12), "WEBP");
  });
}
