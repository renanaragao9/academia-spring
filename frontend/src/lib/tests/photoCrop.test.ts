import { describe, expect, it } from "vitest";

import { CROP_VIEW, cropArea, edgeColor, moveCrop, startCrop, zoomCrop } from "@/lib/photoCrop";

describe("photoCrop", () => {
  it("começa com o maior quadrado central", () => {
    const { x, y, side } = cropArea(startCrop(1000, 500));
    expect(x).toBeCloseTo(250);
    expect(y).toBeCloseTo(0);
    expect(side).toBeCloseTo(500);
  });

  it("não deixa a foto sair do quadro", () => {
    const right = cropArea(moveCrop(startCrop(1000, 500), -9999, -9999));
    expect(right.x + right.side).toBeCloseTo(1000);
    expect(right.y).toBeCloseTo(0);
    expect(cropArea(moveCrop(startCrop(1000, 500), 9999, 0)).x).toBeCloseTo(0);
  });

  it("deixa a imagem inteira caber no círculo quando permitido", () => {
    const { x, y, side } = cropArea(startCrop(400, 300, true));
    expect(side).toBeCloseTo(500);
    expect(x).toBeCloseTo(-50);
    expect(y).toBeCloseTo(-100);
  });

  it("usa a cor da borda como fundo e respeita a transparência", () => {
    const pixels = new Uint8ClampedArray(9 * 4).fill(255);
    for (let index = 0; index < 9; index++) if (index !== 4) pixels.set([150, 70, 35, 255], index * 4);
    expect(edgeColor(pixels, 3)).toBe("rgb(150, 70, 35)");
    pixels[3] = 0;
    expect(edgeColor(pixels, 3)).toBeNull();
  });

  it("limita o zoom e mantém o centro", () => {
    const moved = moveCrop(zoomCrop(startCrop(1000, 1000), 2), CROP_VIEW / 4, 0);
    const center = (crop: typeof moved) => cropArea(crop).x + cropArea(crop).side / 2;
    expect(center(zoomCrop(moved, 3))).toBeCloseTo(center(moved));
    expect(zoomCrop(moved, 99).zoom).toBe(4);
    expect(zoomCrop(moved, 0)).toMatchObject({ zoom: 1, x: 0, y: 0 });
  });
});
