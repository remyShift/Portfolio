import {
  Camera,
  Group,
  Mesh,
  MeshBasicMaterial,
  type Scene,
  type ShaderMaterial,
  type Vector2,
  type WebGLRenderer,
} from 'three';
import { expect, it } from 'vitest';
import { createCut } from './cut';

const SCREEN = { width: 280, height: 140 };
const SHARPNESS = 2;

/** A graphics card that only says which part of the image it was asked to copy. */
function createCard() {
  const copies: { width: number; height: number }[] = [];
  const card = {
    getDrawingBufferSize: (size: Vector2) => size.set(SCREEN.width * SHARPNESS, SCREEN.height * SHARPNESS),
    copyFramebufferToTexture: ({ image }: { image: { width: number; height: number } }) => copies.push({ ...image }),
  };
  return { copies, card: card as unknown as WebGLRenderer };
}

function crossTheScreen() {
  const cut = createCut();
  cut.show(SCREEN, SHARPNESS);
  cut.trail.touch({ x: 20, y: 20 });
  cut.trail.touch({ x: 120, y: 20 });
  cut.show(SCREEN, SHARPNESS);
  return cut;
}

it('leaves the image alone until the pointer crosses it, and once it has healed', () => {
  const cut = createCut();
  cut.show(SCREEN, SHARPNESS);
  expect(cut.sheet.visible).toBe(false);

  cut.trail.touch({ x: 20, y: 20 });
  cut.show(SCREEN, SHARPNESS);
  expect(cut.sheet.visible).toBe(true);

  cut.trail.cool(5);
  cut.show(SCREEN, SHARPNESS);
  expect(cut.sheet.visible).toBe(false);
});

it('moves pieces of the image that has just been drawn, over everything else', () => {
  const { sheet } = crossTheScreen();
  const { copies, card } = createCard();
  const { uniforms } = sheet.material;

  // Why: three.js only calls it from a real graphics card, which the tests do not have.
  const draw = () =>
    sheet.onBeforeRender(
      card,
      undefined as unknown as Scene,
      new Camera(),
      sheet.geometry,
      sheet.material,
      new Group(),
    );
  draw();
  draw();

  const whole = { width: SCREEN.width * SHARPNESS, height: SCREEN.height * SHARPNESS };
  expect(copies).toEqual([whole, whole]);
  expect(uniforms.image?.value.image).toMatchObject(whole);
  expect(sheet.renderOrder).toBeGreaterThan(new Mesh(undefined, new MeshBasicMaterial()).renderOrder);
  expect(sheet.material.depthTest).toBe(false);
});

it('cuts where the pointer went, whatever the sharpness of the screen', () => {
  const { sheet, trail } = crossTheScreen();
  const { uniforms } = sheet.material satisfies ShaderMaterial;
  const { columns, rows, marks } = trail.grid();

  expect(uniforms.trail?.value.image).toEqual({ data: marks, width: columns, height: rows });
  expect((uniforms.square?.value as number) * columns).toBeGreaterThanOrEqual(SCREEN.width * SHARPNESS);
});
