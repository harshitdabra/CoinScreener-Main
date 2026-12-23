// Squarified treemap: fills the box row by row and keeps tiles close to square
export function treemap(items, width, height) {
  const total = items.reduce((sum, i) => sum + i.value, 0);
  const scale = (width * height) / total;
  let left = items.map((i) => ({ ...i, area: i.value * scale })).sort((a, b) => b.area - a.area);
  let box = { x: 0, y: 0, w: width, h: height };
  const tiles = [];

  const worst = (row, side) => {
    const sum = row.reduce((s, r) => s + r.area, 0);
    return Math.max((side * side * row[0].area) / (sum * sum), (sum * sum) / (side * side * row[row.length - 1].area));
  };

  while (left.length) {
    const side = Math.min(box.w, box.h);
    let n = 1;
    while (n < left.length && worst(left.slice(0, n + 1), side) <= worst(left.slice(0, n), side)) n++;
    const row = left.slice(0, n);
    left = left.slice(n);
    const thick = row.reduce((s, r) => s + r.area, 0) / side;
    let at = 0;
    for (const r of row) {
      const length = r.area / thick;
      tiles.push(
        box.w >= box.h
          ? { ...r, x: box.x, y: box.y + at, w: thick, h: length }
          : { ...r, x: box.x + at, y: box.y, w: length, h: thick }
      );
      at += length;
    }
    box = box.w >= box.h ? { ...box, x: box.x + thick, w: box.w - thick } : { ...box, y: box.y + thick, h: box.h - thick };
  }
  return tiles;
}
