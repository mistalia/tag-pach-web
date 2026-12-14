import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const settingsPath = path.join(root, "src/features/home/sections/world/worldPointCloudSettings.json");
const settings = JSON.parse(await fs.readFile(settingsPath, "utf8"));

function readGlb(file) {
  return fs.readFile(file).then((buffer) => {
    if (buffer.toString("ascii", 0, 4) !== "glTF") throw new Error(`${file} is not a GLB file`);
    const jsonLength = buffer.readUInt32LE(12);
    const document = JSON.parse(buffer.toString("utf8", 20, 20 + jsonLength));
    const binaryChunkOffset = 20 + jsonLength;
    const binaryLength = buffer.readUInt32LE(binaryChunkOffset);
    return { document, binary: buffer.subarray(binaryChunkOffset + 8, binaryChunkOffset + 8 + binaryLength) };
  });
}

function readAccessor(document, binary, accessorIndex) {
  const accessor = document.accessors[accessorIndex];
  const view = document.bufferViews[accessor.bufferView];
  const componentBytes = accessor.componentType === 5126 || accessor.componentType === 5125
    ? 4
    : accessor.componentType === 5123 ? 2 : 1;
  const components = accessor.type === "VEC3" ? 3 : 1;
  const stride = view.byteStride ?? componentBytes * components;
  const start = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
  const data = new DataView(binary.buffer, binary.byteOffset, binary.byteLength);
  const values = new Array(accessor.count * components);

  for (let item = 0; item < accessor.count; item += 1) {
    for (let component = 0; component < components; component += 1) {
      const offset = start + item * stride + component * componentBytes;
      let value;
      if (accessor.componentType === 5126) value = data.getFloat32(offset, true);
      else if (accessor.componentType === 5125) value = data.getUint32(offset, true);
      else if (accessor.componentType === 5123) value = data.getUint16(offset, true);
      else if (accessor.componentType === 5121) value = data.getUint8(offset);
      else throw new Error(`Unsupported GLB accessor component type: ${accessor.componentType}`);
      values[item * components + component] = value;
    }
  }
  return { values, count: accessor.count, components };
}

function localMatrix(node) {
  if (node.matrix) return new THREE.Matrix4().fromArray(node.matrix);
  const position = new THREE.Vector3(...(node.translation ?? [0, 0, 0]));
  const rotation = new THREE.Quaternion(...(node.rotation ?? [0, 0, 0, 1]));
  const scale = new THREE.Vector3(...(node.scale ?? [1, 1, 1]));
  return new THREE.Matrix4().compose(position, rotation, scale);
}

function collectTriangles(document, binary) {
  const triangles = [];
  const bounds = new THREE.Box3().makeEmpty();
  const scene = document.scenes?.[document.scene ?? 0];
  const roots = scene?.nodes ?? document.nodes.map((_, index) => index).filter((index) =>
    !document.nodes.some((node) => node.children?.includes(index)),
  );
  const transformPoint = new THREE.Vector3();
  const edgeA = new THREE.Vector3();
  const edgeB = new THREE.Vector3();
  const cross = new THREE.Vector3();

  const visit = (nodeIndex, parentMatrix) => {
    const node = document.nodes[nodeIndex];
    const matrix = parentMatrix.clone().multiply(localMatrix(node));
    if (node.mesh !== undefined) {
      for (const primitive of document.meshes[node.mesh].primitives) {
        if (primitive.mode !== undefined && primitive.mode !== 4) continue;
        const positions = readAccessor(document, binary, primitive.attributes.POSITION).values;
        const indices = primitive.indices === undefined
          ? Array.from({ length: positions.length / 3 }, (_, index) => index)
          : readAccessor(document, binary, primitive.indices).values;

        for (let index = 0; index + 2 < indices.length; index += 3) {
          const points = [0, 1, 2].map((corner) => {
            const offset = indices[index + corner] * 3;
            return transformPoint.set(positions[offset], positions[offset + 1], positions[offset + 2])
              .applyMatrix4(matrix).clone();
          });
          edgeA.subVectors(points[1], points[0]);
          edgeB.subVectors(points[2], points[0]);
          const area = cross.crossVectors(edgeA, edgeB).length() * 0.5;
          if (area <= 1e-10) continue;
          points.forEach((point) => bounds.expandByPoint(point));
          triangles.push({ points, area });
        }
      }
    }
    node.children?.forEach((childIndex) => visit(childIndex, matrix));
  };

  roots.forEach((nodeIndex) => visit(nodeIndex, new THREE.Matrix4()));
  const size = bounds.getSize(new THREE.Vector3());
  const fitScale = 2.7 / Math.max(size.x, size.y, size.z, 0.001);
  const center = bounds.getCenter(new THREE.Vector3());
  return { triangles, center, fitScale };
}

function createRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let next = value;
    next = Math.imul(next ^ (next >>> 15), next | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

function samplePointCloud(triangles, center, fitScale, count, seed) {
  const totalArea = triangles.reduce((sum, triangle) => sum + triangle.area, 0);
  let accumulated = 0;
  const cumulativeAreas = triangles.map((triangle) => (accumulated += triangle.area));
  const random = createRandom(seed);
  const values = new Float32Array(count * 3);
  for (let sample = 0; sample < count; sample += 1) {
    const areaPosition = random() * totalArea;
    let low = 0;
    let high = cumulativeAreas.length - 1;
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (cumulativeAreas[middle] < areaPosition) low = middle + 1;
      else high = middle;
    }
    const triangleIndex = low;
    const [a, b, c] = triangles[triangleIndex].points;
    const root = Math.sqrt(random());
    const second = random();
    const wa = 1 - root;
    const wb = root * (1 - second);
    const wc = root * second;
    const offset = sample * 3;
    values[offset] = (a.x * wa + b.x * wb + c.x * wc - center.x) * fitScale;
    values[offset + 1] = (a.y * wa + b.y * wb + c.y * wc - center.y) * fitScale;
    values[offset + 2] = (a.z * wa + b.z * wb + c.z * wc - center.z) * fitScale;
  }
  return values;
}

for (const [id, model] of Object.entries(settings)) {
  const sourcePath = path.join(root, model.source);
  const outputPath = path.join(root, model.output);
  const { document, binary } = await readGlb(sourcePath);
  const { triangles, center, fitScale } = collectTriangles(document, binary);
  if (!triangles.length) throw new Error(`No triangles found in ${model.source}`);
  const cloud = samplePointCloud(triangles, center, fitScale, model.count, 20261209 + id.length);
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, Buffer.from(cloud.buffer));
  console.log(`${id}: ${model.count.toLocaleString()} points -> ${model.output}`);
}
