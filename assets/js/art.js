document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('artCanvas');
  const ctx = canvas.getContext('2d');
  const colorSwatches = document.getElementById('colorSwatches');
  const brushSize = document.getElementById('brushSize');
  const eraserToggle = document.getElementById('eraserToggle');
  const clearBtn = document.getElementById('clearCanvas');
  const saveBtn = document.getElementById('saveCanvas');
  const toast = document.getElementById('toast');

  const colors = ['#2E2657', '#FF6F59', '#FFD23F', '#58C27D', '#6EC6FF', '#B79CED', '#FF8A5B', '#FFFFFF'];
  let currentColor = colors[0];
  let drawing = false;
  let last = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 1800);
  }

  function fitCanvas() {
    const ratio = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const prev = document.createElement('canvas');
    prev.width = canvas.width;
    prev.height = canvas.height;
    prev.getContext('2d').drawImage(canvas, 0, 0);

    canvas.width = rect.width * ratio;
    canvas.height = rect.height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = '#FFFDF6';
    ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.drawImage(prev, 0, 0, rect.width, rect.height);
  }

  colors.forEach((c, i) => {
    const sw = document.createElement('button');
    sw.className = 'swatch' + (i === 0 ? ' active' : '');
    sw.style.background = c;
    sw.setAttribute('aria-label', 'Choose color');
    sw.addEventListener('click', () => {
      currentColor = c;
      eraserToggle.checked = false;
      document.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
      sw.classList.add('active');
    });
    colorSwatches.appendChild(sw);
  });

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const point = e.touches ? e.touches[0] : e;
    return { x: point.clientX - rect.left, y: point.clientY - rect.top };
  }

  function startDraw(e) {
    drawing = true;
    last = getPos(e);
    e.preventDefault();
  }

  function draw(e) {
    if (!drawing) return;
    const pos = getPos(e);
    ctx.strokeStyle = eraserToggle.checked ? '#FFFDF6' : currentColor;
    ctx.lineWidth = eraserToggle.checked ? Number(brushSize.value) * 2 : Number(brushSize.value);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    last = pos;
    e.preventDefault();
  }

  function endDraw() { drawing = false; last = null; }

  canvas.addEventListener('mousedown', startDraw);
  canvas.addEventListener('mousemove', draw);
  window.addEventListener('mouseup', endDraw);
  canvas.addEventListener('touchstart', startDraw, { passive: false });
  canvas.addEventListener('touchmove', draw, { passive: false });
  canvas.addEventListener('touchend', endDraw);

  clearBtn.addEventListener('click', () => {
    const rect = canvas.getBoundingClientRect();
    ctx.fillStyle = '#FFFDF6';
    ctx.fillRect(0, 0, rect.width, rect.height);
    showToast('Fresh canvas! ✨');
  });

  saveBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'my-language-island-art.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('Your masterpiece was saved! 🖼️');
  });

  window.addEventListener('resize', fitCanvas);
  fitCanvas();
});