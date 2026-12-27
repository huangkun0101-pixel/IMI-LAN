import test from 'node:test';
import assert from 'node:assert/strict';
import { blocksRecordingStart } from '../src/lib/recordingDrafts.js';

test('pending schedule protects only cameras that could start', () => {
  const saved = { a: { enabled: true }, b: { enabled: false } };
  const changes = { mode: 'scheduled' };
  assert.equal(blocksRecordingStart({ a: changes }, saved), true);
  assert.equal(blocksRecordingStart({ a: null, b: changes }, saved), false);
  assert.equal(blocksRecordingStart({ b: changes }, saved, [{ name: 'b', enabled: true }]), true);
  assert.equal(blocksRecordingStart({ a: changes, b: null }, saved), true);
  assert.equal(blocksRecordingStart({ a: null, b: null }, saved), false);
});
