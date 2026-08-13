// State Management
let state = {
    image: null,
    imageType: '',
    fileName: '',
    isDragging: false,
    startX: 0,
    startY: 0,
    offsetX: 0,
    offsetY: 0,
    zoom: 1.0,
    rotation: 0,
    format: 'A', // 'A' or 'B'
    userName: '',
    userStack: 'Frontend Wizard',
    builderTitle: '',
    includeQR: true,
    qrLink: 'https://hhgoa.com',
    qrImageElement: null
};

// Config Constants
const ADJECTIVES = {
    "Frontend Wizard": ["Pixel", "Reactive", "Vibrant", "CSS", "Fluid", "Dynamic", "Synthwave", "Cyber", "Glitch", "Vector"],
    "Rust / Backend Dev": ["Rusty", "Concurrent", "Safety", "Kernel", "Compiler", "Asynchronous", "Ironclad", "Wasm", "LowLevel", "Threaded"],
    "Solidity / Smart Contracts": ["Gasless", "Immutable", "Decentralized", "EVM", "ZeroKnowledge", "Consensus", "Cryptographic", "Trustless", "DeFi"],
    "AI / ML Engineer": ["Neural", "Tensor", "Stochastic", "Generative", "Algorithmic", "Deep", "Cognitive", "Gradient", "Synaptic", "Predictive"],
    "UI/UX Product Designer": ["Skeuomorphic", "Neomorphic", "Ergonomic", "Figma", "Chromatic", "Minimalist", "Tactile", "Fluid", "Spatial"],
    "DeFi Degen / Quant": ["Yield", "Arbitrage", "Liquidity", "Leveraged", "Alpha", "Bullish", "Degenerate", "Flashloan", "Synthetic"],
    "Fullstack Generalist": ["Omnipotent", "Polymorphic", "Hybrid", "Monolithic", "Distributed", "Omnipresent", "Serverless", "Stackless", "Universal"]
};

const NOUNS = [
    "Surfer", "Beachcomber", "Hacker", "Gladiator", "Vandal", "Oracle", 
    "Shaman", "Warden", "Voyager", "Ninja", "Crusader", "Nomad", 
    "Architect", "Wizard", "Rider", "Mechanic", "Scout", "Slinger"
];

// Elements
const el = {
    canvas: document.getElementById('previewCanvas'),
    canvasPlaceholder: document.getElementById('canvasPlaceholder'),
    canvasContainer: document.querySelector('.canvas-container'),
    fileInput: document.getElementById('fileInput'),
    uploadZone: document.getElementById('uploadZone'),
    browseBtn: document.getElementById('browseBtn'),
    uploadSuccess: document.getElementById('uploadSuccess'),
    fileNameText: document.getElementById('fileNameText'),
    removePhotoBtn: document.getElementById('removePhotoBtn'),
    positionControls: document.getElementById('positionControls'),
    zoomSlider: document.getElementById('zoomSlider'),
    zoomVal: document.getElementById('zoomVal'),
    rotateSlider: document.getElementById('rotateSlider'),
    rotateVal: document.getElementById('rotateVal'),
    tabA: document.getElementById('tabA'),
    tabB: document.getElementById('tabB'),
    dynamicInputs: document.getElementById('dynamicInputs'),
    userName: document.getElementById('userName'),
    userStack: document.getElementById('userStack'),
    builderTitle: document.getElementById('builderTitle'),
    regenerateTitleBtn: document.getElementById('regenerateTitleBtn'),
    downloadBtn: document.getElementById('downloadBtn'),
    shareBtn: document.getElementById('shareBtn'),
    landingView: document.getElementById('landingView'),
    builderView: document.getElementById('builderView'),
    startBuilderBtn: document.getElementById('startBuilderBtn'),
    backToHomeBtn: document.getElementById('backToHomeBtn'),
    includeQR: document.getElementById('includeQR'),
    qrLink: document.getElementById('qrLink'),
    qrLinkGroup: document.getElementById('qrLinkGroup')
};

const ctx = el.canvas.getContext('2d');

// Initialize
function init() {
    setupEventListeners();
    generateHackerTitle();
    updateQRImage();
}

// Event Listeners
function setupEventListeners() {
    // Start button on landing page
    el.startBuilderBtn.addEventListener('click', () => {
        el.landingView.classList.add('hidden');
        el.builderView.classList.remove('hidden');
        draw();
    });

    // Back button on builder page
    el.backToHomeBtn.addEventListener('click', () => {
        el.builderView.classList.add('hidden');
        el.landingView.classList.remove('hidden');
    });

    // Optional QR Checkbox and URL input
    el.includeQR.addEventListener('change', (e) => {
        state.includeQR = e.target.checked;
        if (state.includeQR) {
            el.qrLinkGroup.classList.remove('hidden');
        } else {
            el.qrLinkGroup.classList.add('hidden');
        }
        updateQRImage(); // will trigger redraw
    });

    el.qrLink.addEventListener('input', (e) => {
        state.qrLink = e.target.value;
        updateQRImage();
    });

    // Tab switching
    el.tabA.addEventListener('click', () => setFormat('A'));
    el.tabB.addEventListener('click', () => setFormat('B'));

    // Upload handling
    el.browseBtn.addEventListener('click', () => el.fileInput.click());
    el.fileInput.addEventListener('change', handleFileSelect);
    
    // Drag & Drop
    el.uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        el.uploadZone.classList.add('dragover');
    });
    el.uploadZone.addEventListener('dragleave', () => {
        el.uploadZone.classList.remove('dragover');
    });
    el.uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        el.uploadZone.classList.remove('dragover');
        if (e.dataTransfer.files.length) {
            processFile(e.dataTransfer.files[0]);
        }
    });

    el.removePhotoBtn.addEventListener('click', removePhoto);

    // Zoom & Rotate sliders
    el.zoomSlider.addEventListener('input', (e) => {
        state.zoom = parseFloat(e.target.value);
        el.zoomVal.textContent = state.zoom.toFixed(1) + 'x';
        draw();
    });

    el.rotateSlider.addEventListener('input', (e) => {
        state.rotation = parseInt(e.target.value);
        el.rotateVal.textContent = state.rotation + '°';
        draw();
    });

    // Mouse and Touch dragging on Canvas
    el.canvas.addEventListener('mousedown', dragStart);
    window.addEventListener('mousemove', dragMove);
    window.addEventListener('mouseup', dragEnd);

    el.canvas.addEventListener('touchstart', dragStart, { passive: false });
    window.addEventListener('touchmove', dragMove, { passive: false });
    window.addEventListener('touchend', dragEnd);

    // Form inputs
    el.userName.addEventListener('input', (e) => {
        state.userName = e.target.value;
        draw();
    });
    el.userStack.addEventListener('input', (e) => {
        state.userStack = e.target.value;
        draw();
    });
    el.builderTitle.addEventListener('input', (e) => {
        state.builderTitle = e.target.value;
        draw();
    });
    el.regenerateTitleBtn.addEventListener('click', () => {
        generateHackerTitle();
        draw();
    });

    // Export actions
    el.downloadBtn.addEventListener('click', downloadImage);
    el.shareBtn.addEventListener('click', shareOnX);
}

// Generate a random hacker title based on stack selection
function generateHackerTitle() {
    const list = ADJECTIVES[state.userStack] || ADJECTIVES["Fullstack Generalist"];
    const adjective = list[Math.floor(Math.random() * list.length)];
    const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
    state.builderTitle = `${adjective} ${noun}`;
    el.builderTitle.value = state.builderTitle;
}

// Dynamic QR Code Loader using public CORS-enabled API
let qrDebounceTimeout;
function updateQRImage() {
    if (!state.includeQR || !state.qrLink.trim()) {
        state.qrImageElement = null;
        draw();
        return;
    }
    
    clearTimeout(qrDebounceTimeout);
    qrDebounceTimeout = setTimeout(() => {
        // Fetch a high-quality QR code matching the dark-green theme (#041c0f)
        const url = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&color=041c0f&bgcolor=ffffff&data=${encodeURIComponent(state.qrLink.trim())}`;
        const img = new Image();
        img.crossOrigin = "anonymous"; // prevent canvas tainting for downloads/sharing
        img.onload = () => {
            state.qrImageElement = img;
            draw();
        };
        img.onerror = () => {
            console.warn("Failed to load real QR code from API, falling back to mock QR pattern");
            state.qrImageElement = null;
            draw();
        };
        img.src = url;
    }, 300);
}

// Set formatting mode (Format A vs B)
function setFormat(format) {
    if (state.format === format) return;
    state.format = format;

    if (format === 'A') {
        el.tabA.classList.add('active');
        el.tabB.classList.remove('active');
        el.dynamicInputs.classList.add('hidden-fields');
        el.canvasContainer.classList.remove('format-b');
    } else {
        el.tabA.classList.remove('active');
        el.tabB.classList.add('active');
        el.dynamicInputs.classList.remove('hidden-fields');
        el.canvasContainer.classList.add('format-b');
    }

    // Reset offsets when changing formats
    state.offsetX = 0;
    state.offsetY = 0;
    state.zoom = 1.0;
    el.zoomSlider.value = 1.0;
    el.zoomVal.textContent = '1.0x';
    state.rotation = 0;
    el.rotateSlider.value = 0;
    el.rotateVal.textContent = '0°';

    draw();
}

// Handle local file selection
function handleFileSelect(e) {
    if (e.target.files.length) {
        processFile(e.target.files[0]);
    }
}

// File Processing (includes client-side HEIC conversion)
async function processFile(file) {
    state.fileName = file.name;
    const isHEIC = file.name.toLowerCase().endsWith('.heic') || file.type === 'image/heic';
    
    // Show loading
    el.fileNameText.textContent = "Processing image...";
    el.fileNameText.style.color = "var(--cyan)";
    el.uploadSuccess.classList.remove('hidden');
    el.uploadZone.querySelector('.upload-prompt').classList.add('hidden');
    
    let imageBlob = file;

    if (isHEIC) {
        try {
            if (typeof heic2any === 'undefined') {
                throw new Error("HEIC converter library not loaded.");
            }
            const converted = await heic2any({
                blob: file,
                toType: 'image/jpeg',
                quality: 0.8
            });
            imageBlob = Array.isArray(converted) ? converted[0] : converted;
            state.fileName = file.name.replace(/\.[^/.]+$/, "") + ".jpg";
        } catch (err) {
            console.error("HEIC Conversion failed: ", err);
            alert("Failed to process HEIC file. Please upload a standard JPG, PNG, or WEBP image.");
            removePhoto();
            return;
        }
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            state.image = img;
            
            // Set canvas size depending on format
            updateCanvasDimensions();
            
            // Reset drag offsets
            state.offsetX = 0;
            state.offsetY = 0;
            state.zoom = 1.0;
            el.zoomSlider.value = 1.0;
            el.zoomVal.textContent = '1.0x';
            state.rotation = 0;
            el.rotateSlider.value = 0;
            el.rotateVal.textContent = '0°';

            // Show canvas and enable buttons
            el.canvas.style.display = 'block';
            el.canvasPlaceholder.style.display = 'none';
            el.positionControls.classList.remove('hidden');
            el.downloadBtn.removeAttribute('disabled');
            el.shareBtn.removeAttribute('disabled');
            
            // Update UI success text
            el.fileNameText.textContent = state.fileName;
            el.fileNameText.style.color = "var(--success)";
            
            draw();
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(imageBlob);
}

// Reset photo state
function removePhoto() {
    state.image = null;
    state.fileName = '';
    el.fileInput.value = '';
    
    el.canvas.style.display = 'none';
    el.canvasPlaceholder.style.display = 'flex';
    el.positionControls.classList.add('hidden');
    el.uploadSuccess.classList.add('hidden');
    el.uploadZone.querySelector('.upload-prompt').classList.remove('hidden');
    el.downloadBtn.setAttribute('disabled', 'true');
    el.shareBtn.setAttribute('disabled', 'true');
}

// Set internal canvas resolution based on selected format
function updateCanvasDimensions() {
    if (state.format === 'A') {
        el.canvas.width = 1080;
        el.canvas.height = 1080;
    } else {
        el.canvas.width = 1200;
        el.canvas.height = 675;
    }
}

// Drag & Drop / Pan photo triggers
function dragStart(e) {
    if (!state.image) return;
    state.isDragging = true;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    state.startX = clientX;
    state.startY = clientY;
    e.preventDefault();
}

function dragMove(e) {
    if (!state.isDragging) return;
    
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    const dx = clientX - state.startX;
    const dy = clientY - state.startY;

    // Scale dragging speed with canvas preview ratio for a natural dragging feel
    const rect = el.canvas.getBoundingClientRect();
    const scaleFactorX = el.canvas.width / rect.width;
    const scaleFactorY = el.canvas.height / rect.height;

    state.offsetX += dx * scaleFactorX;
    state.offsetY += dy * scaleFactorY;

    state.startX = clientX;
    state.startY = clientY;

    draw();
    e.preventDefault();
}

function dragEnd() {
    state.isDragging = false;
}

// --- Drawing Engine ---
function draw() {
    if (!state.image) return;
    
    updateCanvasDimensions();
    ctx.clearRect(0, 0, el.canvas.width, el.canvas.height);

    if (state.format === 'A') {
        drawFormatA();
    } else {
        drawFormatB();
    }
}

// FORMAT A: PFP OVERLAY (1080x1080)
function drawFormatA() {
    const size = 1080;
    
    // 1. Draw User Photo Masked in a Circular frame
    ctx.save();
    
    // Create Circle Mask
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 490, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    
    // Draw Image with transforms (centered)
    ctx.translate(size / 2, size / 2);
    ctx.rotate(state.rotation * Math.PI / 180);
    ctx.translate(state.offsetX, state.offsetY);
    ctx.scale(state.zoom, state.zoom);
    
    // Fit photo cover-style
    const imgRatio = state.image.width / state.image.height;
    let drawW, drawH;
    if (imgRatio > 1) {
        drawH = 1000;
        drawW = 1000 * imgRatio;
    } else {
        drawW = 1000;
        drawH = 1000 / imgRatio;
    }
    
    ctx.drawImage(state.image, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    // 2. Draw Branded Overlay Graphics
    // Outer Canary Yellow Ring
    ctx.save();
    ctx.strokeStyle = '#FFDE4D';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 490, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Inner Bougainvillea Pink Ring
    ctx.save();
    ctx.strokeStyle = '#D9267C';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 475, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Tech Crosshairs and Corner Decorations (Programmatic Vector overlay)
    drawCyberBrackets(size);

    // 3. Draw Header Title Bar / Ribbon at bottom
    ctx.save();
    // Glassy Ribbon Background (Deep Bottle Green)
    const ribbonY = 880;
    const ribbonH = 130;
    const ribbonW = 760;
    const ribbonX = (size - ribbonW) / 2;
    
    // Path for ribbon with diagonal cropped edges
    ctx.beginPath();
    ctx.moveTo(ribbonX + 25, ribbonY);
    ctx.lineTo(ribbonX + ribbonW - 25, ribbonY);
    ctx.lineTo(ribbonX + ribbonW, ribbonY + 25);
    ctx.lineTo(ribbonX + ribbonW, ribbonY + ribbonH);
    ctx.lineTo(ribbonX, ribbonY + ribbonH);
    ctx.lineTo(ribbonX, ribbonY + 25);
    ctx.closePath();
    
    ctx.fillStyle = 'rgba(4, 28, 15, 0.92)';
    ctx.fill();
    ctx.strokeStyle = '#FFDE4D';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();

    // Ribbon Texts
    ctx.save();
    ctx.textAlign = 'center';
    
    // HH GOA Title (Canary Yellow)
    ctx.font = '900 48px "Orbitron", sans-serif';
    ctx.fillStyle = '#FFDE4D';
    ctx.fillText('HH GOA 2026', size / 2, ribbonY + 55);
    
    // BUILDER sub-header (Bougainvillea Pink)
    ctx.font = '600 24px "Space Grotesk", monospace';
    ctx.fillStyle = '#D9267C';
    ctx.letterSpacing = '8px';
    ctx.fillText('BUILDER', size / 2 + 4, ribbonY + 98); // shift offset slightly for letterSpacing centering
    ctx.restore();
}

// FORMAT B: BUILDER ID CARD (1200x675)
function drawFormatB() {
    const W = 1200;
    const H = 675;

    // 1. Draw Card Background
    // Deep Bottle Green gradient
    const cardGrad = ctx.createLinearGradient(0, 0, W, H);
    cardGrad.addColorStop(0, '#041C0F');
    cardGrad.addColorStop(1, '#010E07');
    ctx.fillStyle = cardGrad;
    ctx.fillRect(0, 0, W, H);

    // Technical Grid Lines (Canary Yellow)
    ctx.strokeStyle = 'rgba(255, 222, 77, 0.04)';
    ctx.lineWidth = 1;
    const gridSize = 45;
    for (let x = 0; x < W; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
    }
    for (let y = 0; y < H; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
    }

    // Diagonal Accent Bar on Right Side (Pink to Yellow)
    ctx.save();
    const grad = ctx.createLinearGradient(W - 80, 0, W, H);
    grad.addColorStop(0, '#D9267C'); // Bougainvillea Pink
    grad.addColorStop(1, '#FFDE4D'); // Canary Yellow
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(W - 40, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, H);
    ctx.lineTo(W - 120, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 2. Draw Photo Bounding Box (Left Panel)
    const photoX = 75;
    const photoY = 80;
    const photoW = 380;
    const photoH = 515;

    // User Photo Mask & Render
    ctx.save();
    ctx.beginPath();
    ctx.rect(photoX, photoY, photoW, photoH);
    ctx.closePath();
    ctx.clip();

    ctx.translate(photoX + photoW / 2, photoY + photoH / 2);
    ctx.rotate(state.rotation * Math.PI / 180);
    ctx.translate(state.offsetX, state.offsetY);
    ctx.scale(state.zoom, state.zoom);

    // Fit photo cover-style
    const imgRatio = state.image.width / state.image.height;
    const targetRatio = photoW / photoH;
    let drawW, drawH;
    
    if (imgRatio > targetRatio) {
        drawH = photoH;
        drawW = photoH * imgRatio;
    } else {
        drawW = photoW;
        drawH = photoW / imgRatio;
    }

    ctx.drawImage(state.image, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    // Photo Box Border (Canary Yellow)
    ctx.save();
    ctx.strokeStyle = '#FFDE4D';
    ctx.lineWidth = 4;
    ctx.strokeRect(photoX, photoY, photoW, photoH);
    ctx.restore();

    // ID Photo Corner brackets
    drawPhotoBrackets(photoX, photoY, photoW, photoH);

    // 3. Right Panel - Badge Details
    const detailsX = 510;
    
    // "HH GOA 2026" Brand Title (Canary Yellow)
    ctx.save();
    ctx.font = '900 58px "Orbitron", sans-serif';
    ctx.fillStyle = '#FFDE4D';
    ctx.fillText('HH GOA 2026', detailsX, 135);
    
    ctx.font = '600 15px "Space Grotesk", monospace';
    ctx.fillStyle = '#D9267C'; // Bougainvillea Pink
    ctx.letterSpacing = '4px';
    ctx.fillText('HACKER HOUSE // BUILDER PASS', detailsX, 170);
    ctx.restore();

    // Fields Divider
    ctx.strokeStyle = 'rgba(255, 222, 77, 0.15)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(detailsX, 205);
    ctx.lineTo(W - 180, 205);
    ctx.stroke();

    // Details Grid Layout
    const startDetailsY = 250;
    const rowHeight = 90;

    // Field 1: Name (White)
    const nameVal = state.userName.trim() ? state.userName.toUpperCase() : "ANONYMOUS BUILDER";
    drawBadgeField("NAME / ALIAS", nameVal, detailsX, startDetailsY, '#FFFFFF', '38px "Orbitron", sans-serif');

    // Field 2: Primary Stack (Canary Yellow)
    drawBadgeField("PRIMARY STACK", state.userStack.toUpperCase(), detailsX, startDetailsY + rowHeight, '#FFDE4D', '22px "Space Grotesk", monospace');

    // Field 3: Hacker Title (Bougainvillea Pink)
    drawBadgeField("HACKER TITLE", state.builderTitle.toUpperCase(), detailsX, startDetailsY + (rowHeight * 2), '#D9267C', '24px "Outfit", sans-serif');

    // 4. Decorative Elements (QR code, barcode, dates)
    // 4. Optional QR code
    const qrX = detailsX;
    const qrY = 525;
    let detailsOffset = 0;

    if (state.includeQR) {
        detailsOffset = 90; // offset details text to the right to make space for QR
        if (state.qrImageElement) {
            // Draw real scannable QR Code
            ctx.drawImage(state.qrImageElement, qrX, qrY, 70, 70);
        } else {
            // Draw fallback mock QR Code if image is loading
            drawMockQRCode(qrX, qrY, 70);
        }
    }

    // Badge Serial & Location (Auto-aligned dynamically)
    ctx.save();
    ctx.font = '500 12px "Space Grotesk", monospace';
    ctx.fillStyle = '#92C5A5';
    ctx.fillText('STATUS // CERTIFIED BUILDER', qrX + detailsOffset, qrY + 20);
    ctx.fillText('LOC // GOA, INDIA', qrX + detailsOffset, qrY + 40);
    ctx.fillText('DATE // 28-31 OCT 2026', qrX + detailsOffset, qrY + 60);
    ctx.restore();

    // 5. Draw Branded Graphic Outlines (Coconut Trees & Fishing Boats)
    drawCoconutTree(ctx, 1060, 80, 0.9);
    drawFishingBoat(ctx, 425, 570, 0.8);
    drawFishingBoat(ctx, 1000, 480, 0.7);
}

// Helpers for Drawing Elements
function drawBadgeField(label, value, x, y, valColor, valFont) {
    ctx.save();
    // Draw Label
    ctx.font = '500 12px "Space Grotesk", monospace';
    ctx.fillStyle = '#92C5A5'; // Light Sage Green
    ctx.letterSpacing = '2px';
    ctx.fillText(label, x, y);

    // Draw Value
    ctx.font = valFont;
    ctx.fillStyle = valColor;
    ctx.fillText(value, x, y + 35);
    ctx.restore();
}

function drawCyberBrackets(size) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 222, 77, 0.22)'; // Canary Yellow
    ctx.lineWidth = 3;
    const bracketSize = 40;
    const pad = 90;

    // Top-Left
    ctx.beginPath();
    ctx.moveTo(pad + bracketSize, pad);
    ctx.lineTo(pad, pad);
    ctx.lineTo(pad, pad + bracketSize);
    ctx.stroke();

    // Top-Right
    ctx.beginPath();
    ctx.moveTo(size - pad - bracketSize, pad);
    ctx.lineTo(size - pad, pad);
    ctx.lineTo(size - pad, pad + bracketSize);
    ctx.stroke();

    // Bottom-Left
    ctx.beginPath();
    ctx.moveTo(pad + bracketSize, size - pad);
    ctx.lineTo(pad, size - pad);
    ctx.lineTo(pad, size - pad - bracketSize);
    ctx.stroke();

    // Bottom-Right
    ctx.beginPath();
    ctx.moveTo(size - pad - bracketSize, size - pad);
    ctx.lineTo(size - pad, size - pad);
    ctx.lineTo(size - pad, size - pad - bracketSize);
    ctx.stroke();
    
    ctx.restore();
}

function drawPhotoBrackets(x, y, w, h) {
    ctx.save();
    ctx.strokeStyle = '#D9267C';
    ctx.lineWidth = 2;
    const len = 20;
    const pad = 10;

    // Top-Left
    ctx.beginPath();
    ctx.moveTo(x + pad, y + pad + len);
    ctx.lineTo(x + pad, y + pad);
    ctx.lineTo(x + pad + len, y + pad);
    ctx.stroke();

    // Bottom-Right
    ctx.beginPath();
    ctx.moveTo(x + w - pad, y + h - pad - len);
    ctx.lineTo(x + w - pad, y + h - pad);
    ctx.lineTo(x + w - pad - len, y + h - pad);
    ctx.stroke();
    ctx.restore();
}

function drawMockBarcode(x, y, w, h) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    
    // Seeded random for consistent barcode lines
    let currentX = x;
    const seed = 42;
    let nextRandom = () => {
        let x = Math.sin(currentX) * 10000;
        return x - Math.floor(x);
    };

    while (currentX < x + w) {
        const lineW = Math.floor(nextRandom() * 4) + 1; // 1 to 4 px wide
        const spaceW = Math.floor(nextRandom() * 5) + 1; // 1 to 5 px wide
        ctx.fillRect(currentX, y, lineW, h);
        currentX += lineW + spaceW;
    }
    
    ctx.restore();
}

function drawMockQRCode(x, y, size) {
    ctx.save();
    // Base is white
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y, size, size);

    // Markers/pattern: #041C0F
    ctx.fillStyle = '#041C0F';
    
    const sqSize = 18;
    const border = 4;
    
    // Outer squares of corners
    ctx.fillRect(x + border, y + border, sqSize, sqSize);
    ctx.fillRect(x + size - border - sqSize, y + border, sqSize, sqSize);
    ctx.fillRect(x + border, y + size - border - sqSize, sqSize, sqSize);

    // White inner part of corner squares
    ctx.fillStyle = '#FFFFFF';
    const midSqSize = 12;
    const midOffset = (sqSize - midSqSize) / 2;
    ctx.fillRect(x + border + midOffset, y + border + midOffset, midSqSize, midSqSize);
    ctx.fillRect(x + size - border - sqSize + midOffset, y + border + midOffset, midSqSize, midSqSize);
    ctx.fillRect(x + border + midOffset, y + size - border - sqSize + midOffset, midSqSize, midSqSize);

    // Dark center of corner squares
    ctx.fillStyle = '#041C0F';
    const innerSqSize = 6;
    const innerOffset = (sqSize - innerSqSize) / 2;
    ctx.fillRect(x + border + innerOffset, y + border + innerOffset, innerSqSize, innerSqSize);
    ctx.fillRect(x + size - border - sqSize + innerOffset, y + border + innerOffset, innerSqSize, innerSqSize);
    ctx.fillRect(x + border + innerOffset, y + size - border - sqSize + innerOffset, innerSqSize, innerSqSize);

    // Fill inner pixels randomly with #041C0F
    ctx.fillStyle = '#041C0F';
    const pSize = 3;
    for (let px = x + border; px < x + size - border; px += pSize) {
        for (let py = y + border; py < y + size - border; py += pSize) {
            // Avoid overlaying corner squares
            const isLeftCol = px < x + border + sqSize + 2;
            const isRightCol = px > x + size - border - sqSize - 2;
            const isTopRow = py < y + border + sqSize + 2;
            const isBottomRow = py > y + size - border - sqSize - 2;
            if (isLeftCol && (isTopRow || isBottomRow)) continue;
            if (isRightCol && isTopRow) continue;

            if (Math.random() > 0.5) {
                ctx.fillRect(px, py, pSize, pSize);
            }
        }
    }
    ctx.restore();
}

// Generate simple hash based on user name for barcode look
function getDeterministicHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash).toString().substring(0, 5).padEnd(5, '0');
}

// Download Canvas Output
function downloadImage() {
    if (!state.image) return;

    const dataUrl = el.canvas.toDataURL('image/png');
    const nameSlug = state.userName.trim() ? state.userName.toLowerCase().replace(/[^a-z0-9]/g, '_') : 'builder';
    const filename = `hh_goa_2026_${state.format === 'A' ? 'pfp' : 'badge'}_${nameSlug}.png`;

    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Share on X
async function shareOnX() {
    if (!state.image) return;

    const originalBtnText = el.shareBtn.innerHTML;
    
    try {
        // Change button to loading state
        el.shareBtn.disabled = true;
        el.shareBtn.innerHTML = `
            <svg class="btn-icon spinning" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 6px;">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"></path>
            </svg>
            Generating link...
        `;

        const dataUrl = el.canvas.toDataURL('image/png');

        const response = await fetch('/api/share', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                image: dataUrl,
                name: state.userName
            })
        });

        if (!response.ok) {
            throw new Error('API request failed');
        }

        const data = await response.json();
        
        // Construct share URL pointing to our rewrite path /share/:id
        const shareUrl = `${window.location.origin}/share/${data.shareId}`;
        const caption = `Just generated my HH Goa 2026 ${state.format === 'A' ? 'PFP Frame' : 'Builder Card'}! Let's build! 🌊🚀 %23FrameInGoa`;
        
        const xIntent = `https://twitter.com/intent/tweet?text=${caption}&url=${encodeURIComponent(shareUrl)}`;
        window.open(xIntent, '_blank');
    } catch (err) {
        console.warn('Dynamic sharing failed (using fallback method):', err);
        
        // Fallback to manual share
        const caption = `Just generated my HH Goa 2026 ${state.format === 'A' ? 'PFP Frame' : 'Builder Card'}! Let's build! 🌊🚀 %23FrameInGoa`;
        const shareUrl = window.location.origin;
        const xIntent = `https://twitter.com/intent/tweet?text=${caption}&url=${encodeURIComponent(shareUrl)}`;
        
        window.open(xIntent, '_blank');
        alert("Link generation failed. Twitter opened! Please attach your downloaded image to your post to display your card. 🚀");
    } finally {
        el.shareBtn.disabled = false;
        el.shareBtn.innerHTML = originalBtnText;
    }
}

// Run
window.addEventListener('DOMContentLoaded', init);

// Coconut Tree Drawing Helper (Aesthetic Canary Yellow outlines)
function drawCoconutTree(ctx, x, y, scale) {
    ctx.save();
    ctx.strokeStyle = '#FFDE4D';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Trunk (Thick, smooth curve)
    ctx.beginPath();
    ctx.moveTo(15, 90);
    ctx.quadraticCurveTo(5, 45, 15, 5);
    ctx.lineWidth = 5.5;
    ctx.stroke();

    // Leaves (Stylized long droop lines with detailed frond offsets)
    ctx.lineWidth = 2.5;
    const leafRoots = [
        { endX: -25, endY: -15, cpX: -10, cpY: -20 }, // leaf 1 (top-left)
        { endX: -30, endY: 15,  cpX: -15, cpY: 0 },   // leaf 2 (mid-left)
        { endX: 55,  endY: -5,  cpX: 35,  cpY: -15 },  // leaf 3 (top-right)
        { endX: 45,  endY: 25,  cpX: 30,  cpY: 10 },   // leaf 4 (mid-right)
        { endX: 10,  endY: -35, cpX: 12,  cpY: -25 }   // leaf 5 (center-top)
    ];

    leafRoots.forEach(l => {
        // Main leaf stem
        ctx.beginPath();
        ctx.moveTo(15, 5);
        ctx.quadraticCurveTo(l.cpX, l.cpY, l.endX, l.endY);
        ctx.stroke();

        // Draw small frond lines hanging off the stem for realistic palm texture
        ctx.lineWidth = 1.5;
        for (let t = 0.2; t <= 1.0; t += 0.15) {
            // Get point coordinates along the quadratic curve stem
            const px = (1 - t) * (1 - t) * 15 + 2 * (1 - t) * t * l.cpX + t * t * l.endX;
            const py = (1 - t) * (1 - t) * 5 + 2 * (1 - t) * t * l.cpY + t * t * l.endY;
            
            // Draw short, angled drop line
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(px - 3, py + 8);
            ctx.stroke();
        }
        ctx.lineWidth = 2.5; // restore stem width
    });

    // Coconuts at the base of the crown
    ctx.beginPath();
    ctx.arc(8, 12, 5, 0, Math.PI * 2);
    ctx.arc(20, 14, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#041C0F'; // solid mask to block out trunk behind it
    ctx.fill();
    ctx.stroke();

    ctx.restore();
}

// Fishing Boat Drawing Helper (Aesthetic Canary Yellow outlines)
function drawFishingBoat(ctx, x, y, scale) {
    ctx.save();
    ctx.strokeStyle = '#FFDE4D';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Sleek curved Hull
    ctx.beginPath();
    ctx.moveTo(0, 15);
    ctx.quadraticCurveTo(30, 28, 60, 15); // curved bottom
    ctx.lineTo(52, 28);
    ctx.lineTo(8, 28);
    ctx.closePath();
    ctx.stroke();

    // Mast (thin vertical guide line)
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(30, 17);
    ctx.lineTo(30, -25);
    ctx.stroke();

    // Wind-blown Main Sail (smooth bezier/quadratic curve)
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(32, -22);
    ctx.quadraticCurveTo(50, -5, 52, 10);
    ctx.lineTo(32, 10);
    ctx.closePath();
    ctx.stroke();

    // Wind-blown Jib Sail (front sail)
    ctx.beginPath();
    ctx.moveTo(28, -17);
    ctx.quadraticCurveTo(12, -2, 10, 10);
    ctx.lineTo(28, 10);
    ctx.closePath();
    ctx.stroke();

    // Flag on top of mast
    ctx.beginPath();
    ctx.moveTo(30, -25);
    ctx.lineTo(40, -22);
    ctx.lineTo(30, -19);
    ctx.stroke();

    // Wave lines below the boat (smooth ripples)
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-15, 34);
    ctx.quadraticCurveTo(5, 30, 25, 34);
    ctx.quadraticCurveTo(45, 38, 65, 34);
    ctx.quadraticCurveTo(80, 30, 95, 34);
    ctx.stroke();

    ctx.restore();
}
