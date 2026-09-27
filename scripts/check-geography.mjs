import fs from 'node:fs';
import assert from 'node:assert/strict';
import ts from 'typescript';
import vm from 'node:vm';
const code = ts.transpileModule(fs.readFileSync('src/lib/geography.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const scope = { exports: {} };
vm.runInNewContext(code, scope);
const { project, unproject, distanceKm, DESTINATION } = scope.exports;
for (const point of [DESTINATION, {latitude:0,longitude:0}, {latitude:70,longitude:179}, {latitude:-45,longitude:-179}]) {
  const p = project(point), result = unproject(p.x,p.y);
  assert.ok(Math.abs(result.latitude-point.latitude)<1e-7);
  assert.ok(Math.abs(result.longitude-point.longitude)<1e-7);
  assert.ok(Math.abs(unproject(p.x+2,p.y).longitude-point.longitude)<1e-7);
}
assert.equal(distanceKm(DESTINATION,DESTINATION),0);
assert.ok(Math.abs(distanceKm({latitude:0,longitude:0},{latitude:0,longitude:180})-20015.087)<.01);
assert.ok(distanceKm(DESTINATION,{latitude:38.72,longitude:-9.14})<2);
assert.ok(distanceKm(DESTINATION,{latitude:48.86,longitude:2.35})>1400);
console.log('Geography: round-trip, wrapping, distance and answer tolerance passed.');

