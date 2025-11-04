const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

let model;

// Inicializa a câmera
async function setupCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: "environment" },
    audio: false
  });
  video.srcObject = stream;
  return new Promise(resolve => {
    video.onloadedmetadata = () => resolve(video);
  });
}

// Faz a detecção
async function detectFrame() {
  const predictions = await model.detect(video);
  drawPredictions(predictions);
  requestAnimationFrame(detectFrame);
}

// Desenha as predições
function drawPredictions(predictions) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineWidth = 2;
  ctx.font = "14px Orbitron";
  ctx.textBaseline = "top";

  predictions.forEach(p => {
    const [x, y, width, height] = p.bbox;
    ctx.strokeStyle = "#00ffc8";
    ctx.fillStyle = "#00ffc8";
    ctx.strokeRect(x, y, width, height);
    ctx.fillText(`${p.class} (${Math.round(p.score * 100)}%)`, x, y > 10 ? y - 14 : 10);
  });
}

// Carrega o modelo e inicia tudo
async function main() {
  await setupCamera();
  video.play();

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  statusEl.textContent = "Carregando modelo COCO-SSD...";
  model = await cocoSsd.load();
  statusEl.textContent = "✅ Modelo carregado! Detectando objetos...";
  
  detectFrame();
}

main();
