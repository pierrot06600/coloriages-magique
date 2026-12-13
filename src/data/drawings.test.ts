import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_DRAWINGS, getDrawingsByOperator } from './drawingsIndex';
import { STICKERS } from './stickers';

test('each operator (+, -, ×) has at least 10 distinct drawings', () => {
  assert.ok(getDrawingsByOperator('+').length >= 10);
  assert.ok(getDrawingsByOperator('-').length >= 10);
  assert.ok(getDrawingsByOperator('×').length >= 10);
  assert.equal(new Set(ALL_DRAWINGS.map((d) => d.id)).size, ALL_DRAWINGS.length);
});

test('every drawing has valid zones and a matching collectible sticker', () => {
  const stickerIds = new Set(STICKERS.map((s) => s.id));
  for (const drawing of ALL_DRAWINGS) {
    assert.equal(drawing.zones.length, 10, `${drawing.id} should have 10 zones`);
    assert.ok(
      stickerIds.has(`sticker-${drawing.id}`),
      `Missing reward sticker for ${drawing.id}`
    );
  }
});
