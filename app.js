document.addEventListener('DOMContentLoaded', () => {
    // 1. Core Elements
    const video = document.getElementById('webcam');
    const canvas = document.getElementById('capture-canvas');
    const ctx = canvas.getContext('2d');
    const startBtn = document.getElementById('start-btn');
    const downloadBtn = document.getElementById('download-btn');
    const modeBtns = document.querySelectorAll('.mode-btn');
    const countdownEl = document.getElementById('countdown');
    const flashEl = document.getElementById('flash');
    const slotsContainer = document.getElementById('photo-slots');
    const bubblesContainer = document.getElementById('bubbles-container');
    const strip = document.getElementById('film-strip');

    // Filter Elements
    const filterBtns = document.querySelectorAll('.filter-btn');
    const vibeOverlay = document.getElementById('vibe-overlay');
    const stickerOverlay = document.getElementById('sticker-overlay');
    const themeBtn = document.getElementById('theme-btn');

    let photoCount = 4;
    let capturedPhotos = [];
    let isShooting = false;
    let activeVibe = 'none';
    let activeFrameColor = '#ffffff';
    let activeTheme = 'none';

    const vibeMap = {
        'pink': 'vibe-pink',
        'blue': 'vibe-blue',
        'dark': 'vibe-dark',
        'none': ''
    };

    // 2. Initialize Camera
    async function initCamera() {
        try {
            // Request 4K resolution for maximum clarity
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 3840 },
                    height: { ideal: 2160 },
                    facingMode: "user"
                }
            });
            video.srcObject = stream;
        } catch (err) {
            console.warn("4K Camera not available, falling back to 1080p:", err);
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { width: 1920, height: 1080, facingMode: "user" }
                });
                video.srcObject = stream;
            } catch (err2) {
                console.error("Camera error:", err2);
                alert("Please allow camera access! 🐠");
            }
        }
    }

    // 3. Background Animations
    function createBubbles() {
        for (let i = 0; i < 40; i++) {
            const bubble = document.createElement('div');
            bubble.className = 'bubble';
            const size = Math.random() * 30 + 10;
            bubble.style.width = `${size}px`;
            bubble.style.height = `${size}px`;
            bubble.style.left = `${Math.random() * 100}%`;
            bubble.style.bottom = `-50px`;
            bubblesContainer.appendChild(bubble);
            animateBubble(bubble);
        }
    }

    function animateBubble(el) {
        anime({
            targets: el,
            translateY: -window.innerHeight - 100,
            translateX: () => anime.random(-50, 50),
            opacity: [0.6, 0.1],
            duration: () => anime.random(5000, 10000),
            easing: 'linear',
            complete: () => {
                el.style.bottom = '-50px';
                el.style.left = `${Math.random() * 100}%`;
                animateBubble(el);
            }
        });
    }


    // 4. App Logic
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeVibe = btn.dataset.vibe;
            vibeOverlay.className = 'vibe-overlay ' + (vibeMap[activeVibe] || '');
        });
    });

    function makeDraggable(el) {
        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;

        el.addEventListener('mousedown', dragMouseDown);
        el.addEventListener('touchstart', dragTouchStart, { passive: false });

        function dragMouseDown(e) {
            if (e.target.classList.contains('sticker-remove')) return;
            e.preventDefault();
            pos3 = e.clientX;
            pos4 = e.clientY;
            document.onmouseup = closeDragElement;
            document.onmousemove = elementDrag;
        }

        function dragTouchStart(e) {
            pos3 = e.touches[0].clientX;
            pos4 = e.touches[0].clientY;
            document.ontouchend = closeDragElement;
            document.ontouchmove = elementTouchMove;
        }

        function elementDrag(e) {
            e.preventDefault();
            pos1 = pos3 - e.clientX;
            pos2 = pos4 - e.clientY;
            pos3 = e.clientX;
            pos4 = e.clientY;
            updatePosition();
        }

        function elementTouchMove(e) {
            pos1 = pos3 - e.touches[0].clientX;
            pos2 = pos4 - e.touches[0].clientY;
            pos3 = e.touches[0].clientX;
            pos4 = e.touches[0].clientY;
            updatePosition();
        }

        function updatePosition() {
            const stripRect = strip.getBoundingClientRect();
            let newTop = el.offsetTop - pos2;
            let newLeft = el.offsetLeft - pos1;

            // Constrain within strip
            newTop = Math.max(0, Math.min(newTop, stripRect.height - 40));
            newLeft = Math.max(0, Math.min(newLeft, stripRect.width - 40));

            el.style.top = newTop + "px";
            el.style.left = newLeft + "px";
        }

        function closeDragElement() {
            document.onmouseup = null;
            document.onmousemove = null;
            document.ontouchend = null;
            document.ontouchmove = null;
        }
    }

    // Customization Logic
    const frameBtns = document.querySelectorAll('.frame-btn');
    const stickerBtns = document.querySelectorAll('.sticker-btn');
    const colorPicker = document.getElementById('custom-color-picker');
    const customPanel = document.getElementById('custom-panel');

    frameBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            frameBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeFrameColor = btn.dataset.color;
            strip.style.backgroundColor = activeFrameColor;
        });
    });

    colorPicker.addEventListener('input', (e) => {
        activeFrameColor = e.target.value;
        strip.style.backgroundColor = activeFrameColor;
        frameBtns.forEach(b => b.classList.remove('active'));
    });

    stickerBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const theme = btn.dataset.theme;

            const themeIcons = {
                'girlypop': ['💖', '🍒', '🎀', '✨', '🍓', '🍭', '🌸', '👛'],
                'cute': ['🧸', '🥐', '🌟', '🍼', '🍯', '🥯', '🥞', '🥨'],
                'jellycat': ['🐱', '🧁', '🎈', '🍮', '🐶', '🐼', '🐭', '🐰'],
                'mofusand': ['🍤', '🦈', '🐈', '🎏', '🥤', '🍔', '🍣', '🍱'],
                'shinchan': ['🐘', '🍫', '🍘', '🦖', '⚽', '🏃', '🐶', '🍭'],
                'miffy': ['🐰', '🍎', '🌻', '🚲', '🪁', '🥕', '🎨', '👒']
            };

            if (theme === 'none') {
                strip.querySelectorAll('.deco-sticker').forEach(s => s.remove());
                activeTheme = 'none';
                stickerBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                return;
            }

            const icons = themeIcons[theme];
            if (!icons) return;

            const isFirst = activeTheme !== theme;
            activeTheme = theme;
            stickerBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const countToAdd = isFirst ? 4 : 1;

            for (let i = 0; i < countToAdd; i++) {
                const sticker = document.createElement('div');
                sticker.className = 'deco-sticker';
                sticker.innerHTML = `<span class="sticker-icon">${icons[Math.floor(Math.random() * icons.length)]}</span><div class="sticker-remove">×</div>`;

                // Add removal logic
                sticker.querySelector('.sticker-remove').addEventListener('click', (e) => {
                    e.stopPropagation();
                    sticker.remove();
                });

                sticker.style.top = `${20 + Math.random() * 60}%`;
                sticker.style.left = `${10 + Math.random() * 70}%`;
                const rot = Math.random() * 40 - 20;
                sticker.style.transform = `rotate(${rot}deg)`;

                strip.appendChild(sticker);
                makeDraggable(sticker);
            }
        });
    });

    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (isShooting) return;
            modeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            photoCount = parseInt(btn.dataset.count);
            updateSlots();
        });
    });

    function updateSlots() {
        slotsContainer.innerHTML = '';
        capturedPhotos = [];
        slotsContainer.className = 'photo-slots' + (photoCount === 8 ? ' grid-mode' : '');
        for (let i = 0; i < photoCount; i++) {
            const slot = document.createElement('div');
            slot.className = 'photo-slot';
            slot.id = `slot-${i}`;
            slotsContainer.appendChild(slot);
        }
        downloadBtn.style.display = 'none';
        customPanel.style.display = 'none';
    }

    startBtn.addEventListener('click', async () => {
        if (isShooting) return;
        isShooting = true;
        startBtn.disabled = true;
        capturedPhotos = [];

        for (let i = 0; i < photoCount; i++) {
            await countdown(3);
            await capturePhoto(i);
        }

        isShooting = false;
        startBtn.disabled = false;
        startBtn.textContent = 'RETAKE';
        downloadBtn.style.display = 'block';
        customPanel.style.display = 'block';
    });

    function countdown(seconds) {
        return new Promise(resolve => {
            let current = seconds;
            countdownEl.textContent = current;
            const timer = setInterval(() => {
                current--;
                if (current > 0) {
                    countdownEl.textContent = current;
                    anime({ targets: countdownEl, scale: [1.5, 1], opacity: [0, 1], duration: 400 });
                } else {
                    clearInterval(timer);
                    countdownEl.textContent = '';
                    resolve();
                }
            }, 1000);
            anime({ targets: countdownEl, scale: [1.5, 1], opacity: [0, 1], duration: 400 });
        });
    }

    async function capturePhoto(index) {
        flashEl.style.opacity = '1';
        anime({ targets: flashEl, opacity: 0, duration: 400 });

        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;

        // Draw Video (Mirrored)
        ctx.save();
        ctx.scale(-1, 1);
        ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
        ctx.restore();

        // Apply Vibe (Color Grades)
        if (activeVibe === 'pink') {
            ctx.fillStyle = 'rgba(255, 182, 193, 0.15)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else if (activeVibe === 'blue') {
            ctx.fillStyle = 'rgba(0, 242, 255, 0.1)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else if (activeVibe === 'dark') {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }


        const dataUrl = canvas.toDataURL('image/png');
        capturedPhotos.push(dataUrl);

        const slot = document.getElementById(`slot-${index}`);
        slot.innerHTML = `<img src="${dataUrl}" style="width:100%; height:100%; object-fit:cover;">`;
    }

    downloadBtn.addEventListener('click', async () => {
        const stripCanvas = document.createElement('canvas');
        const sCtx = stripCanvas.getContext('2d');

        // Massive resolution upgrade for 4K Sharpness (4x Scale)
        const MULT = 4;
        const pw = 600 * MULT, ph = 450 * MULT, pad = 60 * MULT, hs = 150 * MULT, fs = 150 * MULT;

        stripCanvas.width = photoCount === 4 ? pw + (pad * 2) : (pw * 2) + (pad * 3);
        stripCanvas.height = hs + (Math.ceil(photoCount / (photoCount === 4 ? 1 : 2)) * (ph + pad)) + fs;

        // Draw Background (Frame Color)
        sCtx.fillStyle = activeFrameColor;
        sCtx.fillRect(0, 0, stripCanvas.width, stripCanvas.height);

        // Header Title
        sCtx.fillStyle = (activeFrameColor === '#1a1a1a' || activeFrameColor === '#800000' || activeFrameColor === '#800020') ? '#ffffff' : '#4a90e2';
        sCtx.font = `bold ${80 * MULT}px Syne`;
        sCtx.textAlign = 'center';
        sCtx.fillText('AQUABOOTH', stripCanvas.width / 2, pad + (70 * MULT));

        // Draw Photos
        for (let i = 0; i < capturedPhotos.length; i++) {
            const img = new Image();
            img.src = capturedPhotos[i];
            await new Promise(r => img.onload = r);
            const x = photoCount === 4 ? pad : pad + (i % 2) * (pw + pad);
            const y = hs + Math.floor(i / (photoCount === 4 ? 1 : 2)) * (ph + pad);
            sCtx.drawImage(img, x, y, pw, ph);
        }

        // Decoration Stickers (Bake them into canvas)
        const stripStickers = strip.querySelectorAll('.deco-sticker');
        const canvasScale = stripCanvas.width / strip.offsetWidth;

        stripStickers.forEach(stk => {
            const rect = stk.getBoundingClientRect();
            const stripRect = strip.getBoundingClientRect();

            const relX = (rect.left - stripRect.left) / stripRect.width;
            const relY = (rect.top - stripRect.top) / stripRect.height;

            const x = relX * stripCanvas.width;
            const y = relY * stripCanvas.height;

            sCtx.font = `${Math.round(45 * canvasScale)}px serif`;
            sCtx.textAlign = 'center';
            sCtx.textBaseline = 'middle';

            const style = window.getComputedStyle(stk);
            const matrix = new DOMMatrixReadOnly(style.transform);
            const angle = Math.atan2(matrix.b, matrix.a);
            const offset = (45 * canvasScale) / 2;

            sCtx.save();
            sCtx.translate(x + offset, y + offset);
            sCtx.rotate(angle);
            sCtx.fillText(stk.querySelector('.sticker-icon').textContent, 0, 0);
            sCtx.restore();
        });

        const link = document.createElement('a');
        link.download = `aqua-${Date.now()}.png`;
        link.href = stripCanvas.toDataURL();
        link.click();
    });

    // Init
    anime({
        targets: '.loader-bar', width: '100%', duration: 1000, easing: 'linear',
        complete: () => {
            document.getElementById('loader').style.opacity = 0;
            setTimeout(() => {
                document.getElementById('loader').style.display = 'none';
                initCamera();
                createBubbles();
                updateSlots();
            }, 500);
        }
    });
});
