/* ==========================================================================
   YOUTUBE AUDIO CONTROLLER (BG MUSIC)
   ========================================================================== */
// Load the YouTube IFrame Player API asynchronously
const tag = document.createElement('script');
tag.src = "https://www.youtube.com/iframe_api";
const firstScriptTag = document.getElementsByTagName('script')[0];
firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

let ytPlayer;
let musicStarted = false;

// The YouTube IFrame API calls this when ready
function onYouTubeIframeAPIReady() {
    ytPlayer = new YT.Player('bg-music-player', {
        videoId: '7KKVb0_IdD4',
        playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            rel: 0,
            modestbranding: 1,
            iv_load_policy: 3,
            loop: 1,
            playlist: '7KKVb0_IdD4', // Required for loop in YT IFrame
            origin: window.location.origin
        },
        events: {
            onReady: onPlayerReady,
            onStateChange: onPlayerStateChange
        }
    });
}

function onPlayerReady(event) {
    // Player is loaded and ready, but autoplay is blocked until user interaction
    console.log("YouTube Player Ready");
}

function onPlayerStateChange(event) {
    const audioBtn = document.getElementById('btn-toggle-audio');
    if (event.data === YT.PlayerState.PLAYING) {
        audioBtn.classList.add('playing');
        audioBtn.classList.remove('muted');
    } else {
        audioBtn.classList.remove('playing');
    }
}

function startBackgroundMusic() {
    if (ytPlayer && typeof ytPlayer.playVideo === 'function' && !musicStarted) {
        ytPlayer.playVideo();
        ytPlayer.unMute();
        musicStarted = true;
        
        // Show the audio control widget
        const audioWidget = document.getElementById('audio-control');
        audioWidget.classList.add('visible');
    }
}

function toggleMusic() {
    const audioBtn = document.getElementById('btn-toggle-audio');
    if (ytPlayer && typeof ytPlayer.isMuted === 'function') {
        if (ytPlayer.isMuted()) {
            ytPlayer.unMute();
            ytPlayer.playVideo();
            audioBtn.classList.remove('muted');
            audioBtn.classList.add('playing');
        } else {
            ytPlayer.mute();
            audioBtn.classList.add('muted');
            audioBtn.classList.remove('playing');
        }
    }
}

/* ==========================================================================
   APP STATE MANAGEMENT & NAVIGATION
   ========================================================================== */
const stages = {
    gift: document.getElementById('stage-gift'),
    unlock: document.getElementById('stage-unlock'),
    dashboard: document.getElementById('stage-dashboard')
};

function navigateToStage(stageName) {
    // Hide all stages
    Object.values(stages).forEach(stage => {
        if (stage) stage.classList.remove('active');
    });
    
    // Show target stage
    if (stages[stageName]) {
        stages[stageName].classList.add('active');
    }
    
    // Trigger stage-specific logic
    if (stageName === 'dashboard') {
        startDashboardExperience();
    }
}

/* ==========================================================================
   STAGE 1: 3D TILT EFFECT & INTERACTION
   ========================================================================== */
const giftBoxWrapper = document.getElementById('gift-box-interactive');
const giftBox3D = giftBoxWrapper.querySelector('.gift-box-3d');

// Mouse movement tracking for 3D Tilt
giftBoxWrapper.addEventListener('mousemove', (e) => {
    const rect = giftBoxWrapper.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    
    // Mouse coords relative to box center (-0.5 to 0.5)
    const mouseX = (e.clientX - rect.left) / width - 0.5;
    const mouseY = (e.clientY - rect.top) / height - 0.5;
    
    // Map coords to rotation angles (max tilt +/- 28 degrees)
    const tiltX = -mouseY * 50; 
    const tiltY = mouseX * 50;
    
    // Apply transform and stop floating animation momentarily
    giftBox3D.style.animation = 'none';
    giftBox3D.style.transform = `rotateX(${tiltX - 20}deg) rotateY(${tiltY + 45}deg) scale(1.05)`;
});

// Restore position on mouse leave
giftBoxWrapper.addEventListener('mouseleave', () => {
    giftBox3D.style.transform = '';
    giftBox3D.style.animation = 'floatBox 4s ease-in-out infinite alternate';
});

// Trigger opening animation and transition to Stage 2
giftBoxWrapper.addEventListener('click', () => {
    // Start background music immediately on user interaction
    startBackgroundMusic();
    
    // Trigger opening effect
    giftBox3D.classList.add('opening');
    giftBox3D.style.animation = 'none';
    
    // Lid fly-off transform simulation
    const lidTop = giftBox3D.querySelector('.lid-top');
    const lidFront = giftBox3D.querySelector('.lid-front');
    const lidBack = giftBox3D.querySelector('.lid-back');
    const lidLeft = giftBox3D.querySelector('.lid-left');
    const lidRight = giftBox3D.querySelector('.lid-right');
    const bows = giftBox3D.querySelectorAll('.ribbon-bow-left, .ribbon-bow-right');
    
    const translateDist = window.innerWidth <= 600 ? '180px' : '250px';
    const translateLift = window.innerWidth <= 600 ? '120px' : '180px';
    
    lidTop.style.transform = `rotateX(90deg) translateZ(${translateLift}) rotateY(180deg) scale(0)`;
    lidFront.style.transform = `translateZ(200px) translateY(-180px) scale(0)`;
    lidBack.style.transform = `translateZ(-200px) translateY(-180px) scale(0)`;
    lidLeft.style.transform = `translateX(-200px) translateY(-180px) scale(0)`;
    lidRight.style.transform = `translateX(200px) translateY(-180px) scale(0)`;
    bows.forEach(b => b.style.opacity = '0');
    
    // Slowly fade out and scale up the box base
    setTimeout(() => {
        giftBoxWrapper.style.opacity = '0';
        giftBoxWrapper.style.transform = 'scale(1.3)';
    }, 300);
    
    // Navigate to next screen
    setTimeout(() => {
        navigateToStage('unlock');
    }, 700);
});

/* ==========================================================================
   STAGE 2: (REMOVED COUNTDOWN TIMER)
   ========================================================================== */

/* ==========================================================================
   STAGE 3: BIRTHDAY CELEBRATION UNLOCK
   ========================================================================== */
document.getElementById('btn-continue-celebration').addEventListener('click', () => {
    navigateToStage('dashboard');
});

/* ==========================================================================
   STAGE 4: BIRTHDAY DASHBOARD & STORY PRESENTATION
   ========================================================================== */
let slideshowInterval;
let currentSlideIndex = 0;
const slides = document.querySelectorAll('#slideshow-bg .slide');
const dots = document.querySelectorAll('#slideshow-dots .dot');

function startDashboardExperience() {
    // 1. Start slideshow timer
    resetSlideshowInterval();
    
    // 2. Start confetti rain
    startConfettiRain();
}

function showSlide(index) {
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));
    
    currentSlideIndex = (index + slides.length) % slides.length;
    
    slides[currentSlideIndex].classList.add('active');
    dots[currentSlideIndex].classList.add('active');
}

function nextSlide() {
    showSlide(currentSlideIndex + 1);
}

function resetSlideshowInterval() {
    if (slideshowInterval) clearInterval(slideshowInterval);
    slideshowInterval = setInterval(nextSlide, 4500); // Change slides every 4.5s
}

// Attach event listeners to dot navigation indicators
dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
        showSlide(index);
        resetSlideshowInterval(); // Restart interval when manually clicked
    });
});

// Sound Toggle Button
document.getElementById('btn-toggle-audio').addEventListener('click', toggleMusic);

/* ==========================================================================
   CONFETTI RAIN ENGINE
   ========================================================================== */
let confettiRunning = false;
let confettiAnimId;
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');
const particles = [];
const particleCount = 140;

const colors = [
    '#ff2d7b', // Pink Neon
    '#ff75a0', // Soft Pink
    '#ffd700', // Gold
    '#ffea00', // Yellow Neon
    '#00f0ff', // Cyan
    '#a832ff'  // Purple
];

class ConfettiParticle {
    constructor() {
        this.reset();
        this.y = Math.random() * canvas.height; // Distribute evenly vertically at start
    }
    
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = -20;
        this.size = Math.random() * 6 + 5; // Size between 5 and 11
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.speedY = Math.random() * 2 + 1.5; // Constant fall rate
        this.speedX = Math.random() * 1.5 - 0.75; // Wind sway
        this.rotation = Math.random() * 360;
        this.rotationSpeed = Math.random() * 4 - 2;
        this.opacity = Math.random() * 0.4 + 0.6; // Opacity 0.6 - 1.0
    }
    
    update() {
        this.y += this.speedY;
        this.x += this.speedX + Math.sin(this.y / 30) * 0.5; // Sine sway
        this.rotation += this.rotationSpeed;
        
        // Wrap/Reset particle if it falls off bottom or sides
        if (this.y > canvas.height + 20 || this.x < -20 || this.x > canvas.width + 20) {
            this.reset();
        }
    }
    
    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180);
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;
        
        // Draw standard rectangular confetti flake
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        ctx.restore();
    }
}

function resizeConfettiCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener('resize', () => {
    if (canvas && confettiRunning) {
        resizeConfettiCanvas();
    }
});

function startConfettiRain() {
    if (confettiRunning) return;
    confettiRunning = true;
    
    resizeConfettiCanvas();
    
    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
        particles.push(new ConfettiParticle());
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        
        confettiAnimId = requestAnimationFrame(animate);
    }
    
    confettiAnimId = requestAnimationFrame(animate);
}

/* ==========================================================================
   UNLOCKED SURPRISE MODAL
   ========================================================================== */
const giftModal = document.getElementById('gift-modal');
const btnUnlockGift = document.getElementById('btn-unlock-gift');
const btnCloseModal = document.getElementById('btn-close-modal');

btnUnlockGift.addEventListener('click', () => {
    giftModal.classList.add('active');
    document.body.classList.add('modal-open');
});

btnCloseModal.addEventListener('click', () => {
    giftModal.classList.remove('active');
    document.body.classList.remove('modal-open');
});

// Close modal when clicking on background overlay
giftModal.addEventListener('click', (e) => {
    if (e.target === giftModal) {
        giftModal.classList.remove('active');
        document.body.classList.remove('modal-open');
    }
});

/* ==========================================================================
   ADMIN & SHARING CONTROLS (REMOVED)
   ========================================================================== */
