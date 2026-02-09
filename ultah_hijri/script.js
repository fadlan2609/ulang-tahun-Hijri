// ===== GLOBAL VARIABLES =====
let musicPlaying = false;
let backgroundMusic;
let currentUser = null;

// ===== GAME VARIABLES =====
let game = {
    canvas: null,
    ctx: null,
    nextCanvas: null,
    nextCtx: null,
    board: [],
    currentPiece: null,
    nextPiece: null,
    score: 0,
    level: 1,
    lines: 0,
    gameOver: false,
    paused: false,
    dropInterval: 1000,
    lastTime: 0
};

// Tetris pieces
const PIECES = [
    { shape: [[1,1,1,1]], color: '#00f0f0', name: 'I' },
    { shape: [[1,1],[1,1]], color: '#f0f000', name: 'O' },
    { shape: [[0,1,0],[1,1,1]], color: '#a000f0', name: 'T' },
    { shape: [[1,0,0],[1,1,1]], color: '#0000f0', name: 'J' },
    { shape: [[0,0,1],[1,1,1]], color: '#f0a000', name: 'L' },
    { shape: [[0,1,1],[1,1,0]], color: '#00f000', name: 'S' },
    { shape: [[1,1,0],[0,1,1]], color: '#f00000', name: 'Z' }
];

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    console.log("Website Ulang Tahun - Loading...");
    
    // Initialize music
    initMusic();
    
    // Initialize based on current page
    const path = window.location.pathname;
    const page = path.split('/').pop();
    
    switch(page) {
        case 'index.html':
        case '':
            initLoginPage();
            break;
        case 'birthday.html':
            initBirthdayPage();
            break;
        case 'memories.html':
            initMemoriesPage();
            break;
        case 'message.html':
            initMessagePage();
            break;
        case 'game.html':
            initGamePage();
            break;
        default:
            // If not logged in, redirect to login
            if (!localStorage.getItem('birthdayLoggedIn')) {
                window.location.href = 'index.html';
            }
    }
    
    // Initialize navigation
    initNavigation();
    
    // Initialize animations
    initFloatingElements();
});

// ===== MUSIC CONTROL =====
function initMusic() {
    backgroundMusic = document.getElementById('background-music');
    const musicToggle = document.getElementById('music-toggle');
    
    if (musicToggle && backgroundMusic) {
        musicToggle.addEventListener('click', toggleMusic);
        
        // Try to autoplay (may be blocked by browser)
        setTimeout(() => {
            if (!musicPlaying && backgroundMusic) {
                backgroundMusic.play().then(() => {
                    musicPlaying = true;
                    updateMusicButton();
                }).catch(e => {
                    console.log('Autoplay blocked. User must click to play music.');
                });
            }
        }, 1000);
    }
}

function toggleMusic() {
    if (!backgroundMusic) return;
    
    if (musicPlaying) {
        backgroundMusic.pause();
        musicPlaying = false;
    } else {
        backgroundMusic.play().catch(e => {
            showToast('Silakan klik tombol musik untuk memulai audio.', 'info');
        });
        musicPlaying = true;
    }
    updateMusicButton();
}

function updateMusicButton() {
    const musicToggle = document.getElementById('music-toggle');
    if (musicToggle) {
        if (musicPlaying) {
            musicToggle.innerHTML = '<i class="fas fa-music"></i><span class="sr-only">Hentikan musik</span>';
        } else {
            musicToggle.innerHTML = '<i class="fas fa-music-slash"></i><span class="sr-only">Putar musik</span>';
        }
    }
}

// ===== LOGIN PAGE =====
function initLoginPage() {
    console.log("Initializing Login Page...");
    
    const loginForm = document.getElementById('loginForm');
    const loginMessage = document.getElementById('login-message');
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value.trim();
            
            // Check credentials
            if (username === 'hisufa' && password === 'loveyou171225') {
                showLoginMessage('Login berhasil! Mengarahkan ke kejutan...', 'success');
                
                // Save login state
                localStorage.setItem('birthdayLoggedIn', 'true');
                localStorage.setItem('birthdayUsername', username);
                
                // Redirect to birthday page after delay
                setTimeout(() => {
                    window.location.href = 'birthday.html';
                }, 1500);
            } else {
                showLoginMessage('Username atau password salah. Coba lagi!', 'error');
            }
        });
    }
    
    // Check if already logged in
    if (localStorage.getItem('birthdayLoggedIn') === 'true') {
        window.location.href = 'birthday.html';
    }
    
    // Create floating elements
    createFloatingHearts(8);
    animateBalloons();
}

function showLoginMessage(message, type) {
    const loginMessage = document.getElementById('login-message');
    if (loginMessage) {
        loginMessage.textContent = message;
        loginMessage.className = 'message';
        loginMessage.classList.add(type);
        
        // Auto hide after 3 seconds
        setTimeout(() => {
            loginMessage.textContent = '';
            loginMessage.className = 'message';
        }, 3000);
    }
}

// ===== BIRTHDAY PAGE =====
function initBirthdayPage() {
    console.log("Initializing Birthday Page...");
    
    // Check login
    if (!isLoggedIn()) return;
    
    // Remove original candle click functionality
    removeCandleClickFunctionality();
    
    // Initialize enhanced blow candles feature
    initBlowCandlesFeature();
    
    // Initialize logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
    
    // Create animations
    createBalloonAnimations(8);
}

function isLoggedIn() {
    const loggedIn = localStorage.getItem('birthdayLoggedIn');
    if (loggedIn !== 'true') {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

// Remove original candle click functionality
function removeCandleClickFunctionality() {
    const flames = document.querySelectorAll('.flame');
    flames.forEach(flame => {
        // Remove all event listeners by cloning and replacing
        const newFlame = flame.cloneNode(true);
        flame.parentNode.replaceChild(newFlame, flame);
    });
}

// ===== ENHANCED BLOW CANDLES FEATURE =====
function initBlowCandlesFeature() {
    console.log("Initializing Enhanced Blow Candles Feature...");
    
    // Elements
    const blowButton = document.getElementById('blow-button');
    const micModal = document.getElementById('mic-modal');
    const allowMicBtn = document.getElementById('allow-mic');
    const skipMicBtn = document.getElementById('skip-mic');
    const micStatus = document.getElementById('mic-status');
    const blowInstruction = document.getElementById('blow-instruction');
    const blowResult = document.getElementById('blow-result');
    const resultText = document.getElementById('result-text');
    const candlesLitElement = document.getElementById('candles-lit');
    const flames = document.querySelectorAll('.flame');
    const blurredMessage = document.getElementById('blurred-message');
    const realMessage = document.getElementById('real-message');
    
    // Check if all required elements exist
    if (!blowButton) {
        console.log("Blow button not found");
        return;
    }
    
    // Variables
    let audioContext;
    let microphone;
    let analyser;
    let javascriptNode;
    let isMicActive = false;
    let isListening = false;
    let candlesLit = flames.length;
    let candlesBlown = 0;
    let blowTimeout;
    
    // Initialize candles
    candlesLit = flames.length;
    candlesBlown = 0;
    
    // Initialize candles lit display
    if (candlesLitElement) {
        candlesLitElement.textContent = candlesLit;
    }
    
    // Initialize blow button
    blowButton.disabled = true;
    blowButton.innerHTML = '<i class="fas fa-microphone"></i> Tunggu izin microphone...';
    
    // Show microphone modal when page loads
    setTimeout(() => {
        if (micModal && candlesLit > 0) {
            micModal.style.display = 'flex';
            console.log("Microphone modal displayed");
            
            // Add modal styles if not already present
            addModalStyles();
        } else if (!micModal) {
            // If no modal, enable manual mode
            blowButton.disabled = false;
            blowButton.innerHTML = '<i class="fas fa-hand-pointer"></i> Klik untuk Mematikan Lilin';
            blowButton.onclick = function() {
                blowOutRandomCandle();
            };
            showToast('Mode manual diaktifkan. Klik tombol untuk mematikan lilin.', 'info');
        }
    }, 1000);
    
    // Allow microphone access
    if (allowMicBtn) {
        allowMicBtn.addEventListener('click', async function() {
            try {
                console.log("Requesting microphone access...");
                
                // Check if browser supports getUserMedia
                if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                    throw new Error('Browser tidak mendukung akses microphone');
                }
                
                // Request microphone access
                const stream = await navigator.mediaDevices.getUserMedia({ 
                    audio: {
                        echoCancellation: true,
                        noiseSuppression: true,
                        autoGainControl: true,
                        sampleRate: 44100
                    } 
                });
                
                console.log("Microphone access granted");
                
                // Setup audio context
                audioContext = new (window.AudioContext || window.webkitAudioContext)();
                analyser = audioContext.createAnalyser();
                microphone = audioContext.createMediaStreamSource(stream);
                javascriptNode = audioContext.createScriptProcessor(2048, 1, 1);
                
                analyser.smoothingTimeConstant = 0.3;
                analyser.fftSize = 512;
                
                microphone.connect(analyser);
                analyser.connect(javascriptNode);
                javascriptNode.connect(audioContext.destination);
                
                // Update status
                isMicActive = true;
                if (micModal) micModal.style.display = 'none';
                
                if (micStatus) {
                    micStatus.innerHTML = '<i class="fas fa-microphone"></i> Microphone aktif';
                    micStatus.classList.add('active');
                }
                
                // Enable blow button
                blowButton.disabled = false;
                blowButton.innerHTML = '<i class="fas fa-wind"></i> TEKAN & TIUP untuk Mematikan Lilin';
                blowButton.style.background = 'linear-gradient(135deg, #ff6b8b, #ff8e53)';
                
                showToast('Microphone berhasil diaktifkan! Tekan tombol dan tiup ke microphone.', 'success');
                
            } catch (error) {
                console.error('Error accessing microphone:', error);
                showToast('Tidak dapat mengakses microphone. Gunakan mode manual.', 'error');
                
                if (micModal) micModal.style.display = 'none';
                isMicActive = false;
                
                // Enable manual mode
                blowButton.disabled = false;
                blowButton.innerHTML = '<i class="fas fa-hand-pointer"></i> Klik untuk Mematikan Lilin';
                blowButton.style.background = 'linear-gradient(135deg, #6b8bff, #8e53ff)';
                blowButton.onclick = function() {
                    blowOutRandomCandle();
                };
            }
        });
    }
    
    // Skip microphone access
    if (skipMicBtn) {
        skipMicBtn.addEventListener('click', function() {
            console.log("Microphone access skipped");
            if (micModal) micModal.style.display = 'none';
            isMicActive = false;
            
            // Manual blow option
            blowButton.disabled = false;
            blowButton.innerHTML = '<i class="fas fa-hand-pointer"></i> Klik untuk Mematikan Lilin';
            blowButton.style.background = 'linear-gradient(135deg, #6b8bff, #8e53ff)';
            blowButton.onclick = function() {
                blowOutRandomCandle();
            };
            
            showToast('Mode manual diaktifkan. Klik tombol untuk mematikan lilin.', 'info');
        });
    }
    
    // Blow button click (when microphone is active)
    blowButton.addEventListener('click', function() {
        if (!isMicActive) {
            // Manual mode - blow out random candle
            blowOutRandomCandle();
            return;
        }
        
        if (candlesLit === 0) return;
        
        // Start listening for blow
        startListeningForBlow();
    });
    
    // Start listening for blow (when microphone is active)
    function startListeningForBlow() {
        if (candlesLit === 0 || !isMicActive || isListening) return;
        
        isListening = true;
        blowButton.disabled = true;
        blowButton.classList.add('blowing');
        blowButton.innerHTML = '<i class="fas fa-volume-up"></i> Dengarkan dan TIUP sekarang...';
        
        // Show instruction
        if (blowInstruction) blowInstruction.style.display = 'flex';
        if (micStatus) micStatus.style.display = 'none';
        if (blowResult) blowResult.style.display = 'none';
        
        // Make flames flicker
        flames.forEach(flame => {
            if (!flame.classList.contains('blown')) {
                flame.classList.add('listening');
                // Add flicker animation
                flame.style.animation = 'flicker 0.3s infinite alternate';
            }
        });
        
        // Setup audio analysis
        if (javascriptNode) {
            javascriptNode.onaudioprocess = function() {
                if (!isListening) return;
                
                const array = new Uint8Array(analyser.frequencyBinCount);
                analyser.getByteFrequencyData(array);
                
                // Calculate volume
                let total = 0;
                for (let i = 0; i < array.length; i++) {
                    total += array[i];
                }
                const average = total / array.length;
                
                // Detect blow (sudden increase in volume)
                if (average > 50) { // Threshold for blow detection
                    console.log("Blow detected! Volume:", average);
                    blowOutRandomCandle();
                    isListening = false;
                    javascriptNode.onaudioprocess = null;
                    
                    // Update UI
                    blowButton.disabled = false;
                    blowButton.classList.remove('blowing');
                    blowButton.innerHTML = '<i class="fas fa-wind"></i> TEKAN & TIUP untuk Lilin Berikutnya';
                    if (blowInstruction) blowInstruction.style.display = 'none';
                    
                    // Show result
                    if (blowResult) {
                        blowResult.style.display = 'flex';
                        resultText.textContent = 'Sukses! Lilin padam! 🔥';
                    }
                    
                    // Remove listening effect from flames
                    flames.forEach(flame => {
                        flame.classList.remove('listening');
                        flame.style.animation = '';
                    });
                    
                    // Auto reset after 2 seconds
                    setTimeout(() => {
                        if (blowResult) blowResult.style.display = 'none';
                        if (micStatus) micStatus.style.display = 'flex';
                    }, 2000);
                    
                    clearTimeout(blowTimeout);
                }
            };
        }
        
        // Timeout after 8 seconds
        blowTimeout = setTimeout(() => {
            if (isListening) {
                isListening = false;
                if (javascriptNode) javascriptNode.onaudioprocess = null;
                
                // Update UI
                blowButton.disabled = false;
                blowButton.classList.remove('blowing');
                blowButton.innerHTML = '<i class="fas fa-wind"></i> TEKAN & TIUP untuk Mematikan Lilin';
                if (blowInstruction) blowInstruction.style.display = 'none';
                
                // Show result
                if (blowResult) {
                    blowResult.style.display = 'flex';
                    resultText.textContent = 'Tidak ada tiupan terdeteksi. Coba lagi!';
                }
                
                // Remove listening effect
                flames.forEach(flame => {
                    flame.classList.remove('listening');
                    flame.style.animation = '';
                });
                
                // Auto reset after 3 seconds
                setTimeout(() => {
                    if (blowResult) blowResult.style.display = 'none';
                    if (micStatus) micStatus.style.display = 'flex';
                }, 3000);
            }
        }, 8000);
    }
    
    // Blow out a random candle
    function blowOutRandomCandle() {
        if (candlesLit === 0) return;
        
        // Find candles that are still lit
        const litCandles = Array.from(flames).filter(flame => 
            !flame.classList.contains('blown')
        );
        
        if (litCandles.length === 0) return;
        
        // Pick a random candle
        const randomIndex = Math.floor(Math.random() * litCandles.length);
        const candleToBlow = litCandles[randomIndex];
        
        // Blow out the candle
        blowOutCandle(candleToBlow);
    }
    
    // Blow out specific candle
    function blowOutCandle(flameElement) {
        if (flameElement.classList.contains('blown')) return;
        
        // Add blown class
        flameElement.classList.add('blown');
        flameElement.classList.remove('listening');
        flameElement.style.animation = '';
        
        // Create blow out animation
        flameElement.style.animation = 'blowOut 0.8s forwards';
        
        // Create smoke effect
        createSmokeEffect(flameElement);
        
        // Play blow sound
        playBlowSound();
        
        // Update counters
        candlesLit--;
        candlesBlown++;
        
        // Update candles lit display
        if (candlesLitElement) {
            candlesLitElement.textContent = candlesLit;
        }
        
        // Check if all candles are blown
        if (candlesLit === 0) {
            setTimeout(() => {
                showCelebrationMessage();
                createConfetti();
            }, 1500);
        }
    }
    
    // Create smoke effect
    function createSmokeEffect(flameElement) {
        const rect = flameElement.getBoundingClientRect();
        const smokeCount = 5;
        
        for (let i = 0; i < smokeCount; i++) {
            setTimeout(() => {
                const smoke = document.createElement('div');
                smoke.className = 'smoke-particle';
                
                smoke.style.cssText = `
                    position: fixed;
                    width: 15px;
                    height: 15px;
                    background: radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(150,150,150,0) 70%);
                    border-radius: 50%;
                    pointer-events: none;
                    z-index: 1000;
                    left: ${rect.left + rect.width / 2 - 7}px;
                    top: ${rect.top - 5}px;
                    opacity: 0.8;
                `;
                
                document.body.appendChild(smoke);
                
                // Random direction
                const directionX = (Math.random() - 0.5) * 40;
                const directionY = -Math.random() * 40 - 20;
                
                // Animate smoke
                smoke.animate([
                    { 
                        transform: 'translate(0, 0) scale(1)', 
                        opacity: 0.8 
                    },
                    { 
                        transform: `translate(${directionX}px, ${directionY}px) scale(2)`, 
                        opacity: 0 
                    }
                ], {
                    duration: 2000,
                    easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
                });
                
                // Remove after animation
                setTimeout(() => {
                    if (smoke.parentNode === document.body) {
                        document.body.removeChild(smoke);
                    }
                }, 2000);
            }, i * 100);
        }
    }
    
    // Add modal styles
    function addModalStyles() {
        if (document.getElementById('modal-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'modal-styles';
        style.textContent = `
            .modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.85);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 10002;
                animation: fadeIn 0.3s ease;
            }
            
            .modal-content {
                background: white;
                padding: 40px;
                border-radius: 20px;
                max-width: 500px;
                text-align: center;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
                animation: slideUp 0.5s ease;
            }
            
            .modal-content h3 {
                color: #ff6b8b;
                margin-bottom: 20px;
                font-size: 1.8rem;
            }
            
            .modal-content p {
                color: #666;
                margin-bottom: 30px;
                line-height: 1.6;
                font-size: 1.1rem;
            }
            
            .modal-buttons {
                display: flex;
                gap: 15px;
                justify-content: center;
                flex-wrap: wrap;
            }
            
            @keyframes slideUp {
                from {
                    transform: translateY(50px);
                    opacity: 0;
                }
                to {
                    transform: translateY(0);
                    opacity: 1;
                }
            }
            
            .blow-btn {
                padding: 15px 30px;
                font-size: 1.2rem;
                border-radius: 50px;
                border: none;
                background: linear-gradient(135deg, #6b8bff, #8e53ff);
                color: white;
                cursor: pointer;
                transition: all 0.3s ease;
                margin: 20px auto;
                display: block;
                min-width: 300px;
                box-shadow: 0 10px 30px rgba(107, 139, 255, 0.3);
            }
            
            .blow-btn:hover:not(:disabled) {
                transform: translateY(-3px);
                box-shadow: 0 15px 40px rgba(107, 139, 255, 0.4);
            }
            
            .blow-btn:disabled {
                opacity: 0.5;
                cursor: not-allowed;
            }
            
            .blow-btn.blowing {
                background: linear-gradient(135deg, #ff8e53, #ff6b8b);
                animation: pulse 1.5s infinite;
            }
            
            @keyframes pulse {
                0% { transform: scale(1); }
                50% { transform: scale(1.05); }
                100% { transform: scale(1); }
            }
            
            @keyframes flicker {
                0% { opacity: 1; transform: scale(1); }
                50% { opacity: 0.8; transform: scale(1.1); }
                100% { opacity: 1; transform: scale(1); }
            }
            
            @keyframes blowOut {
                0% { opacity: 1; transform: scale(1); }
                50% { opacity: 0.5; transform: scale(1.2); }
                100% { opacity: 0; transform: scale(0); }
            }
            
            .mic-status {
                background: rgba(0, 0, 0, 0.1);
                padding: 10px 20px;
                border-radius: 50px;
                display: inline-flex;
                align-items: center;
                gap: 10px;
                margin: 10px auto;
                font-size: 0.9rem;
            }
            
            .mic-status.active {
                background: rgba(37, 211, 102, 0.1);
                color: #25D366;
            }
            
            .blow-instruction {
                background: rgba(255, 107, 139, 0.1);
                padding: 15px 25px;
                border-radius: 50px;
                display: inline-flex;
                align-items: center;
                gap: 10px;
                margin: 10px auto;
                animation: bounce 2s infinite;
            }
            
            @keyframes bounce {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-5px); }
            }
            
            .blow-result {
                background: rgba(37, 211, 102, 0.1);
                padding: 15px 25px;
                border-radius: 50px;
                display: inline-flex;
                align-items: center;
                gap: 10px;
                margin: 10px auto;
                color: #25D366;
            }
            
            .candles-counter {
                background: rgba(255, 107, 139, 0.1);
                padding: 15px 25px;
                border-radius: 50px;
                display: inline-flex;
                align-items: center;
                gap: 10px;
                margin: 10px auto;
                font-size: 1.2rem;
                font-weight: bold;
            }
            
            .candles-counter i {
                color: #ff6b8b;
            }
            
            #candles-lit {
                color: #ff6b8b;
                font-size: 1.5rem;
            }
        `;
        document.head.appendChild(style);
    }
}

function playBlowSound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 180;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.4);
    } catch (e) {
        console.log('Audio context not supported');
    }
}

function showCelebrationMessage() {
    const messages = [
        "Selamat! Semua lilin telah padam! 🎉",
        "Permohonanmu akan terkabul! ✨",
        "Semoga semua harapanmu menjadi kenyataan! 💖",
        "Selamat ulang tahun! Semoga bahagia selalu! 🎂",
        "Lilin padam, cinta menyala abadi! 🔥"
    ];
    
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    
    // Create celebration popup
    const popup = document.createElement('div');
    popup.className = 'celebration-popup';
    popup.setAttribute('role', 'dialog');
    popup.setAttribute('aria-label', 'Pesan perayaan');
    popup.innerHTML = `
        <div class="popup-content">
            <div class="celebration-icon">
                <i class="fas fa-star"></i>
            </div>
            <h3>Selamat! 🎉</h3>
            <p>${randomMessage}</p>
            <p>Semua lilin telah padam dan pesan rahasia terbuka!</p>
            <button class="btn-primary close-celebration" aria-label="Tutup pesan">
                <i class="fas fa-heart"></i> Baca Pesan
            </button>
        </div>
    `;
    
    document.body.appendChild(popup);
    
    // Style the popup
    popup.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 10001;
        animation: fadeIn 0.5s ease;
    `;
    
    const popupContent = popup.querySelector('.popup-content');
    popupContent.style.cssText = `
        background: linear-gradient(135deg, #ff6b8b, #ff8e53);
        color: white;
        padding: 50px;
        border-radius: 25px;
        max-width: 450px;
        text-align: center;
        box-shadow: 0 30px 80px rgba(0, 0, 0, 0.4);
        animation: popIn 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    `;
    
    // Celebration icon animation
    const icon = popup.querySelector('.celebration-icon');
    icon.style.cssText = `
        font-size: 4rem;
        margin-bottom: 25px;
        animation: bounce 1s infinite alternate;
    `;
    
    // Add celebration styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes popIn {
            from { 
                opacity: 0;
                transform: scale(0.5) rotate(-10deg);
            }
            to { 
                opacity: 1;
                transform: scale(1) rotate(0);
            }
        }
        
        @keyframes bounce {
            0% { transform: translateY(0) rotate(0); }
            50% { transform: translateY(-15px) rotate(5deg); }
            100% { transform: translateY(0) rotate(0); }
        }
    `;
    document.head.appendChild(style);
    
    // Close button
    const closeBtn = popup.querySelector('.close-celebration');
    closeBtn.addEventListener('click', () => {
        // Remove popup
        document.body.removeChild(popup);
        
        // Reveal blurred message if exists
        const blurredMessage = document.getElementById('blurred-message');
        const realMessage = document.getElementById('real-message');
        
        if (blurredMessage && realMessage) {
            blurredMessage.style.opacity = '0';
            blurredMessage.style.transform = 'scale(0.9)';
            blurredMessage.style.transition = 'all 0.5s ease';
            
            setTimeout(() => {
                blurredMessage.style.display = 'none';
                realMessage.style.display = 'block';
                realMessage.classList.add('message-reveal');
                
                // Add reveal animation
                realMessage.style.animation = 'fadeIn 1s ease';
            }, 500);
        }
    });
    
    // Auto close after 15 seconds
    setTimeout(() => {
        if (document.body.contains(popup)) {
            document.body.removeChild(popup);
            
            // Reveal blurred message if exists
            const blurredMessage = document.getElementById('blurred-message');
            const realMessage = document.getElementById('real-message');
            
            if (blurredMessage && realMessage) {
                blurredMessage.style.display = 'none';
                realMessage.style.display = 'block';
                realMessage.classList.add('message-reveal');
            }
        }
    }, 15000);
}

function createConfetti() {
    const confettiContainer = document.querySelector('.confetti-container');
    if (!confettiContainer) {
        // Create confetti container if not exists
        const container = document.createElement('div');
        container.className = 'confetti-container';
        container.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 9999;
        `;
        document.body.appendChild(container);
    }
    
    const finalContainer = document.querySelector('.confetti-container');
    const colors = ['#ff6b8b', '#6b8bff', '#ffcc00', '#6bff8b', '#cc6bff'];
    const confettiCount = 150;
    
    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.setAttribute('aria-hidden', 'true');
        confetti.style.cssText = `
            position: absolute;
            width: ${8 + Math.random() * 8}px;
            height: ${8 + Math.random() * 8}px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            top: -20px;
            left: ${Math.random() * 100}%;
            border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
            opacity: 0.9;
        `;
        
        finalContainer.appendChild(confetti);
        
        // Animate confetti
        const animationDuration = 2000 + Math.random() * 3000;
        const rotation = Math.random() * 720;
        
        const animation = confetti.animate([
            { 
                transform: 'translateY(0) rotate(0deg)', 
                opacity: 1 
            },
            { 
                transform: `translateY(${window.innerHeight + 50}px) rotate(${rotation}deg)`, 
                opacity: 0 
            }
        ], {
            duration: animationDuration,
            easing: 'cubic-bezier(0.215, 0.61, 0.355, 1)'
        });
        
        // Remove after animation
        setTimeout(() => {
            if (confetti.parentNode === finalContainer) {
                finalContainer.removeChild(confetti);
            }
        }, animationDuration);
    }
}

// ===== MEMORIES PAGE =====
function initMemoriesPage() {
    console.log("Initializing Memories Page...");
    
    if (!isLoggedIn()) return;
    
    // Initialize logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
    
    // Initialize memory counter
    const memoryCount = document.querySelectorAll('.memory-card').length;
    const countElement = document.getElementById('memory-count');
    if (countElement) {
        countElement.textContent = memoryCount;
    }
    
    // Add hover effects to memory cards
    const memoryCards = document.querySelectorAll('.memory-card');
    memoryCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
        
        // Keyboard navigation
        card.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                this.click();
            }
        });
    });
    
    // Create hearts animation
    createHeartsAnimation(12);
}

// ===== MESSAGE PAGE (WHATSAPP) =====
function initMessagePage() {
    console.log("Initializing Message Page...");
    
    if (!isLoggedIn()) return;
    
    // Initialize logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
    
    // Character counter
    const messageText = document.getElementById('messageText');
    const charCounter = document.getElementById('charCounter');
    
    if (messageText && charCounter) {
        // Initialize counter
        updateCharCounter();
        
        messageText.addEventListener('input', updateCharCounter);
        
        function updateCharCounter() {
            const length = messageText.value.length;
            charCounter.textContent = `${length}/1000`;
            
            // Change color based on length
            if (length > 900) {
                charCounter.style.color = '#ff4444';
            } else if (length > 700) {
                charCounter.style.color = '#ff9900';
            } else {
                charCounter.style.color = 'var(--medium-text)';
            }
        }
    }
    
    // Template buttons
    const templateButtons = document.querySelectorAll('.template-btn');
    templateButtons.forEach(button => {
        button.addEventListener('click', function() {
            const templateType = this.getAttribute('data-template');
            applyTemplate(templateType);
        });
    });
    
    // Preview button
    const previewBtn = document.getElementById('previewBtn');
    if (previewBtn) {
        previewBtn.addEventListener('click', showPreview);
    }
    
    // Form submission
    const whatsappForm = document.getElementById('whatsappForm');
    if (whatsappForm) {
        whatsappForm.addEventListener('submit', function(e) {
            e.preventDefault();
            prepareWhatsAppMessage();
        });
    }
    
    // Modal controls
    const closeModal = document.querySelector('.close-modal');
    const modal = document.getElementById('previewModal');
    const editBtn = document.getElementById('editBtn');
    const openWhatsAppBtn = document.getElementById('openWhatsAppBtn');
    const closeSuccessBtn = document.getElementById('closeSuccessBtn');
    
    if (closeModal && modal) {
        closeModal.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }
    
    if (editBtn && modal) {
        editBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }
    
    if (openWhatsAppBtn) {
        openWhatsAppBtn.addEventListener('click', prepareWhatsAppMessage);
    }
    
    if (closeSuccessBtn) {
        closeSuccessBtn.addEventListener('click', () => {
            document.getElementById('successMessage').style.display = 'none';
        });
    }
    
    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        const modal = document.getElementById('previewModal');
        if (modal && e.target === modal) {
            modal.style.display = 'none';
        }
    });
    
    // Close modal on ESC key
    document.addEventListener('keydown', function(e) {
        const modal = document.getElementById('previewModal');
        if (e.key === 'Escape' && modal && modal.style.display === 'flex') {
            modal.style.display = 'none';
        }
    });
}

function applyTemplate(templateType) {
    console.log("Applying template:", templateType);
    
    const templates = {
        birthday: {
            title: "🎉 Selamat Ulang Tahun Sayangku! 🎂",
            message: `Untuk cintaku tersayang,

Di hari spesialmu yang ke-20 ini, aku ingin mengucapkan selamat ulang tahun yang penuh cinta dan kebahagiaan!

Setiap hari bersamamu adalah anugerah terindah dalam hidupku. Kamu membawa begitu banyak cahaya, tawa, dan cinta ke dalam hidupku.

Semoga di usia yang baru ini:
✨ Semua impian dan harapanmu terkabul
✨ Kesehatan dan kebahagiaan selalu menyertaimu
✨ Kita bisa terus bersama mewujudkan semua mimpi

Aku berjanji akan selalu ada di sampingmu, mendukungmu dalam setiap langkah, dan mencintaimu lebih dari apapun.

Selamat ulang tahun, sayangku! 
Semoga hari ini penuh dengan kejutan indah dan kebahagiaan! 💕

Dengan cinta yang tak terhingga,
Yang selalu mencintaimu 💖`
        },
        love: {
            title: "💖 Untuk Cintaku Tersayang",
            message: `Sayangku yang tercinta,

Hari ini dan setiap hari, aku ingin mengingatkan betapa berartinya kamu dalam hidupku.

Setiap detik bersamamu adalah:
• Saat-saat terindah yang pernah kualami
• Alasan di balik setiap senyumku
• Sumber kekuatan dan inspirasi bagiku

Aku mencintaimu lebih dari kata-kata bisa ungkapkan. Cintaku padamu tumbuh lebih kuat setiap hari, dan aku bersyukur bisa memanggilmu milikku.

Kamu adalah:
💕 Teman terbaikku
💕 Cinta sejatiku
💕 Partner dalam semua petualangan hidup

Terima kasih telah menjadi kamu. Terima kasih atas semua cinta, tawa, dan kenangan indah.

Aku mencintaimu sekarang dan selamanya! 💝

Selamanya milikmu,
Yang terikat padamu dengan cinta abadi`
        },
        future: {
            title: "⭐ Harapan untuk Masa Depan Kita",
            message: `Cintaku,

Bersama kamu, aku melihat masa depan yang begitu indah. Inilah beberapa harapanku untuk kita:

1. 🌈 Kita terus tumbuh bersama, saling mendukung dalam setiap impian
2. 🏡 Suatu hari nanti, kita bisa membangun rumah penuh cinta dan tawa
3. ✈️ Menjelajahi dunia bersama, membuat kenangan di setiap sudut bumi
4. 💫 Mengatasi setiap tantangan bersama, lebih kuat dari sebelumnya
5. ❤️ Menjaga api cinta kita tetap menyala, sekarang dan selamanya

Aku percaya bahwa dengan cinta dan komitmen kita, semua ini akan menjadi kenyataan. Bersamamu, aku siap menghadapi apapun yang datang.

Mari kita tulis cerita indah bersama-sama, halaman demi halaman, tahun demi tahun.

Dengan harapan yang tak terbatas,
Pasangan masa depanmu ✨`
        },
        memory: {
            title: "📸 Kenangan Indah Bersamamu",
            message: `Sayangku,

Hari ini aku ingin mengingat beberapa momen terindah kita:

• Pertemuan pertama kita - saat itu aku tahu ada sesuatu yang spesial
• Petualangan kita bersama - setiap perjalanan adalah cerita baru
• Tertawa kita - suara tawarmu adalah musik terindah bagiku
• Percakapan larut malam - saat kita berbagi mimpi dan rahasia
• Keheningan yang nyaman - ketika kita hanya perlu bersama

Setiap kenangan bersamamu adalah harta berharga yang akan selalu kusimpan di hatiku. Aku tak sabar menciptakan lebih banyak kenangan indah bersamamu.

Terima kasih untuk semua momen berharga ini. Terima kasih telah menjadi bagian dari setiap cerita hidupku.

Dengan kenangan manis,
Yang selalu mengingat setiap detik bersamamu 🎞️`
        }
    };
    
    const template = templates[templateType];
    if (template) {
        document.getElementById('messageTitle').value = template.title;
        document.getElementById('messageText').value = template.message;
        document.getElementById('messageType').value = templateType;
        
        // Update character counter
        if (document.getElementById('charCounter')) {
            const length = template.message.length;
            document.getElementById('charCounter').textContent = `${length}/1000`;
        }
        
        showToast('Template berhasil diterapkan! ✨');
    }
}

function showPreview() {
    console.log("Showing preview...");
    
    const senderName = document.getElementById('senderName').value.trim();
    const messageTitle = document.getElementById('messageTitle').value.trim();
    const messageText = document.getElementById('messageText').value.trim();
    const messageType = document.getElementById('messageType').value;
    
    // Validation
    if (!senderName) {
        showToast('Silakan isi nama kamu terlebih dahulu!', 'error');
        document.getElementById('senderName').focus();
        return;
    }
    
    if (!messageTitle) {
        showToast('Silakan isi judul pesan terlebih dahulu!', 'error');
        document.getElementById('messageTitle').focus();
        return;
    }
    
    if (!messageText) {
        showToast('Silakan isi isi pesan terlebih dahulu!', 'error');
        document.getElementById('messageText').focus();
        return;
    }
    
    if (!messageType) {
        showToast('Silakan pilih kategori pesan terlebih dahulu!', 'error');
        document.getElementById('messageType').focus();
        return;
    }
    
    // Update preview
    document.getElementById('previewTitle').textContent = messageTitle;
    document.getElementById('previewText').textContent = messageText;
    
    // Set current time
    const now = new Date();
    const timeString = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    document.getElementById('previewTime').textContent = timeString;
    
    // Show modal
    const modal = document.getElementById('previewModal');
    if (modal) {
        modal.style.display = 'flex';
        // Focus on close button for accessibility
        setTimeout(() => {
            const closeBtn = modal.querySelector('.close-modal');
            if (closeBtn) closeBtn.focus();
        }, 100);
    }
}

// ===== WHATSAPP MESSAGE FUNCTIONS (IMPROVED) =====
function prepareWhatsAppMessage() {
    console.log("Preparing WhatsApp message...");
    
    const senderName = document.getElementById('senderName').value.trim();
    const messageTitle = document.getElementById('messageTitle').value.trim();
    const messageText = document.getElementById('messageText').value.trim();
    const messageType = document.getElementById('messageType').value;
    
    // Validation
    if (!senderName) {
        showToast('Silakan isi nama kamu terlebih dahulu!', 'error');
        document.getElementById('senderName').focus();
        return;
    }
    
    if (!messageTitle) {
        showToast('Silakan isi judul pesan terlebih dahulu!', 'error');
        document.getElementById('messageTitle').focus();
        return;
    }
    
    if (!messageText) {
        showToast('Silakan isi isi pesan terlebih dahulu!', 'error');
        document.getElementById('messageText').focus();
        return;
    }
    
    if (!messageType) {
        showToast('Silakan pilih kategori pesan terlebih dahulu!', 'error');
        document.getElementById('messageType').focus();
        return;
    }
    
    // Create WhatsApp message
    const whatsappMessage = createWhatsAppMessage(senderName, messageTitle, messageText, messageType);
    
    // Save message data
    const messageData = {
        senderName,
        messageTitle,
        messageText,
        messageType,
        whatsappMessage,
        timestamp: new Date().toISOString(),
        phoneNumber: '085362682021'
    };
    
    localStorage.setItem('whatsappMessageData', JSON.stringify(messageData));
    
    // Show WhatsApp options
    showWhatsAppOptions(whatsappMessage);
    
    // Close preview modal if open
    const modal = document.getElementById('previewModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function createWhatsAppMessage(senderName, title, text, type) {
    // Potong teks jika terlalu panjang (WhatsApp memiliki batasan)
    const maxLength = 1000;
    const trimmedText = text.length > maxLength ? text.substring(0, maxLength - 3) + '...' : text;
    
    // Format pesan yang lebih baik
    return `*${title}*\n\n` +
           `${trimmedText}\n\n` +
           `──────────────────\n` +
           `✍️ *Dari:* ${senderName}\n` +
           `🏷️ *Kategori:* ${type}\n` +
           `📅 ${new Date().toLocaleDateString('id-ID', { 
               weekday: 'long', 
               year: 'numeric', 
               month: 'long', 
               day: 'numeric' 
           })}\n` +
           `──────────────────\n\n` +
           `🎂 *Selamat Ulang Tahun yang ke-20!* 🎉\n` +
           `💖 Semoga semua harapan dan impianmu terkabul! ✨`;
}

function showWhatsAppOptions(whatsappMessage) {
    const successMessage = document.getElementById('successMessage');
    const whatsappLink = document.getElementById('whatsappLink');
    
    if (successMessage && whatsappLink) {
        // Format nomor untuk berbagai URL
        const phoneNumber = '6285362682021'; // Format internasional
        const localPhone = '085362682021';   // Format lokal
        const encodedMessage = encodeURIComponent(whatsappMessage);
        
        // URL untuk berbagai metode
        const urls = {
            deeplink: `whatsapp://send?phone=${phoneNumber}&text=${encodedMessage}`,
            webApi: `https://api.whatsapp.com/send?phone=${phoneNumber}&text=${encodedMessage}`,
            webDirect: `https://web.whatsapp.com/send?phone=${phoneNumber}&text=${encodedMessage}`,
            waMe: `https://wa.me/${phoneNumber}?text=${encodedMessage}`
        };
        
        whatsappLink.innerHTML = `
            <div class="whatsapp-options">
                <div class="success-header">
                    <i class="fas fa-check-circle" style="color: #25D366; font-size: 3rem;"></i>
                    <h3>Pesan Siap Dikirim!</h3>
                    <p>Pilih salah satu metode di bawah untuk mengirim pesan ke WhatsApp:</p>
                </div>
                
                <div class="option-buttons">
                    <a href="${urls.deeplink}" class="whatsapp-btn deep-link" target="_blank" onclick="trackWhatsAppClick('deeplink')">
                        <i class="fab fa-whatsapp"></i>
                        <div class="btn-text">
                            <strong>Buka di Aplikasi WhatsApp</strong>
                            <small>(Rekomendasi untuk HP)</small>
                        </div>
                        <i class="fas fa-external-link-alt"></i>
                    </a>
                    
                    <a href="${urls.webApi}" class="whatsapp-btn web-link" target="_blank" onclick="trackWhatsAppClick('webapi')">
                        <i class="fas fa-globe"></i>
                        <div class="btn-text">
                            <strong>Buka di WhatsApp Web/Desktop</strong>
                            <small>(Untuk komputer/laptop)</small>
                        </div>
                        <i class="fas fa-external-link-alt"></i>
                    </a>
                    
                    <a href="${urls.waMe}" class="whatsapp-btn alternate-link" target="_blank" onclick="trackWhatsAppClick('wame')">
                        <i class="fab fa-whatsapp"></i>
                        <div class="btn-text">
                            <strong>Alternatif WhatsApp</strong>
                            <small>(Jika metode lain gagal)</small>
                        </div>
                        <i class="fas fa-external-link-alt"></i>
                    </a>
                    
                    <div class="manual-option">
                        <h4><i class="fas fa-mobile-alt"></i> Atau salin nomor secara manual:</h4>
                        <div class="phone-display">
                            <div class="phone-number">
                                <code>${localPhone}</code>
                                <button class="copy-btn" onclick="copyPhoneNumber('${localPhone}')" aria-label="Salin nomor WhatsApp">
                                    <i class="fas fa-copy"></i> Salin
                                </button>
                            </div>
                            <div class="copy-instructions">
                                <p><strong>Cara manual:</strong></p>
                                <ol>
                                    <li>Salin nomor di atas</li>
                                    <li>Buka WhatsApp di HP kamu</li>
                                    <li>Tempel nomor di kolom pencarian</li>
                                    <li>Kirim pesan yang sudah dibuat</li>
                                </ol>
                            </div>
                        </div>
                    </div>
                    
                    <div class="message-preview">
                        <h4><i class="fas fa-eye"></i> Pratinjau Pesan:</h4>
                        <div class="preview-content">
                            ${whatsappMessage.replace(/\n/g, '<br>').replace(/\*/g, '<strong>').replace(/\*/g, '</strong>')}
                        </div>
                        <button class="copy-btn" onclick="copyMessageToClipboard(\`${whatsappMessage.replace(/`/g, '\\`')}\`)" style="margin-top: 10px;">
                            <i class="fas fa-copy"></i> Salin Pesan
                        </button>
                    </div>
                </div>
                
                <div class="troubleshooting">
                    <details>
                        <summary><i class="fas fa-question-circle"></i> Bantuan & Troubleshooting</summary>
                        <div class="troubleshoot-content">
                            <p><strong>Jika WhatsApp tidak terbuka otomatis:</strong></p>
                            <ul>
                                <li>Pastikan WhatsApp sudah terinstal di HP kamu</li>
                                <li>Coba gunakan metode WhatsApp Web jika di komputer</li>
                                <li>Gunakan metode salin nomor manual</li>
                            </ul>
                            <p><strong>Jika pesan tidak muncul:</strong></p>
                            <ul>
                                <li>Salin pesan menggunakan tombol "Salin Pesan"</li>
                                <li>Tempel manual di chat WhatsApp</li>
                            </ul>
                        </div>
                    </details>
                </div>
            </div>
        `;
        
        // Add CSS styles if not already added
        addWhatsAppStyles();
        
        // Show success message
        successMessage.style.display = 'block';
        
        // Auto-scroll to success message
        setTimeout(() => {
            successMessage.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
        
        // Coba buka WhatsApp otomatis setelah 1 detik (opsional)
        setTimeout(() => {
            if (confirm('Buka WhatsApp sekarang untuk mengirim pesan?\n\nPilih "OK" untuk buka otomatis, atau "Cancel" untuk pilih metode lain.')) {
                try {
                    // Coba deep link dulu
                    window.location.href = urls.deeplink;
                    
                    // Fallback setelah 1 detik
                    setTimeout(() => {
                        if (document.hasFocus()) {
                            // Jika masih di halaman kita, buka web version
                            window.open(urls.webApi, '_blank');
                        }
                    }, 1000);
                } catch (e) {
                    console.error('Error opening WhatsApp:', e);
                }
            }
        }, 1000);
    }
}

function addWhatsAppStyles() {
    // Only add styles once
    if (document.getElementById('whatsapp-styles')) return;
    
    const style = document.createElement('style');
    style.id = 'whatsapp-styles';
    style.textContent = `
        .whatsapp-options {
            max-width: 800px;
            margin: 0 auto;
        }
        
        .success-header {
            text-align: center;
            margin-bottom: 30px;
            padding: 20px;
            background: linear-gradient(135deg, #25D366, #128C7E);
            color: white;
            border-radius: 15px;
        }
        
        .success-header h3 {
            margin: 15px 0 10px 0;
            font-size: 1.8rem;
        }
        
        .option-buttons {
            display: flex;
            flex-direction: column;
            gap: 15px;
        }
        
        .whatsapp-btn {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 20px;
            background: white;
            border: 2px solid #ddd;
            border-radius: 10px;
            text-decoration: none;
            color: #333;
            transition: all 0.3s ease;
            cursor: pointer;
        }
        
        .whatsapp-btn:hover {
            transform: translateY(-3px);
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            border-color: #25D366;
        }
        
        .deep-link:hover {
            background: linear-gradient(to right, #25D36620, #25D36610);
        }
        
        .web-link:hover {
            background: linear-gradient(to right, #128C7E20, #128C7E10);
        }
        
        .alternate-link:hover {
            background: linear-gradient(to right, #075E5420, #075E5410);
        }
        
        .whatsapp-btn i:first-child {
            font-size: 2rem;
            margin-right: 15px;
            color: #25D366;
        }
        
        .whatsapp-btn .btn-text {
            flex-grow: 1;
        }
        
        .whatsapp-btn .btn-text strong {
            display: block;
            font-size: 1.1rem;
            margin-bottom: 5px;
        }
        
        .whatsapp-btn .btn-text small {
            color: #666;
            font-size: 0.9rem;
        }
        
        .whatsapp-btn i:last-child {
            color: #999;
        }
        
        .manual-option {
            padding: 20px;
            background: #f8f9fa;
            border-radius: 10px;
            margin: 20px 0;
        }
        
        .manual-option h4 {
            margin-bottom: 15px;
            color: #333;
        }
        
        .phone-display {
            background: white;
            padding: 20px;
            border-radius: 8px;
            border: 1px solid #ddd;
        }
        
        .phone-number {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 15px;
        }
        
        .phone-number code {
            font-size: 1.5rem;
            background: #f1f1f1;
            padding: 10px 20px;
            border-radius: 5px;
            font-family: monospace;
            color: #25D366;
            flex-grow: 1;
            text-align: center;
            margin-right: 10px;
        }
        
        .copy-btn {
            background: #25D366;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 1rem;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: background 0.3s;
        }
        
        .copy-btn:hover {
            background: #128C7E;
        }
        
        .copy-instructions {
            background: white;
            padding: 15px;
            border-radius: 8px;
            border-left: 4px solid #25D366;
        }
        
        .copy-instructions ol {
            margin: 10px 0 0 20px;
        }
        
        .copy-instructions li {
            margin-bottom: 5px;
        }
        
        .message-preview {
            padding: 20px;
            background: white;
            border-radius: 10px;
            border: 2px solid #25D366;
            margin-top: 20px;
        }
        
        .message-preview h4 {
            margin-bottom: 15px;
            color: #25D366;
        }
        
        .preview-content {
            max-height: 200px;
            overflow-y: auto;
            padding: 15px;
            background: #f8f9fa;
            border-radius: 8px;
            margin-bottom: 15px;
            line-height: 1.6;
        }
        
        .preview-content strong {
            color: #25D366;
        }
        
        .troubleshooting {
            margin-top: 20px;
            padding: 15px;
            background: #fff3cd;
            border-radius: 8px;
            border: 1px solid #ffeaa7;
        }
        
        .troubleshooting details {
            cursor: pointer;
        }
        
        .troubleshooting summary {
            font-weight: bold;
            color: #856404;
            padding: 5px 0;
        }
        
        .troubleshoot-content {
            margin-top: 10px;
            padding: 10px;
            background: white;
            border-radius: 5px;
        }
        
        .troubleshoot-content ul {
            margin: 10px 0 0 20px;
        }
        
        @media (max-width: 768px) {
            .phone-number {
                flex-direction: column;
                gap: 10px;
            }
            
            .phone-number code {
                margin-right: 0;
                margin-bottom: 10px;
                width: 100%;
            }
            
            .whatsapp-btn {
                flex-direction: column;
                text-align: center;
                gap: 10px;
            }
            
            .whatsapp-btn i:first-child {
                margin-right: 0;
            }
            
            .whatsapp-btn .btn-text {
                text-align: center;
            }
        }
    `;
    
    document.head.appendChild(style);
}

function copyPhoneNumber(phoneNumber) {
    navigator.clipboard.writeText(phoneNumber).then(() => {
        showToast('Nomor berhasil disalin!', 'success');
        
        // Update button text temporarily
        const buttons = document.querySelectorAll('.copy-btn');
        buttons.forEach(btn => {
            if (btn.textContent.includes('Salin')) {
                const originalText = btn.innerHTML;
                btn.innerHTML = '<i class="fas fa-check"></i> Tersalin!';
                btn.style.background = '#128C7E';
                
                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.style.background = '#25D366';
                }, 2000);
            }
        });
    }).catch(err => {
        console.error('Failed to copy:', err);
        showToast('Gagal menyalin nomor', 'error');
    });
}

function copyMessageToClipboard(message) {
    navigator.clipboard.writeText(message).then(() => {
        showToast('Pesan berhasil disalin!', 'success');
    }).catch(err => {
        console.error('Failed to copy message:', err);
        showToast('Gagal menyalin pesan', 'error');
    });
}

function trackWhatsAppClick(method) {
    console.log(`WhatsApp opened via ${method}`);
    localStorage.setItem('whatsappLastOpened', JSON.stringify({
        method,
        timestamp: new Date().toISOString()
    }));
}

// ===== GAME PAGE =====
function initGamePage() {
    console.log("Initializing Game Page...");
    
    if (!isLoggedIn()) return;
    
    // Initialize logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
    
    // Initialize game
    initTetrisGame();
    
    // Initialize mobile controller buttons
    initMobileController();
    
    // Initialize game buttons
    const startBtn = document.getElementById('startGame');
    const pauseBtn = document.getElementById('pauseGame');
    const resetBtn = document.getElementById('resetGame');
    const playAgainBtn = document.getElementById('playAgain');
    
    if (startBtn) startBtn.addEventListener('click', startGame);
    if (pauseBtn) pauseBtn.addEventListener('click', togglePause);
    if (resetBtn) resetBtn.addEventListener('click', resetGame);
    if (playAgainBtn) playAgainBtn.addEventListener('click', resetGame);
}

function initTetrisGame() {
    game.canvas = document.getElementById('tetrisCanvas');
    game.ctx = game.canvas.getContext('2d');
    game.nextCanvas = document.getElementById('nextPieceCanvas');
    game.nextCtx = game.nextCanvas.getContext('2d');
    
    // Initialize board
    initBoard();
    
    // Initialize keyboard controls
    initKeyboardControls();
    
    // Draw initial state
    drawBoard();
    drawNextPiece();
}

function initBoard() {
    const rows = 20;
    const cols = 10;
    game.board = Array(rows).fill().map(() => Array(cols).fill(0));
}

function initKeyboardControls() {
    document.addEventListener('keydown', (e) => {
        if (game.gameOver || game.paused) return;
        
        switch(e.key) {
            case 'ArrowLeft':
                e.preventDefault();
                movePiece(-1, 0);
                break;
            case 'ArrowRight':
                e.preventDefault();
                movePiece(1, 0);
                break;
            case 'ArrowDown':
                e.preventDefault();
                if (!movePiece(0, 1)) {
                    lockPiece();
                    clearLines();
                    spawnNewPiece();
                }
                break;
            case 'ArrowUp':
                e.preventDefault();
                rotatePiece();
                break;
            case ' ':
                e.preventDefault();
                // Hard drop
                while(movePiece(0, 1)) {}
                lockPiece();
                clearLines();
                spawnNewPiece();
                break;
            case 'p':
            case 'P':
                e.preventDefault();
                togglePause();
                break;
        }
    });
}

function initMobileController() {
    // Left button
    const moveLeftBtn = document.querySelector('.move-left');
    if (moveLeftBtn) {
        moveLeftBtn.addEventListener('click', () => {
            if (!game.gameOver && !game.paused) {
                movePiece(-1, 0);
            }
        });
    }
    
    // Right button
    const moveRightBtn = document.querySelector('.move-right');
    if (moveRightBtn) {
        moveRightBtn.addEventListener('click', () => {
            if (!game.gameOver && !game.paused) {
                movePiece(1, 0);
            }
        });
    }
    
    // Rotate button
    const rotateBtn = document.querySelector('.rotate-btn');
    if (rotateBtn) {
        rotateBtn.addEventListener('click', () => {
            if (!game.gameOver && !game.paused) {
                rotatePiece();
            }
        });
    }
    
    // Speed down button
    const speedDownBtn = document.querySelector('.speed-down');
    if (speedDownBtn) {
        speedDownBtn.addEventListener('click', () => {
            if (!game.gameOver && !game.paused) {
                if (!movePiece(0, 1)) {
                    lockPiece();
                    clearLines();
                    spawnNewPiece();
                }
            }
        });
    }
    
    // Hard drop button
    const hardDropBtn = document.querySelector('.hard-drop');
    if (hardDropBtn) {
        hardDropBtn.addEventListener('click', () => {
            if (!game.gameOver && !game.paused) {
                while(movePiece(0, 1)) {}
                lockPiece();
                clearLines();
                spawnNewPiece();
            }
        });
    }
    
    // Pause button
    const pauseBtn = document.querySelector('.pause-btn');
    if (pauseBtn) {
        pauseBtn.addEventListener('click', togglePause);
    }
    
    // Restart button
    const restartBtn = document.querySelector('.restart-btn');
    if (restartBtn) {
        restartBtn.addEventListener('click', resetGame);
    }
}

function startGame() {
    if (game.gameOver) {
        resetGame();
    }
    
    game.gameOver = false;
    game.paused = false;
    
    // Hide game over message
    const gameOverSection = document.getElementById('gameOverMessage');
    if (gameOverSection) {
        gameOverSection.style.display = 'none';
    }
    
    // Create first piece if not exists
    if (!game.currentPiece) {
        game.currentPiece = createRandomPiece();
        game.nextPiece = createRandomPiece();
    }
    
    // Start game loop
    game.lastTime = performance.now();
    requestAnimationFrame(gameLoop);
}

function gameLoop(currentTime) {
    if (game.paused || game.gameOver) return;
    
    const deltaTime = currentTime - game.lastTime;
    
    if (deltaTime > game.dropInterval / game.level) {
        if (!movePiece(0, 1)) {
            lockPiece();
            clearLines();
            spawnNewPiece();
        }
        game.lastTime = currentTime;
    }
    
    drawBoard();
    drawNextPiece();
    
    if (!game.gameOver) {
        requestAnimationFrame(gameLoop);
    }
}

function createRandomPiece() {
    const piece = PIECES[Math.floor(Math.random() * PIECES.length)];
    return {
        shape: piece.shape,
        color: piece.color,
        x: Math.floor(10 / 2) - Math.floor(piece.shape[0].length / 2),
        y: 0
    };
}

function drawBoard() {
    if (!game.ctx || !game.canvas) return;
    
    // Clear canvas
    game.ctx.fillStyle = '#000';
    game.ctx.fillRect(0, 0, game.canvas.width, game.canvas.height);
    
    // Draw board
    for (let y = 0; y < 20; y++) {
        for (let x = 0; x < 10; x++) {
            if (game.board[y][x]) {
                drawBlock(game.ctx, x, y, game.board[y][x]);
            }
        }
    }
    
    // Draw current piece
    if (game.currentPiece) {
        for (let y = 0; y < game.currentPiece.shape.length; y++) {
            for (let x = 0; x < game.currentPiece.shape[y].length; x++) {
                if (game.currentPiece.shape[y][x]) {
                    drawBlock(game.ctx, 
                        game.currentPiece.x + x, 
                        game.currentPiece.y + y, 
                        game.currentPiece.color);
                }
            }
        }
    }
    
    // Draw grid lines
    game.ctx.strokeStyle = '#333';
    game.ctx.lineWidth = 1;
    
    for (let x = 0; x <= 10; x++) {
        game.ctx.beginPath();
        game.ctx.moveTo(x * 30, 0);
        game.ctx.lineTo(x * 30, 600);
        game.ctx.stroke();
    }
    
    for (let y = 0; y <= 20; y++) {
        game.ctx.beginPath();
        game.ctx.moveTo(0, y * 30);
        game.ctx.lineTo(300, y * 30);
        game.ctx.stroke();
    }
}

function drawBlock(ctx, x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * 30, y * 30, 30, 30);
    
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(x * 30, y * 30, 30, 30);
    
    // 3D effect
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.fillRect(x * 30, y * 30, 28, 3);
    ctx.fillRect(x * 30, y * 30, 3, 28);
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.fillRect(x * 30 + 3, y * 30 + 27, 25, 3);
    ctx.fillRect(x * 30 + 27, y * 30 + 3, 3, 25);
}

function drawNextPiece() {
    if (!game.nextCtx || !game.nextPiece) return;
    
    game.nextCtx.clearRect(0, 0, game.nextCanvas.width, game.nextCanvas.height);
    
    const piece = game.nextPiece;
    const offsetX = (100 - piece.shape[0].length * 20) / 2;
    const offsetY = (100 - piece.shape.length * 20) / 2;
    
    for (let y = 0; y < piece.shape.length; y++) {
        for (let x = 0; x < piece.shape[y].length; x++) {
            if (piece.shape[y][x]) {
                game.nextCtx.fillStyle = piece.color;
                game.nextCtx.fillRect(
                    offsetX + x * 20,
                    offsetY + y * 20,
                    20, 20
                );
                
                game.nextCtx.strokeStyle = '#fff';
                game.nextCtx.strokeRect(
                    offsetX + x * 20,
                    offsetY + y * 20,
                    20, 20
                );
            }
        }
    }
}

function movePiece(dx, dy) {
    if (!game.currentPiece) return false;
    
    game.currentPiece.x += dx;
    game.currentPiece.y += dy;
    
    if (checkCollision()) {
        game.currentPiece.x -= dx;
        game.currentPiece.y -= dy;
        return false;
    }
    
    return true;
}

function checkCollision() {
    const piece = game.currentPiece;
    
    for (let y = 0; y < piece.shape.length; y++) {
        for (let x = 0; x < piece.shape[y].length; x++) {
            if (piece.shape[y][x]) {
                const boardX = piece.x + x;
                const boardY = piece.y + y;
                
                if (
                    boardX < 0 ||
                    boardX >= 10 ||
                    boardY >= 20 ||
                    (boardY >= 0 && game.board[boardY][boardX])
                ) {
                    return true;
                }
            }
        }
    }
    
    return false;
}

function rotatePiece() {
    if (!game.currentPiece) return;
    
    const originalShape = game.currentPiece.shape;
    const rows = originalShape.length;
    const cols = originalShape[0].length;
    
    // Create rotated shape
    const rotated = Array(cols).fill().map(() => Array(rows).fill(0));
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            rotated[x][rows - 1 - y] = originalShape[y][x];
        }
    }
    
    const originalShapeBackup = game.currentPiece.shape;
    game.currentPiece.shape = rotated;
    
    // Wall kick
    if (checkCollision()) {
        // Try moving left
        game.currentPiece.x--;
        if (checkCollision()) {
            // Try moving right
            game.currentPiece.x += 2;
            if (checkCollision()) {
                // Try moving up
                game.currentPiece.x--;
                game.currentPiece.y--;
                if (checkCollision()) {
                    // Restore original shape
                    game.currentPiece.shape = originalShapeBackup;
                    game.currentPiece.y++;
                }
            }
        }
    }
}

function lockPiece() {
    const piece = game.currentPiece;
    
    for (let y = 0; y < piece.shape.length; y++) {
        for (let x = 0; x < piece.shape[y].length; x++) {
            if (piece.shape[y][x]) {
                const boardX = piece.x + x;
                const boardY = piece.y + y;
                
                if (boardY >= 0) {
                    game.board[boardY][boardX] = piece.color;
                }
            }
        }
    }
}

function clearLines() {
    let linesCleared = 0;
    
    for (let y = 19; y >= 0; y--) {
        if (game.board[y].every(cell => cell !== 0)) {
            // Remove line
            game.board.splice(y, 1);
            // Add new empty line at top
            game.board.unshift(Array(10).fill(0));
            linesCleared++;
            y++; // Check same line again after shift
        }
    }
    
    if (linesCleared > 0) {
        // Update score
        game.lines += linesCleared;
        game.score += linesCleared * 100 * game.level;
        
        // Update level every 10 lines
        game.level = Math.floor(game.lines / 10) + 1;
        
        // Update display
        updateGameDisplay();
    }
}

function spawnNewPiece() {
    game.currentPiece = game.nextPiece;
    game.nextPiece = createRandomPiece();
    
    // Reset position
    game.currentPiece.x = Math.floor(10 / 2) - Math.floor(game.currentPiece.shape[0].length / 2);
    game.currentPiece.y = 0;
    
    // Check game over
    if (checkCollision()) {
        gameOver();
    }
}

function updateGameDisplay() {
    const scoreElement = document.getElementById('score');
    const levelElement = document.getElementById('level');
    const linesElement = document.getElementById('lines');
    
    if (scoreElement) scoreElement.textContent = game.score;
    if (levelElement) levelElement.textContent = game.level;
    if (linesElement) linesElement.textContent = game.lines;
}

function gameOver() {
    game.gameOver = true;
    
    // Update final score display
    const finalScore = document.getElementById('finalScore');
    const finalLevel = document.getElementById('finalLevel');
    
    if (finalScore) finalScore.textContent = game.score;
    if (finalLevel) finalLevel.textContent = game.level;
    
    // Show random compliment
    const compliments = [
        "Game mungkin berakhir, tapi cintaku untukmu takkan pernah berakhir! 💖",
        "Kalah dalam game tidak apa, yang penting aku menang hatimu! 😊",
        "Setiap baris yang kususun adalah kenangan indah bersamamu! ✨",
        "Level game bisa selesai, tapi level cintaku untukmu tak terbatas! 🌟",
        "Skor ini tidak ada artinya dibanding nilai cintaku untukmu! 💕",
        "Bahkan ketika game over, senyummu tetap menjadi kemenangan terbesarku! 😄",
        "Setiap balok yang jatuh mengingatkanku pada bagaimana aku jatuh cinta padamu! 💘"
    ];
    
    const randomCompliment = compliments[Math.floor(Math.random() * compliments.length)];
    const complimentText = document.getElementById('complimentText');
    if (complimentText) {
        complimentText.textContent = randomCompliment;
    }
    
    // Show game over message
    const gameOverSection = document.getElementById('gameOverMessage');
    if (gameOverSection) {
        gameOverSection.style.display = 'block';
        gameOverSection.scrollIntoView({ behavior: 'smooth' });
    }
}

function togglePause() {
    if (game.gameOver) return;
    
    game.paused = !game.paused;
    const pauseBtn = document.getElementById('pauseGame');
    const mobilePauseBtn = document.querySelector('.pause-btn');
    
    if (pauseBtn) {
        if (game.paused) {
            pauseBtn.innerHTML = '<i class="fas fa-play"></i> Lanjut';
            pauseBtn.setAttribute('aria-label', 'Lanjutkan permainan');
        } else {
            pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Jeda';
            pauseBtn.setAttribute('aria-label', 'Jeda permainan');
            // Continue game loop
            game.lastTime = performance.now() - (game.dropInterval / game.level);
            requestAnimationFrame(gameLoop);
        }
    }
    
    if (mobilePauseBtn) {
        if (game.paused) {
            mobilePauseBtn.innerHTML = '<i class="fas fa-play"></i><span class="btn-label">Lanjut</span>';
        } else {
            mobilePauseBtn.innerHTML = '<i class="fas fa-pause"></i><span class="btn-label">Jeda</span>';
        }
    }
}

function resetGame() {
    // Reset game state
    game.board = Array(20).fill().map(() => Array(10).fill(0));
    game.score = 0;
    game.level = 1;
    game.lines = 0;
    game.gameOver = false;
    game.paused = false;
    
    // Create new pieces
    game.currentPiece = createRandomPiece();
    game.nextPiece = createRandomPiece();
    
    // Update display
    updateGameDisplay();
    drawBoard();
    drawNextPiece();
    
    // Hide game over message
    const gameOverSection = document.getElementById('gameOverMessage');
    if (gameOverSection) {
        gameOverSection.style.display = 'none';
    }
    
    // Update pause button
    const pauseBtn = document.getElementById('pauseGame');
    if (pauseBtn) {
        pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Jeda';
        pauseBtn.setAttribute('aria-label', 'Jeda permainan');
    }
    
    const mobilePauseBtn = document.querySelector('.pause-btn');
    if (mobilePauseBtn) {
        mobilePauseBtn.innerHTML = '<i class="fas fa-pause"></i><span class="btn-label">Jeda</span>';
    }
}

// ===== UTILITY FUNCTIONS =====
function logout() {
    localStorage.removeItem('birthdayLoggedIn');
    localStorage.removeItem('birthdayUsername');
    window.location.href = 'index.html';
}

function initNavigation() {
    // Previous button
    const prevButtons = document.querySelectorAll('#prev-btn');
    prevButtons.forEach(btn => {
        btn.addEventListener('click', goToPreviousPage);
    });
    
    // Next button
    const nextButtons = document.querySelectorAll('#next-btn');
    nextButtons.forEach(btn => {
        btn.addEventListener('click', goToNextPage);
    });
    
    // Home button
    const homeButtons = document.querySelectorAll('.home-btn');
    homeButtons.forEach(btn => {
        btn.addEventListener('click', goToHomePage);
    });
}

function goToPreviousPage() {
    const pages = ['birthday.html', 'memories.html', 'message.html', 'game.html'];
    const currentPage = window.location.pathname.split('/').pop();
    
    let currentIndex = pages.indexOf(currentPage);
    if (currentIndex === -1) currentIndex = 0;
    
    const prevIndex = (currentIndex - 1 + pages.length) % pages.length;
    window.location.href = pages[prevIndex];
}

function goToNextPage() {
    const pages = ['birthday.html', 'memories.html', 'message.html', 'game.html'];
    const currentPage = window.location.pathname.split('/').pop();
    
    let currentIndex = pages.indexOf(currentPage);
    if (currentIndex === -1) currentIndex = 0;
    
    const nextIndex = (currentIndex + 1) % pages.length;
    window.location.href = pages[nextIndex];
}

function goToHomePage() {
    window.location.href = 'birthday.html';
}

function showToast(message, type = 'success') {
    // Remove existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    // Create toast
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    
    // Style toast
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'error' ? '#ff4444' : type === 'info' ? '#2196F3' : '#25D366'};
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease, fadeOut 0.3s ease 2.7s;
        max-width: 300px;
    `;
    
    document.body.appendChild(toast);
    
    // Add animation styles if not exists
    if (!document.querySelector('#toast-animations')) {
        const style = document.createElement('style');
        style.id = 'toast-animations';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes fadeOut {
                from { opacity: 1; }
                to { opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Remove toast after 3 seconds
    setTimeout(() => {
        if (toast.parentNode === document.body) {
            document.body.removeChild(toast);
        }
    }, 3000);
}

// ===== ANIMATIONS FOR PAGES =====
function initFloatingElements() {
    // For login page
    if (document.querySelector('.floating-hearts')) {
        createFloatingHearts(10);
    }
    
    if (document.querySelector('.balloons')) {
        animateBalloons();
    }
    
    // For birthday page
    if (document.querySelector('.balloon-animation')) {
        createBalloonAnimations(8);
    }
    
    // For memories page
    if (document.querySelector('.hearts-animation')) {
        createHeartsAnimation(12);
    }
}

function createFloatingHearts(count) {
    const container = document.querySelector('.floating-hearts');
    if (!container) return;
    
    // Clear existing hearts
    container.innerHTML = '';
    
    for (let i = 0; i < count; i++) {
        const heart = document.createElement('div');
        heart.className = 'heart';
        heart.setAttribute('aria-hidden', 'true');
        heart.style.cssText = `
            left: ${Math.random() * 100}%;
            animation-delay: ${i * 2}s;
            width: ${15 + Math.random() * 10}px;
            height: ${15 + Math.random() * 10}px;
        `;
        container.appendChild(heart);
    }
}

function animateBalloons() {
    const balloons = document.querySelectorAll('.balloon');
    balloons.forEach((balloon, index) => {
        balloon.setAttribute('aria-hidden', 'true');
        balloon.style.cssText = `
            left: ${10 + index * 20}%;
            animation-delay: ${index * 3}s;
            width: ${40 + Math.random() * 20}px;
            height: ${60 + Math.random() * 20}px;
        `;
    });
}

function createBalloonAnimations(count) {
    const container = document.querySelector('.balloon-animation');
    if (!container) return;
    
    // Clear existing balloons
    container.innerHTML = '';
    
    const colors = ['pink', 'blue', 'yellow', 'green', 'purple'];
    
    for (let i = 0; i < count; i++) {
        const balloon = document.createElement('div');
        balloon.className = 'balloon-anim';
        balloon.setAttribute('aria-hidden', 'true');
        balloon.style.cssText = `
            left: ${Math.random() * 100}%;
            animation-delay: ${i * 3}s;
            background: var(--primary-${colors[Math.floor(Math.random() * colors.length)]});
        `;
        container.appendChild(balloon);
    }
}

function createHeartsAnimation(count) {
    const container = document.querySelector('.hearts-animation');
    if (!container) return;
    
    // Clear existing hearts
    container.innerHTML = '';
    
    for (let i = 0; i < count; i++) {
        const heart = document.createElement('div');
        heart.setAttribute('aria-hidden', 'true');
        heart.style.cssText = `
            position: absolute;
            width: 15px;
            height: 15px;
            background: var(--primary-pink);
            transform: rotate(45deg);
            opacity: 0.3;
            animation: floatHeart ${15 + Math.random() * 10}s infinite linear;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
        `;
        
        heart.style.animationDelay = `${Math.random() * 10}s`;
        
        container.appendChild(heart);
    }
    
    // Add animation if not exists
    if (!document.querySelector('#hearts-animation-style')) {
        const style = document.createElement('style');
        style.id = 'hearts-animation-style';
        style.textContent = `
            .hearts-animation div::before,
            .hearts-animation div::after {
                content: '';
                position: absolute;
                width: 15px;
                height: 15px;
                background: inherit;
                border-radius: 50%;
            }
            .hearts-animation div::before {
                top: -7.5px;
                left: 0;
            }
            .hearts-animation div::after {
                top: 0;
                left: -7.5px;
            }
            @keyframes floatHeart {
                0% {
                    transform: rotate(45deg) translateY(100vh) rotate(0deg);
                    opacity: 0;
                }
                10% {
                    opacity: 0.3;
                }
                90% {
                    opacity: 0.3;
                }
                100% {
                    transform: rotate(45deg) translateY(-100px) rotate(360deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Jika Anda ingin kontrol playsinline dengan JavaScript
document.addEventListener('DOMContentLoaded', function() {
  const videos = document.querySelectorAll('.memory-video');
  
  videos.forEach(video => {
    // Cek jika iOS/Safari
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    
    if (isIOS || isSafari) {
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
    } else {
      video.removeAttribute('playsinline');
      video.removeAttribute('webkit-playsinline');
    }
  });
});

// ===== INITIALIZE ANIMATIONS =====
document.addEventListener('DOMContentLoaded', function() {
    // Initialize animations
    initFloatingElements();
    
    console.log("Website Ulang Tahun - Ready! 🎉");
});