import test from 'node:test';
import assert from 'node:assert/strict';
import { CONCEPT_MAP, CONCEPT_NODES, GLOSSARY_ENTRIES, QUIZ_QUESTIONS } from '../data/chapter1';
import {
  buildCurvedEdgePath,
  buildMinimapProjection,
  centerNodeInViewport,
  clampScale,
  computeChildPositions,
  fitNodesInViewport,
  getNodesBounds,
  MAX_SCALE,
  MIN_SCALE,
  zoomAtPoint,
} from './canvasMath';
import { searchChapter1 } from './search';
import type { PlacedNode } from '../types/concept';

test('Chapter 1 graph references are all valid and strictly grounded', () => {
  assert.ok(CONCEPT_NODES.length >= 25);
  for (const node of CONCEPT_NODES) {
    assert.ok(node.title.length > 0, `Node ${node.id} missing title`);
    assert.ok(node.pageRef.length > 0, `Node ${node.id} missing pageRef`);
    for (const childId of node.childrenIds) {
      assert.ok(CONCEPT_MAP[childId], `Node ${node.id} references missing child ${childId}`);
    }
  }
  for (const entry of GLOSSARY_ENTRIES) {
    assert.ok(CONCEPT_MAP[entry.linkedNodeId], `Glossary term ${entry.term} references missing node ${entry.linkedNodeId}`);
  }
  for (const q of QUIZ_QUESTIONS) {
    assert.ok(CONCEPT_MAP[q.linkedNodeId], `Quiz ${q.id} references missing node ${q.linkedNodeId}`);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
  }
});

test('searchChapter1 finds exact and scientific-name matches inside Chapter 1', () => {
  const nitrogen = searchChapter1('Rhizobium nitrogen fixation');
  assert.equal(nitrogen.outOfScopeTopic, null);
  assert.ok(nitrogen.matches.length > 0);
  assert.equal(nitrogen.matches[0].node.id, 'nitrogen-fixation');

  const yoghurt = searchChapter1('yoghurt production');
  assert.equal(yoghurt.matches[0].node.id, 'milk-yoghurt');

  const penicillin = searchChapter1('Alexander Fleming');
  assert.equal(penicillin.matches[0].node.id, 'antibiotics');

  const dengue = searchChapter1('dengue table 1.2');
  assert.equal(dengue.matches[0].node.id, 'human-diseases');
});

test('searchChapter1 blocks topics from Chapters 2–9 as out of scope', () => {
  const eye = searchChapter1('myopia cataract retina');
  assert.equal(eye.matches.length, 0);
  assert.ok(eye.outOfScopeTopic?.includes('Chapter 2'));

  const atoms = searchChapter1('atomic number proton neutron rutherford');
  assert.equal(atoms.matches.length, 0);
  assert.ok(atoms.outOfScopeTopic?.includes('Chapter 3'));

  const heart = searchChapter1('blood transfusion universal donor');
  assert.equal(heart.matches.length, 0);
  assert.ok(heart.outOfScopeTopic?.includes('Chapter 6'));
});

test('zoomAtPoint keeps the world anchor point stationary on screen', () => {
  const vp = { x: 120, y: 80, scale: 1 };
  const anchorX = 500;
  const anchorY = 300;
  const worldBeforeX = (anchorX - vp.x) / vp.scale;
  const worldBeforeY = (anchorY - vp.y) / vp.scale;

  const zoomed = zoomAtPoint(vp, 1.5, anchorX, anchorY);
  const worldAfterX = (anchorX - zoomed.x) / zoomed.scale;
  const worldAfterY = (anchorY - zoomed.y) / zoomed.scale;

  assert.ok(Math.abs(worldBeforeX - worldAfterX) < 0.01);
  assert.ok(Math.abs(worldBeforeY - worldAfterY) < 0.01);
  assert.equal(clampScale(10), MAX_SCALE);
  assert.equal(clampScale(0.01), MIN_SCALE);
});

test('buildCurvedEdgePath generates valid cubic Bezier path between cards', () => {
  const a: PlacedNode = { id: 'a', x: 0, y: 0, width: 300, height: 180, parentId: null, expanded: true, spawnOrder: 0 };
  const b: PlacedNode = { id: 'b', x: 460, y: 100, width: 290, height: 180, parentId: 'a', expanded: false, spawnOrder: 1 };
  const edge = buildCurvedEdgePath(a, b);
  assert.ok(edge.d.startsWith('M '));
  assert.ok(edge.d.includes(' C '));
  assert.equal(edge.start.x, 300);
  assert.equal(edge.end.x, 460);
});

test('computeChildPositions places children without overlapping parent or siblings', () => {
  const root: PlacedNode = { id: 'root', x: 0, y: 0, width: 320, height: 176, parentId: null, expanded: true, spawnOrder: 0 };
  const positions = computeChildPositions(root, null, [290, 290, 290, 290], [root]);
  assert.equal(positions.length, 4);

  const boxes = positions.map((p, idx) => ({
    id: `c${idx}`,
    x: p.x,
    y: p.y,
    width: 290,
    height: 176,
    parentId: 'root',
    expanded: false,
    spawnOrder: idx + 1,
  }));

  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      const overlaps =
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y;
      assert.equal(overlaps, false, `Child ${i} overlaps child ${j}`);
    }
  }
});

test('fitNodesInViewport, centerNodeInViewport, and minimap projection round-trip accurately', () => {
  const nodes: PlacedNode[] = [
    { id: 'n1', x: -200, y: -100, width: 300, height: 180, parentId: null, expanded: false, spawnOrder: 0 },
    { id: 'n2', x: 350, y: 200, width: 300, height: 180, parentId: 'n1', expanded: false, spawnOrder: 1 },
  ];
  const bounds = getNodesBounds(nodes, 50);
  assert.ok(bounds !== null && bounds.width > 800);

  const fit = fitNodesInViewport(nodes, 1440, 900, 80);
  assert.ok(fit.scale >= MIN_SCALE && fit.scale <= MAX_SCALE);

  const centered = centerNodeInViewport(nodes[0], 1440, 900, 1);
  assert.equal(centered.x, 720 - (nodes[0].x + 150));

  const proj = buildMinimapProjection(nodes, fit, 1440, 900, 200, 140);
  const m = proj.toMinimap(100, 50);
  const w = proj.toWorld(m.x, m.y);
  assert.ok(Math.abs(w.x - 100) < 0.01);
  assert.ok(Math.abs(w.y - 50) < 0.01);
});
