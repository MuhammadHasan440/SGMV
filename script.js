

(function() {
    'use strict';

    // ============================================
    // Track Data
    // ============================================
    const tracks = [
        {
            title: 'Come This Way',
            artist: 'SGMV',
            src: '/audios/Come This Way ft Ym96.mp3',
            cover: '/images/cover.jpg',
            duration: '3:24'
        },
        {
            title: 'Run From Nothing',
            artist: 'SGMV x K7',
            src: '/audios/sgmv x k7 - run from nothing.mp3',
          cover: '/images/cover.jpg',
            duration: '3:45'
        },
        {
            title: 'Cashout',
            artist: 'SGMV',
            src: '/audios/CashOut.mp3',
           cover: '/images/cover.jpg',
            duration: '2:29'
        },
        {
            title: 'Evicting Pain',
            artist: 'SGMV',
            src: '/audios/evicting pain.mp3',
            cover: '/images/cover.jpg',
            duration: '4:12'
        }
    ];

    // ============================================
    // State
    // ============================================
    let currentTrackIndex = -1;
    let isPlaying = false;
    let isDragging = false;

    // ============================================
    // DOM Elements
    // ============================================
    const audio = document.getElementById('audioPlayer');
    const playPauseBtn = document.getElementById('playPauseBtn');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const skipBack = document.getElementById('skipBack');
    const skipForward = document.getElementById('skipForward');
    const progressFill = document.getElementById('progressFill');
    const progressThumb = document.getElementById('progressThumb');
    const currentTimeEl = document.getElementById('currentTime');
    const totalTimeEl = document.getElementById('totalTime');
    const volumeSlider = document.getElementById('volumeSlider');
    const volumeFill = document.getElementById('volumeFill');
    const playerTitle = document.getElementById('playerTitle');
    const playerArtist = document.getElementById('playerArtist');
    const playerCover = document.getElementById('playerCover');
    const coverRing = document.getElementById('coverRing');
    const playIcon = playPauseBtn.querySelector('.play-icon');
    const pauseIcon = playPauseBtn.querySelector('.pause-icon');
    const trackCards = document.querySelectorAll('.track-card');
    const featuredPlayBtns = document.querySelectorAll('.featured-play-btn');
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    const contactForm = document.getElementById('contactForm');

    // ============================================
    // Audio Player Functions
    // ============================================
    function loadTrack(index) {
        if (index < 0 || index >= tracks.length) return;
        
        currentTrackIndex = index;
        const track = tracks[index];
        
        audio.src = track.src;
        playerTitle.textContent = track.title;
        playerArtist.textContent = track.artist;
        playerCover.src = track.cover;
        totalTimeEl.textContent = track.duration;
        
        // Update active states
        trackCards.forEach((card, i) => {
            card.classList.toggle('active', i === index);
        });
        
        // Reset progress
        progressFill.style.width = '0%';
        currentTimeEl.textContent = '0:00';
        
        // Load metadata
        audio.load();
    }

    function togglePlay() {
        if (currentTrackIndex === -1) {
            loadTrack(0);
        }
        
        if (audio.paused) {
            audio.play().catch(err => console.log('Audio play error:', err));
        } else {
            audio.pause();
        }
    }

    function updatePlayButton() {
        if (isPlaying) {
            playIcon.style.display = 'none';
            pauseIcon.style.display = 'block';
            playerCover.parentElement.classList.add('playing');
        } else {
            playIcon.style.display = 'block';
            pauseIcon.style.display = 'none';
            playerCover.parentElement.classList.remove('playing');
        }
    }

    function playNext() {
        const nextIndex = (currentTrackIndex + 1) % tracks.length;
        loadTrack(nextIndex);
        if (isPlaying) {
            audio.play().catch(err => console.log('Audio play error:', err));
        }
    }

    function playPrev() {
        const prevIndex = currentTrackIndex <= 0 ? tracks.length - 1 : currentTrackIndex - 1;
        loadTrack(prevIndex);
        if (isPlaying) {
            audio.play().catch(err => console.log('Audio play error:', err));
        }
    }

    function skip(seconds) {
        if (audio.readyState >= 2) {
            audio.currentTime = Math.max(0, Math.min(audio.duration || 0, audio.currentTime + seconds));
        }
    }

    function formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    function updateProgress() {
        if (!audio.duration || isDragging) return;
        
        const percent = (audio.currentTime / audio.duration) * 100;
        progressFill.style.width = percent + '%';
        currentTimeEl.textContent = formatTime(audio.currentTime);
    }

    function seekTo(percent) {
        if (!audio.duration) return;
        audio.currentTime = (percent / 100) * audio.duration;
    }

    // ============================================
    // Waveform Visualization
    // ============================================
    const waveformCanvas = document.getElementById('waveformCanvas');
    let waveformCtx = null;
    let waveformBars = [];
    let waveformAnimationId = null;

    function initWaveform() {
        if (!waveformCanvas) return;
        
        const dpr = window.devicePixelRatio || 1;
        const rect = waveformCanvas.getBoundingClientRect();
        waveformCanvas.width = rect.width * dpr;
        waveformCanvas.height = rect.height * dpr;
        waveformCtx = waveformCanvas.getContext('2d');
        waveformCtx.scale(dpr, dpr);
        
        const barCount = 60;
        waveformBars = [];
        for (let i = 0; i < barCount; i++) {
            waveformBars.push({
                height: Math.random() * 0.5 + 0.1,
                targetHeight: Math.random() * 0.5 + 0.1,
                speed: Math.random() * 0.03 + 0.01
            });
        }
    }

    function drawWaveform() {
        if (!waveformCtx || !waveformCanvas) return;
        
        const rect = waveformCanvas.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        
        waveformCtx.clearRect(0, 0, width, height);
        
        const barWidth = (width / waveformBars.length) * 0.6;
        const gap = (width / waveformBars.length) * 0.4;
        
        waveformBars.forEach((bar, i) => {
            // Smoothly interpolate height
            bar.height += (bar.targetHeight - bar.height) * bar.speed;
            
            // Update target randomly when playing
            if (isPlaying && Math.random() < 0.05) {
                bar.targetHeight = Math.random() * 0.8 + 0.1;
            } else if (!isPlaying) {
                bar.targetHeight = 0.15;
            }
            
            const barHeight = bar.height * height;
            const x = i * (barWidth + gap) + gap / 2;
            const y = (height - barHeight) / 2;
            
            // Gradient
            const gradient = waveformCtx.createLinearGradient(0, y, 0, y + barHeight);
            gradient.addColorStop(0, 'rgba(201, 169, 110, 0.1)');
            gradient.addColorStop(0.5, 'rgba(201, 169, 110, 0.5)');
            gradient.addColorStop(1, 'rgba(201, 169, 110, 0.1)');
            
            waveformCtx.fillStyle = gradient;
            waveformCtx.fillRect(x, y, barWidth, barHeight);
            
            // Glow effect for center bars
            if (Math.abs(i - waveformBars.length / 2) < 5) {
                waveformCtx.fillStyle = 'rgba(201, 169, 110, 0.3)';
                waveformCtx.fillRect(x, y, barWidth, barHeight);
            }
        });
        
        waveformAnimationId = requestAnimationFrame(drawWaveform);
    }

    // ============================================
    // Particles
    // ============================================
    function initParticles() {
        const container = document.getElementById('particles');
        if (!container) return;
        
        const particleCount = 30;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDuration = (Math.random() * 15 + 10) + 's';
            particle.style.animationDelay = (Math.random() * 10) + 's';
            particle.style.opacity = Math.random() * 0.3 + 0.1;
            particle.style.width = (Math.random() * 3 + 1) + 'px';
            particle.style.height = particle.style.width;
            container.appendChild(particle);
        }
    }

    // ============================================
    // Scroll Reveal
    // ============================================
    function initScrollReveal() {
        const revealElements = document.querySelectorAll(
            '.section-header, .track-card, .featured-card, .gallery-item, .social-card, .about-text, .about-vision, .stat-item'
        );
        
        revealElements.forEach(el => el.classList.add('reveal'));
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        });
        
        revealElements.forEach(el => observer.observe(el));
    }

    // ============================================
    // Navbar Scroll Effect
    // ============================================
    function handleNavbarScroll() {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }

    // ============================================
    // Mobile Menu
    // ============================================
    function toggleMobileMenu() {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
        document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
    }

    // ============================================
    // Smooth Scroll
    // ============================================
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    // Close mobile menu if open
                    if (navLinks.classList.contains('active')) {
                        toggleMobileMenu();
                    }
                    
                    const offset = 80;
                    const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    // ============================================
    // Contact Form
    // ============================================
    function handleContactSubmit(e) {
        e.preventDefault();
        
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const message = document.getElementById('message').value;
        
        // Show success feedback
        const btn = contactForm.querySelector('button[type="submit"]');
        const originalText = btn.textContent;
        btn.textContent = 'Message Sent!';
        btn.style.background = 'var(--gold)';
        
        setTimeout(() => {
            btn.textContent = originalText;
            btn.style.background = '';
            contactForm.reset();
        }, 3000);
        
        console.log('Contact form submitted:', { name, email, message });
    }

    // ============================================
    // Parallax Effect
    // ============================================
    function initParallax() {
        const heroImage = document.querySelector('.hero-image');
        if (!heroImage) return;
        
        let ticking = false;
        
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    const scrollY = window.scrollY;
                    const heroHeight = document.querySelector('.hero').offsetHeight;
                    
                    if (scrollY < heroHeight) {
                        const parallaxValue = scrollY * 0.3;
                        heroImage.style.transform = `translateY(${parallaxValue}px) scale(1.05)`;
                    }
                    
                    ticking = false;
                });
                ticking = true;
            }
        });
    }

    // ============================================
    // Mouse Glow Effect
    // ============================================
    function initMouseGlow() {
        const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
        if (isTouchDevice) return;
        
        const cards = document.querySelectorAll('.track-card, .featured-card, .social-card, .gallery-item');
        
        cards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                
                card.style.setProperty('--mouse-x', x + '%');
                card.style.setProperty('--mouse-y', y + '%');
            });
        });
    }

    // ============================================
    // Event Listeners
    // ============================================
    function initEventListeners() {
        // Audio events
        audio.addEventListener('play', () => {
            isPlaying = true;
            updatePlayButton();
        });
        
        audio.addEventListener('pause', () => {
            isPlaying = false;
            updatePlayButton();
        });
        
        audio.addEventListener('timeupdate', updateProgress);
        
        audio.addEventListener('ended', () => {
            playNext();
        });
        
        audio.addEventListener('loadedmetadata', () => {
            totalTimeEl.textContent = formatTime(audio.duration);
        });
        
        // Player controls
        playPauseBtn.addEventListener('click', togglePlay);
        nextBtn.addEventListener('click', playNext);
        prevBtn.addEventListener('click', playPrev);
        skipForward.addEventListener('click', () => skip(10));
        skipBack.addEventListener('click', () => skip(-10));
        
        // Progress bar
        const progressContainer = document.querySelector('.progress-bar-container');
        
        progressContainer.addEventListener('click', (e) => {
            const rect = progressContainer.getBoundingClientRect();
            const percent = ((e.clientX - rect.left) / rect.width) * 100;
            seekTo(percent);
        });
        
        progressContainer.addEventListener('mousedown', () => {
            isDragging = true;
        });
        
        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const rect = progressContainer.getBoundingClientRect();
            const percent = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
            progressFill.style.width = percent + '%';
        });
        
        document.addEventListener('mouseup', (e) => {
            if (isDragging) {
                const rect = progressContainer.getBoundingClientRect();
                const percent = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
                seekTo(percent);
                isDragging = false;
            }
        });
        
        // Volume
        volumeSlider.addEventListener('input', (e) => {
            const value = e.target.value;
            audio.volume = value;
            volumeFill.style.width = (value * 100) + '%';
        });
        
        // Track cards
        trackCards.forEach((card, index) => {
            card.addEventListener('click', () => {
                loadTrack(index);
                audio.play().catch(err => console.log('Audio play error:', err));
            });
            
            const playBtn = card.querySelector('.track-play-btn');
            if (playBtn) {
                playBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    loadTrack(index);
                    audio.play().catch(err => console.log('Audio play error:', err));
                });
            }
        });
        
        // Featured play buttons
        featuredPlayBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const index = parseInt(btn.dataset.index);
                loadTrack(index);
                audio.play().catch(err => console.log('Audio play error:', err));
                
                // Scroll to music section
                document.getElementById('music').scrollIntoView({ behavior: 'smooth' });
            });
        });
        
        // Navbar
        window.addEventListener('scroll', handleNavbarScroll);
        
        // Hamburger
        hamburger.addEventListener('click', toggleMobileMenu);
        
        // Contact form
        if (contactForm) {
            contactForm.addEventListener('submit', handleContactSubmit);
        }
        
        // Window resize
        window.addEventListener('resize', () => {
            initWaveform();
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
                e.preventDefault();
                togglePlay();
            }
            if (e.code === 'ArrowRight' && e.ctrlKey) {
                e.preventDefault();
                skip(10);
            }
            if (e.code === 'ArrowLeft' && e.ctrlKey) {
                e.preventDefault();
                skip(-10);
            }
        });
    }

    // ============================================
    // Initialization
    // ============================================
    function init() {
        // Set initial volume
        audio.volume = 0.8;
        volumeFill.style.width = '80%';
        
        // Load first track (but don't play)
        loadTrack(0);
        
        // Initialize all features
        initParticles();
        initWaveform();
        drawWaveform();
        initScrollReveal();
        initSmoothScroll();
        initParallax();
        initMouseGlow();
        initEventListeners();
        
        // Initial navbar state
        handleNavbarScroll();
        
        console.log('SGMV Website initialized');
    }

    // Start when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();

