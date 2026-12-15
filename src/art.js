// Draw directly at print resolution. A seeded texture keeps the preview and export identical.
export function landscape(c, style) {
  let seed = 138;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function box(color, x, y, w, h) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function path(color, d) {
    c.fillStyle = color;
    c.fill(new Path2D(d));
  }
  function sun(x, y, r, col) {
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fillStyle = col;
    c.fill();
  }
  c.save();
  c.beginPath();
  c.rect(0, 0, 1200, 550);
  c.clip();
  const coast = style === 0,
    peak = style === 1;
  const sky = c.createLinearGradient(0, 0, 0, 385);
  sky.addColorStop(0, coast ? '#6bb6c1' : peak ? '#6791ab' : '#e57246');
  sky.addColorStop(1, coast ? '#ffedbd' : peak ? '#fed3af' : '#ffcd77');
  box(sky, 0, 0, 1200, 550);
  sun(884, 146, 91, peak ? '#f45935' : '#fff1b9');
  if (coast) {
    path(
      '#679697',
      'M400 355 Q590 285 690 298 L850 240 923 245 1040 177 1200 106V400H400',
    );
    path('#336c76', 'M690 362 L837 301 911 304 1100 224 1200 198V385Z');
    box('#13727a', 0, 353, 1200, 200);
    for (let i = 0; i < 460; i++) {
      let x = rand() * 1200,
        y = 355 + rand() * 200;
      box(
        Math.abs(x - 878) < rand() * 150 ? '#ffe09b' : '#56a4a0',
        x,
        y,
        rand() * 50,
        rand() * 3,
      );
    }
    path(
      '#164844',
      'M0 80L139 139 293 269 400 290 495 382 600 402 655 455 0 515Z',
    );
    for (let i = 0; i < 39; i++) {
      let x = rand() * 455,
        y = 175 + x * 0.38 + rand() * 93,
        w = 36 + rand() * 48;
      box(['#f1b464', '#ffebbf', '#df6541', '#eca17a'][i % 4], x, y, w, 88);
      box('#b95537', x, y - 6, w, 7);
      box('#9a5439', x + w * 0.76, y, w * 0.24, 88);
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 2; k++)
          box('#313e36', x + 7 + k * w * 0.36, y + 10 + j * 24, 8, 14);
    }
    path('#143f39', 'M0 277Q210 359 272 410T560 475L750 550H0Z');
    for (const x of [28, 98, 165, 330, 368, 490]) {
      let y = 60 + x * 0.76;
      path('#12352f', `M${x} ${y}q-57 241 0 265q48 -21 0 -265`);
    }
    path('#fff1cf', 'M802 310L800 452H730Z M811 346L855 452H811Z');
    path('#ca4828', 'M719 460H865L844 480H744Z');
  } else if (peak) {
    path('#425c78', 'M0 402Q313 355 614 85L701 86Q907 292 1200 368V550H0Z');
    path(
      '#fff0d7',
      'M380 265L614 85L701 86L884 242L759 177L801 247L681 144L690 212L647 157L557 271L590 180Z',
    );
    path('#263f51', 'M0 312L199 285 385 354 580 320 790 375 1200 263V550H0Z');
    box('#629294', 0, 390, 1200, 160);
    for (let i = 0; i < 220; i++)
      box('#b0b69e', rand() * 1200, 395 + rand() * 155, rand() * 90, 2);
    for (let i = 0; i < 190; i++) {
      const x = rand() * 1200,
        y = 490 - Math.pow(Math.abs(600 - x) / 600, 4) * rand() * 355;
      path('#122f32', `M${x} ${y}l-30 108h60z M${x} ${y + 46}l-45 130h90z`);
    }
  } else {
    path('#bc5533', 'M0 300L310 183 723 340 1105 241 1200 305V550H0Z');
    path('#ef9650', 'M0 369Q310 401 745 230Q1020 366 1200 343V550H0Z');
    path('#973c2b', 'M745 230Q640 382 1200 410L1200 343Q1020 366 745 230');
    path('#73312a', 'M0 268Q265 220 1200 552H0Z');
    path('#f1a858', 'M0 268Q273 210 874 456Q400 302 0 480Z');
    path('#40242a', 'M0 550Q702 530 1200 337V550Z');
  }
  for (let i = 0; i < 6; i++) {
    let x = 345 + rand() * 190,
      y = 54 + rand() * 90;
    c.strokeStyle = '#263932';
    c.lineWidth = 3;
    c.stroke(new Path2D(`M${x} ${y}q12 -2 19 8q5 -12 20 -14`));
  }
  c.restore();
  const pixels = c.getImageData(0, 0, 1200, 550);
  for (let i = 0; i < pixels.data.length; i += 4) {
    let n = 40 * (rand() - 0.5);
    for (let k = 0; k < 3; k++) pixels.data[i + k] += n;
  }
  c.putImageData(pixels, 0, 0);
}
export function draw(c, art, place, message, signature) {
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, 1280, 960);
  c.drawImage(art, 0, 0, 1280, 587);
  function line(value, x, y, max) {
    c.fillText(value, x, y, max);
  }
  c.fillStyle = '#15181c';
  c.font = '800 59px Manrope';
  c.letterSpacing = '-2px';
  line(place, 54, 677, 970);
  c.letterSpacing = '0px';
  c.save();
  c.translate(1146, 652);
  c.scale(0.84, 0.84);
  c.rotate(-0.2);
  c.strokeStyle = '#fa5925';
  c.lineWidth = 4;
  c.beginPath();
  c.arc(0, 0, 53, 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = c.strokeStyle;
  c.fill(new Path2D('M-34 -3L33 -24 6 31 -3 8 18 -12 -10 4Z'));
  for (let i = 0; i < 3; i++)
    c.stroke(new Path2D('M44 ' + (i * 13 - 8) + 'q24 -10 52 0t60 0'));
  c.restore();
  let lines = [],
    size = 37;
  do {
    c.font = '500 ' + --size + 'px Manrope';
    lines = [];
    for (const block of message.split('\n')) {
      let row = '';
      for (const token of block.split(/(\s+)/)) {
        if (row && c.measureText(row + token).width > 1150) {
          lines.push(row.trim());
          row = '';
        }
        row += token;
      }
      lines.push(row.trim());
    }
  } while (lines.length * size * 1.26 > 157 && size > 20);
  c.fillStyle = '#37393d';
  lines.forEach((s, i) => line(s, 56, 750 + i * size * 1.26, 1150));
  c.font = '500 49px Caveat';
  line(signature, 56, 910, 1120);
}
