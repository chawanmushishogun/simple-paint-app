(() => {
  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");

  const colorPicker = document.getElementById("colorPicker");
  const sizeRange = document.getElementById("sizeRange");
  const sizeValue = document.getElementById("sizeValue");
  const penButton = document.getElementById("penButton");
  const eraserButton = document.getElementById("eraserButton");
  const clearButton = document.getElementById("clearButton");
  const downloadButton = document.getElementById("downloadButton");

  let drawing = false;
  let lastX = 0;
  let lastY = 0;
  let tool = "pen";

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;

    ctx.putImageData(imageData, 0, 0);
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }

  function getPos(e) {
    if (e.touches && e.touches.length > 0) {
      const rect = canvas.getBoundingClientRect();
      const touch = e.touches[0];
      return {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top,
      };
    }
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  function startDrawing(e) {
    e.preventDefault();
    drawing = true;
    const pos = getPos(e);
    lastX = pos.x;
    lastY = pos.y;
  }

  function draw(e) {
    if (!drawing) return;
    e.preventDefault();

    const pos = getPos(e);

    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(pos.x, pos.y);
    ctx.lineWidth = Number(sizeRange.value);

    if (tool === "pen") {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = colorPicker.value;
    } else {
      ctx.globalCompositeOperation = "destination-out";
      ctx.strokeStyle = "rgba(0,0,0,1)";
    }

    ctx.stroke();

    lastX = pos.x;
    lastY = pos.y;
  }

  function stopDrawing(e) {
    if (!drawing) return;
    drawing = false;
  }

  function setTool(nextTool) {
    tool = nextTool;
    if (tool === "pen") {
      penButton.classList.add("active", "primary");
      eraserButton.classList.remove("active");
    } else {
      eraserButton.classList.add("active");
      penButton.classList.remove("active", "primary");
    }
  }

  function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  function downloadImage() {
    const link = document.createElement("a");
    link.download = "simple-paint.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  function init() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    sizeValue.textContent = sizeRange.value;

    canvas.addEventListener("mousedown", startDrawing);
    canvas.addEventListener("mousemove", draw);
    window.addEventListener("mouseup", stopDrawing);

    canvas.addEventListener("touchstart", startDrawing, { passive: false });
    canvas.addEventListener("touchmove", draw, { passive: false });
    window.addEventListener("touchend", stopDrawing);

    sizeRange.addEventListener("input", () => {
      sizeValue.textContent = sizeRange.value;
    });

    penButton.addEventListener("click", () => setTool("pen"));
    eraserButton.addEventListener("click", () => setTool("eraser"));

    clearButton.addEventListener("click", clearCanvas);
    downloadButton.addEventListener("click", downloadImage);

    setTool("pen");

    window.addEventListener("resize", () => {
      const image = new Image();
      image.src = canvas.toDataURL();
      image.onload = () => {
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      };
    });
  }

  window.addEventListener("load", init);
})();

