// All positions are in the caller's 640 × 264 view. Only an explicit replay
// advances the emphasis. The same labels and values remain visible throughout.
export function drawCover({ ctx, kind, zh, palette: p, phase = -1 }) {
  ctx.save();
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.textBaseline = 'middle';
  const label = (text, x, y, size, color = p.ink, align = 'center', weight = 500) => {
    ctx.font = `${weight} ${size}px "Space Grotesk", "PingFang SC", "Microsoft YaHei", "Segoe UI", system-ui, sans-serif`;
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  };
  const path = (points, color = p.muted, width = 2) => {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  };
  const dot = (x, y, radius, color) => {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  };
  const emphasis = position => Math.max(0, 1 - Math.abs(phase - position) * 3.5);
  const token = (x, y, number, color, at) => {
    dot(x, y, 33 + 6 * emphasis(at), color);
    label(number, x, y, 30, '#fff', 'center', 600);
  };

  if (kind === 'semantic') {
    // The shared-prefix example from the opening of the TIGER reading note.
    path([[82, 110], [230, 110]], p.primary, 3);
    for (const y of [60, 160]) {
      ctx.beginPath();
      ctx.moveTo(230, 110);
      ctx.bezierCurveTo(306, 110, 293, y, 369, y);
      ctx.lineWidth = 3 + 3 * emphasis(.65);
      ctx.strokeStyle = p.secondary;
      ctx.stroke();
    }
    token(82, 110, '12', p.primary, .18);
    token(230, 110, '24', p.primary, .44);
    token(369, 60, '52', p.secondary, .77);
    token(369, 160, '61', p.secondary, .77);
    label(zh ? '物品 A' : 'Item A', 427, 60, 25, p.ink, 'left');
    label(zh ? '物品 B' : 'Item B', 427, 160, 25, p.ink, 'left');
    path([[50, 173], [50, 183], [262, 183], [262, 173]], p.primary);
    label(zh ? '共享前缀' : 'Shared prefix', 156, 220, 25, p.primary);
  } else if (kind === 'collapse') {
    // First-layer usage in the Sports & Outdoors baseline. The grid shows
    // counts grouped by usage, not the surviving codeword's numerical index.
    for (let i = 0; i < 256; i++) {
      const x = 42 + (i % 16) * 13;
      const y = 34 + Math.floor(i / 16) * 13;
      if (i === 0) {
        dot(x, y, 6 + 2 * emphasis(.82), p.secondary);
      } else {
        dot(x, y, 3.8, p.rule);
        ctx.globalAlpha = .45 * emphasis(.76 - i / 440);
        dot(x, y, 3.8, p.muted);
        ctx.globalAlpha = 1;
      }
    }
    label('Sports & Outdoors', 282, 63, 23, p.muted, 'left');
    label('1', 280, 128, 73, p.secondary, 'left', 700);
    label('/ 256', 338, 130, 56, p.ink, 'left', 500);
    label(zh ? '首层已用码字' : 'Layer 1 codewords used', 282, 198, 24, p.ink, 'left');
  } else if (kind === 'writing') {
    // A single validated article feeds all three public outputs.
    path([[57, 57], [138, 57], [170, 89], [170, 174], [57, 174], [57, 57]], p.primary, 3);
    path([[138, 57], [138, 89], [170, 89]], p.primary);
    label('.md', 112, 123, 35, p.primary, 'center', 650);
    label(zh ? '源文件' : 'Source', 113, 215, 24);
    path([[170, 115], [276, 115]], p.primary, 3 + 3 * emphasis(.18));
    dot(280, 115, 31 + 5 * emphasis(.44), p.primary);
    path([[265, 115], [275, 125], [295, 103]], '#fff', 5);
    label(zh ? '校验' : 'Validate', 280, 215, 24);
    const outputs = zh ? ['网页', 'RSS', '搜索'] : ['HTML', 'RSS', 'Search'];
    for (const [i, text] of outputs.entries()) {
      const y = 49 + i * 66;
      const pulse = emphasis(.62 + i * .1);
      path([[311, 115], [354, 115], [354, y], [397, y]], p.secondary, 2.5 + 2 * pulse);
      dot(397, y, 6 + 3 * pulse, p.secondary);
      label(text, 418, y, 26, p.ink, 'left', 550);
    }
  }
  ctx.restore();
}
