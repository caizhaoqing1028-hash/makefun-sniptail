export const ink = '#32233f';
export const paper = '#fff8da';
export const red = '#ed4339';
export const gold = '#ffcd36';
export const mint = '#00af82';

export function box(c, x, y, w, h, r, fill, border, line = 2) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (border) {
    c.lineWidth = line;
    c.strokeStyle = border;
    c.stroke();
  }
}

export function oval(c, x, y, rx, ry, fill, border, line = 2, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  if(fill){c.fillStyle=fill;c.fill();}
  if (border) {
    c.strokeStyle = border;
    c.lineWidth = line;
    c.stroke();
  }
}

export function circle(c, x, y, r, fill, stroke, line) {
  oval(c, x, y, r, r, fill, stroke, line);
}

export function poly(c, pts, fill, edge, width = 2, close = true) {
  c.beginPath();
  for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  if (close) c.closePath();
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = width;
    c.stroke();
  }
}

export function line(c, pts, color, width = 2) {
  poly(c, pts, null, color, width, false);
}

export function gradient(c, y, height, ...stops) {
  const g = c.createLinearGradient(0, y, 0, y + height);
  stops.forEach((color, k) => g.addColorStop(k / (stops.length - 1), color));
  return g;
}

export function print(c, text, x, y, size, color = ink, align = 'center', max = 1300, border, stroke = 4) {
  c.font = '900 ' + size + 'px "Segoe UI", "Arial Black", Arial, sans-serif';
  c.textAlign = align;
  c.textBaseline = 'middle';
  if (border) {
    c.strokeStyle = border;
    c.lineWidth = stroke;
    c.strokeText(text, x, y - size * .06, max);
  }
  c.fillStyle = color;
  c.fillText(text, x, y - size * .06, max);
}

export function stamp(c, x, y, scale, angle, fn) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.rotate(angle);
  fn();
  c.restore();
}

export function puff(c, x, y, w, h, r, fill, edge = ink, bottom = edge) {
  box(c, x, y + 4, w, h, r, bottom, edge, 2.5);
  box(c, x, y, w, h, r, fill, edge, 2.5);
}

export function stitch(c, x, y, w, h, r, color, size = 1.5) {
  c.setLineDash([5, 5]);
  box(c, x, y, w, h, r, null, color, size);
  c.setLineDash([]);
}
