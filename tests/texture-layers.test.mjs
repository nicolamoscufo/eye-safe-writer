import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { parseDocument } from 'yaml';
import { loadFixture, theme } from './lib/fixture.mjs';

const textureStyles = `
  const leaf = document.querySelector('.workspace-leaf-content[data-type="markdown"]');
  const before = getComputedStyle(leaf, '::before');
  const after = getComputedStyle(leaf, '::after');
  ({
    isolation: getComputedStyle(leaf).isolation,
    beforePointer: before.pointerEvents,
    afterPointer: after.pointerEvents,
    beforeZ: before.zIndex,
    afterZ: after.zIndex,
    beforeImage: before.backgroundImage,
    beforeBlend: before.mixBlendMode,
    beforeOpacity: before.opacity,
    afterDisplay: after.display,
    headerZ: getComputedStyle(leaf.querySelector('.view-header')).zIndex,
    contentZ: getComputedStyle(leaf.querySelector('.view-content')).zIndex,
    grain: getComputedStyle(document.body).getPropertyValue('--paper-grain-opacity').trim(),
    surface: getComputedStyle(document.body).getPropertyValue('--paper-surface').trim(),
  });`;

test('texture layers never intercept pointer events and stay behind note content', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await loadFixture(page);
    for (const mobile of [false, true]) {
      await page.evaluate(mobile => {
        document.body.className = `theme-light eye-safe-palette-salvia${mobile ? ' is-mobile is-phone is-android' : ''}`;
      }, mobile);
      const styles = await page.evaluate(textureStyles);
      assert.equal(styles.beforePointer, 'none', 'Grain must not intercept pointer events');
      assert.equal(styles.afterPointer, 'none', 'Fibers must not intercept pointer events');
      assert.equal(styles.isolation, 'isolate', 'The isolated leaf keeps texture layering local');
      assert.equal(styles.beforeZ, mobile ? '-1' : '0', 'Desktop texture sits in flow order; mobile sits behind the floating header');
      assert.equal(styles.afterZ, mobile ? '-1' : '0');
      assert.notEqual(styles.beforeImage, 'none');
      assert.notEqual(styles.beforeBlend, 'normal');
      if (!mobile) {
        assert.equal(styles.headerZ, '1', 'Note header stays above the texture');
        assert.equal(styles.contentZ, '1', 'Note content stays above the texture');
      }
      // Hit-testing proves the layers are inert, not merely invisible.
      const hit = await page.evaluate(() => {
        const rect = document.querySelector('.workspace-leaf-content[data-type="markdown"] .view-content').getBoundingClientRect();
        return document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)?.closest('.view-content') ? 'content' : 'other';
      });
      assert.equal(hit, 'content', mobile ? 'Mobile taps reach note content, not the texture' : 'Desktop clicks reach note content');
    }
  } finally { await browser.close(); }
});

test('Xiaomi fine paper preset is opt-in, finer, fiber-free and palette-aware', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await loadFixture(page);
    const read = async classes => {
      await page.evaluate(c => { document.body.className = c; }, classes);
      return page.evaluate(textureStyles);
    };
    const plain = await read('theme-light eye-safe-palette-salvia');
    const xiaomi = await read('theme-light eye-safe-palette-salvia eye-safe-texture-xiaomi');
    const xiaomiDark = await read('theme-dark eye-safe-palette-salvia eye-safe-texture-xiaomi');

    assert.match(plain.beforeImage, /baseFrequency='0\.92'/, 'Default grain keeps its own noise');
    assert.match(xiaomi.beforeImage, /baseFrequency='1\.4'/, 'Xiaomi grain is finer');
    assert.doesNotMatch(xiaomi.beforeImage, /baseFrequency='0\.92'/);
    assert.equal(xiaomi.afterDisplay, 'none', 'Xiaomi paper hides the fiber layer');
    assert.equal(xiaomi.beforePointer, 'none');
    assert.equal(xiaomi.afterPointer, 'none');
    assert.ok(Math.abs(Number(xiaomi.beforeOpacity) - Number(xiaomi.grain) * 0.75) < 1e-6, 'Xiaomi grain is a fixed fraction of the palette grain amount');
    assert.equal(xiaomi.beforeBlend, 'multiply', 'Light palettes keep multiply grain');
    assert.equal(xiaomiDark.beforeBlend, 'screen', 'Dark palettes keep screen grain');

    // The preset refines grain and fibers only; it must not repaint the palette.
    assert.equal(xiaomi.surface, plain.surface, 'Xiaomi does not repaint the palette surface');

    // Backward compatibility: the default style and every existing option are untouched.
    const yaml = parseDocument(theme.match(/\/\* @settings([\s\S]*?)\*\//)[1], { uniqueKeys: true }).toJS();
    const texture = yaml.settings.find(s => s.id === 'eye-safe-texture-style');
    assert.equal(texture.default, 'eye-safe-texture-paper', 'The default texture style is unchanged');
    assert.deepEqual(texture.options.map(o => o.value), ['eye-safe-texture-paper', 'eye-safe-texture-xiaomi', 'eye-safe-texture-fine', 'eye-safe-texture-linen', 'eye-safe-texture-speckles', 'eye-safe-texture-diagonal', 'eye-safe-texture-none']);
  } finally { await browser.close(); }
});