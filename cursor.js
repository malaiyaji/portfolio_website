// cursor.js
(function () {
    // 1. Inject Styles dynamically
    const style = document.createElement('style');
    style.textContent = `
        /* Hide native cursor globally */
        *, a, button, input, select, textarea {
            cursor: none !important;
        }

        /* PAC-MAN CURSOR */
        #pacman-cursor {
            width: 32px;
            height: 32px;
            position: fixed;
            left: 0;
            top: 0;
            background: #FFFF00;
            border-radius: 50%;
            z-index: 999999;
            pointer-events: none;
            clip-path: polygon(100% 25%, 100% 75%, 50% 50%, 100% 25%, 0% 0%, 0% 100%, 100% 100%);
            box-shadow: 0 0 15px rgba(255, 255, 0, 0.6);
            transform: translate3d(-50%, -50%, 0);
            will-change: transform;
            transition: width 0.15s ease-out, height 0.15s ease-out;
        }

        .pacman-eye {
            width: 15%;
            height: 15%;
            background: black;
            border-radius: 50%;
            position: absolute;
            top: 20%;
            left: 35%;
        }

        .chomping {
            animation: chomp 0.2s infinite alternate ease-in-out;
        }

        @keyframes chomp {
            0% {
                clip-path: polygon(100% 12%, 100% 88%, 50% 50%, 100% 12%, 0% 0%, 0% 100%, 100% 100%);
            }
            100% {
                clip-path: polygon(100% 48%, 100% 52%, 50% 50%, 100% 48%, 0% 0%, 0% 100%, 100% 100%);
            }
        }

        /* GHOST TRAILERS */
        .ghost-trail {
            width: 14px;
            height: 16px;
            position: fixed;
            left: 0;
            top: 0;
            border-top-left-radius: 7px;
            border-top-right-radius: 7px;
            z-index: 999998;
            pointer-events: none;
            transform: translate3d(-50%, -50%, 0);
            will-change: transform;
            display: flex;
            justify-content: space-evenly;
            align-items: flex-start;
            padding-top: 3px;
            box-sizing: border-box;
            box-shadow: 0 0 8px rgba(255, 255, 255, 0.2);
            clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 85% 85%, 70% 100%, 50% 85%, 30% 100%, 15% 85%, 0% 100%);
        }

        .ghost-eye {
            width: 3px;
            height: 4px;
            background: white;
            border-radius: 50%;
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .ghost-pupil {
            width: 1.5px;
            height: 1.5px;
            background: blue;
            border-radius: 50%;
            position: absolute;
            bottom: 0.5px;
            right: 0.5px;
        }
    `;
    document.head.appendChild(style);

    // 2. Inject Cursor Element
    let cursor = document.getElementById('pacman-cursor');
    if (!cursor) {
        cursor = document.createElement('div');
        cursor.id = 'pacman-cursor';
        document.body.appendChild(cursor);
    }

    // Inject Eye
    let eye = cursor.querySelector('.pacman-eye');
    if (!eye) {
        eye = document.createElement('div');
        eye.className = 'pacman-eye';
        cursor.appendChild(eye);
    }

    // 3. Inject 4 Ghost Trailers
    const ghostColors = [
        '#FF3131', // Blinky (Red)
        '#FFB8FF', // Pinky (Pink)
        '#00FFFF', // Inky (Cyan)
        '#FFB852'  // Clyde (Orange)
    ];

    const ghosts = [];
    ghostColors.forEach((color, idx) => {
        let g = document.createElement('div');
        g.className = 'ghost-trail';
        g.style.background = color;
        g.style.boxShadow = `0 0 10px ${color}88`;

        // Left eye
        let eyeL = document.createElement('div');
        eyeL.className = 'ghost-eye';
        let pupilL = document.createElement('div');
        pupilL.className = 'ghost-pupil';
        eyeL.appendChild(pupilL);

        // Right eye
        let eyeR = document.createElement('div');
        eyeR.className = 'ghost-eye';
        let pupilR = document.createElement('div');
        pupilR.className = 'ghost-pupil';
        eyeR.appendChild(pupilR);

        g.appendChild(eyeL);
        g.appendChild(eyeR);

        document.body.appendChild(g);
        ghosts.push({
            el: g,
            x: window.innerWidth / 2,
            y: window.innerHeight / 2,
            delay: (idx + 1) * 4 // tighter delay spacing for high responsiveness
        });
    });

    // 4. Mouse Coordinate Tracking
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let posX = window.innerWidth / 2;
    let posY = window.innerHeight / 2;
    let currentAngle = 0;

    // Coordinate history for trail
    const history = [];
    const maxHistory = 60;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // 5. Update loop
    function updateCursor() {
        const dx = mouseX - posX;
        const dy = mouseY - posY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Extremely snappy yet fluid physics interpolation for Pac-man
        const ease = 0.32;
        posX += dx * ease;
        posY += dy * ease;

        // Record history of position
        history.unshift({ x: posX, y: posY, dx, dy });
        if (history.length > maxHistory) {
            history.pop();
        }

        // Determine rotation angle if moving
        if (dist > 1.2) {
            const targetAngle = Math.atan2(dy, dx) * (180 / Math.PI);
            let diff = targetAngle - currentAngle;
            while (diff > 180) diff -= 360;
            while (diff < -180) diff += 360;
            currentAngle += diff * 0.35; // snappier turning response
            cursor.classList.add('chomping');
        } else {
            cursor.classList.remove('chomping');
        }

        // Flip Y scale when moving left so eye isn't upside down
        let scaleY = 1;
        if (Math.abs(currentAngle) > 90 && Math.abs(currentAngle) < 270) {
            scaleY = -1;
        }

        cursor.style.transform = `translate3d(${posX}px, ${posY}px, 0) translate3d(-50%, -50%, 0) rotate(${currentAngle}deg) scale(1, ${scaleY})`;

        // Update Ghost Trails with lagging positions
        ghosts.forEach(g => {
            const hIdx = Math.min(history.length - 1, g.delay);
            const pos = history[hIdx] || { x: posX, y: posY, dx: 0, dy: 0 };
            
            // snappier tracking to avoid perceived trailing latency
            g.x += (pos.x - g.x) * 0.42;
            g.y += (pos.y - g.y) * 0.42;

            // Orient pupils based on trailing direction
            const pEls = g.el.querySelectorAll('.ghost-pupil');
            const trailDx = pos.dx || 0;
            const trailDy = pos.dy || 0;
            const trailDist = Math.sqrt(trailDx * trailDx + trailDy * trailDy);

            pEls.forEach(pupil => {
                if (trailDist > 0.5) {
                    const px = (trailDx / trailDist) * 0.8;
                    const py = (trailDy / trailDist) * 0.8;
                    pupil.style.transform = `translate(${px}px, ${py}px)`;
                } else {
                    pupil.style.transform = 'translate(0, 0)';
                }
            });

            g.el.style.transform = `translate3d(${g.x}px, ${g.y}px, 0) translate3d(-50%, -50%, 0)`;
        });

        requestAnimationFrame(updateCursor);
    }
    requestAnimationFrame(updateCursor);

    // 6. Hover triggers for rich interactive feedback
    const setupInteractables = () => {
        const items = document.querySelectorAll(
            'a, button, input, textarea, select, [role="button"], .card, .link, .project-card, .submit-btn, .experience-box, .skill-chip'
        );
        items.forEach(item => {
            if (item.dataset.pacmanHover === 'true') return;
            item.dataset.pacmanHover = 'true';

            item.addEventListener('mouseenter', () => {
                cursor.style.width = '42px';
                cursor.style.height = '42px';
                cursor.style.background = '#FFD700'; // brighter gold
                // Ghost scatter slightly when hovering interactive buttons
                ghosts.forEach((g, idx) => {
                    g.delay = (idx + 1) * 7;
                });
            });
            item.addEventListener('mouseleave', () => {
                cursor.style.width = '32px';
                cursor.style.height = '32px';
                cursor.style.background = '#FFFF00';
                ghosts.forEach((g, idx) => {
                    g.delay = (idx + 1) * 4;
                });
            });
        });
    };

    setupInteractables();

    // Dynamically observe DOM changes to attach hovers to dynamic content
    const observer = new MutationObserver(() => {
        setupInteractables();
    });
    observer.observe(document.body, { childList: true, subtree: true });
})();
