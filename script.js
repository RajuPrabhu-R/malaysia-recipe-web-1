gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;

// 1. Lenis Smooth Scroll + Progress Bar + Navbar State
const lenis = new Lenis({
    duration: 1.3,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1.1,
    touchMultiplier: 1.5
});

const scrollProgressBar = document.getElementById("scrollProgressBar");
const navbar = document.querySelector(".navbar");

lenis.on("scroll", (e) => {
    ScrollTrigger.update();
    if (scrollProgressBar && typeof e.progress === "number") {
        scrollProgressBar.style.width = `${(e.progress * 100).toFixed(2)}%`;
    }
    if (navbar) {
        navbar.classList.toggle("is-scrolled", e.scroll > 40);
    }
});

gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
        const targetId = anchor.getAttribute("href");
        if (targetId && targetId.length > 1) {
            e.preventDefault();
            lenis.scrollTo(targetId);
        }
    });
});

document.getElementById("discoverBtn").addEventListener("click", () => lenis.scrollTo("#menu"));
document.getElementById("backToTop").addEventListener("click", () => lenis.scrollTo(0));

// Tilted Sticky-Note Menu Toggle
const menuToggleBtn = document.getElementById("menuToggleBtn");
const stickyNavCard = document.getElementById("stickyNavCard");
let isStickyOpen = false;

function toggleStickyMenu() {
    isStickyOpen = !isStickyOpen;
    menuToggleBtn.textContent = isStickyOpen ? "Close" : "Menu";
    gsap.to(stickyNavCard, {
        y: isStickyOpen ? "0%" : "-130%",
        rotation: isStickyOpen ? -6 : -12,
        duration: 0.55,
        ease: isStickyOpen ? "back.out(1.4)" : "power3.in"
    });
}

menuToggleBtn.addEventListener("click", toggleStickyMenu);
document.querySelectorAll(".sticky-link").forEach((link) => {
    link.addEventListener("click", () => {
        if (isStickyOpen) toggleStickyMenu();
    });
});

// Live Kuala Lumpur Time
function updateKLTime() {
    const now = new Date();
    const options = { timeZone: "Asia/Kuala_Lumpur", hour: "2-digit", minute: "2-digit", hour12: true };
    document.getElementById("klTime").textContent = now.toLocaleTimeString("en-MY", options);
}
updateKLTime();
setInterval(updateKLTime, 15000);

// 2. Dual-Layer Magnetic Cursor + Tapered Comet Tail + Magnetic Buttons
const dot = document.getElementById("cursorDot");
const ring = document.getElementById("cursorRing");
const tailCanvas = document.getElementById("cursorTailCanvas");

if (!isTouchDevice && dot && ring) {
    const dotX = gsap.quickTo(dot, "left", { duration: 0.08, ease: "power3" });
    const dotY = gsap.quickTo(dot, "top", { duration: 0.08, ease: "power3" });
    const ringX = gsap.quickTo(ring, "left", { duration: 0.35, ease: "power3" });
    const ringY = gsap.quickTo(ring, "top", { duration: 0.35, ease: "power3" });

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let hasMoved = false;
    let isTailPaused = false;

    window.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        hasMoved = true;
        dotX(mouseX);
        dotY(mouseY);
        ringX(mouseX);
        ringY(mouseY);
    });

    document.addEventListener("mouseleave", () => {
        hasMoved = false;
    });

    // Smooth Tapered Canvas Tail + Fast-Sweep Ember Sparks
    if (tailCanvas && !prefersReducedMotion) {
        const tCtx = tailCanvas.getContext("2d");
        let tWidth = 0;
        let tHeight = 0;

        function resizeTailCanvas() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            tWidth = window.innerWidth;
            tHeight = window.innerHeight;
            tailCanvas.width = tWidth * dpr;
            tailCanvas.height = tHeight * dpr;
            if (tCtx) tCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        resizeTailCanvas();
        window.addEventListener("resize", resizeTailCanvas);

        const trailCount = 18;
        const trail = Array.from({ length: trailCount }, () => ({ x: mouseX, y: mouseY }));
        const sparks = [];
        let lastSparkX = mouseX;
        let lastSparkY = mouseY;

        gsap.ticker.add(() => {
            if (!tCtx) return;
            tCtx.clearRect(0, 0, tWidth, tHeight);

            if (!hasMoved || isTailPaused) {
                for (let i = 0; i < trailCount; i++) {
                    trail[i].x += (mouseX - trail[i].x) * 0.35;
                    trail[i].y += (mouseY - trail[i].y) * 0.35;
                }
                return;
            }

            // Head follows cursor, each segment follows the previous one
            trail[0].x += (mouseX - trail[0].x) * 0.52;
            trail[0].y += (mouseY - trail[0].y) * 0.52;

            for (let i = 1; i < trailCount; i++) {
                trail[i].x += (trail[i - 1].x - trail[i].x) * 0.38;
                trail[i].y += (trail[i - 1].y - trail[i].y) * 0.38;
            }

            // Spawn subtle spice sparks on fast cursor movement
            const speed = Math.hypot(mouseX - lastSparkX, mouseY - lastSparkY);
            if (speed > 18 && sparks.length < 28) {
                sparks.push({
                    x: mouseX + (Math.random() - 0.5) * 8,
                    y: mouseY + (Math.random() - 0.5) * 8,
                    vx: (Math.random() - 0.5) * 1.4,
                    vy: (Math.random() - 0.5) * 1.4 - 0.4,
                    r: 1.8 + Math.random() * 2.4,
                    life: 1
                });
            }
            lastSparkX = mouseX;
            lastSparkY = mouseY;

            // Draw smooth tapered ribbon from tip to head
            for (let i = trailCount - 1; i > 0; i--) {
                const p1 = trail[i];
                const p2 = trail[i - 1];
                const progress = 1 - i / trailCount; // 0 at tip, ~1 at head
                const lineWidth = Math.max(0.8, progress * 15);

                tCtx.beginPath();
                tCtx.moveTo(p1.x, p1.y);
                tCtx.lineTo(p2.x, p2.y);
                tCtx.lineCap = "round";
                tCtx.lineJoin = "round";
                tCtx.lineWidth = lineWidth;
                tCtx.strokeStyle =
                    progress > 0.65
                        ? `rgba(255, 210, 63, ${progress * 0.72})`
                        : `rgba(217, 82, 50, ${progress * 0.65})`;
                tCtx.stroke();

                // Crisp warm cream inner core near head
                if (progress > 0.45) {
                    tCtx.beginPath();
                    tCtx.moveTo(p1.x, p1.y);
                    tCtx.lineTo(p2.x, p2.y);
                    tCtx.lineCap = "round";
                    tCtx.lineWidth = lineWidth * 0.36;
                    tCtx.strokeStyle = `rgba(246, 241, 227, ${progress * 0.55})`;
                    tCtx.stroke();
                }
            }

            // Update and render fast-sweep sparks
            for (let i = sparks.length - 1; i >= 0; i--) {
                const s = sparks[i];
                s.x += s.vx;
                s.y += s.vy;
                s.life -= 0.045;
                if (s.life <= 0) {
                    sparks.splice(i, 1);
                    continue;
                }
                tCtx.beginPath();
                tCtx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2);
                tCtx.fillStyle = `rgba(255, 210, 63, ${s.life * 0.85})`;
                tCtx.fill();
            }
        });
    }

    document.querySelectorAll(".topas-card").forEach((card) => {
        card.addEventListener("mouseenter", () => {
            isTailPaused = true;
            ring.classList.add("is-expanded");
            ring.textContent = card.dataset.cursor || "DETAILS";
            gsap.to(dot, { scale: 0, duration: 0.2 });
        });
        card.addEventListener("mouseleave", () => {
            isTailPaused = false;
            ring.classList.remove("is-expanded");
            ring.textContent = "";
            gsap.to(dot, { scale: 1, duration: 0.2 });
        });
    });

    document.querySelectorAll("a, button").forEach((el) => {
        el.addEventListener("mouseenter", () => ring.classList.add("is-link"));
        el.addEventListener("mouseleave", () => ring.classList.remove("is-link"));
    });

    // Magnetic Pull on Key Interactive Buttons
    document.querySelectorAll(".magnetic").forEach((btn) => {
        btn.addEventListener("mousemove", (e) => {
            const rect = btn.getBoundingClientRect();
            const relX = e.clientX - rect.left - rect.width / 2;
            const relY = e.clientY - rect.top - rect.height / 2;
            gsap.to(btn, {
                x: relX * 0.28,
                y: relY * 0.28,
                duration: 0.35,
                ease: "power3.out"
            });
        });
        btn.addEventListener("mouseleave", () => {
            gsap.to(btn, {
                x: 0,
                y: 0,
                duration: 0.65,
                ease: "elastic.out(1, 0.4)"
            });
        });
    });
} else {
    if (dot) dot.style.display = "none";
    if (ring) ring.style.display = "none";
}

// 3. Editorial Curtain Preloader + Hero Split Entrance
const counterEl = document.getElementById("counter");
const preloaderLine = document.getElementById("preloaderLine");
const preloaderEl = document.querySelector(".preloader");
const countObj = { val: 0 };

const introTl = gsap.timeline();
introTl
    .to(countObj, {
        val: 100,
        duration: prefersReducedMotion ? 0.2 : 1.25,
        ease: "power2.inOut",
        onUpdate: () => {
            const pct = Math.floor(countObj.val);
            counterEl.textContent = `${pct}%`;
            if (preloaderLine) preloaderLine.style.width = `${pct}%`;
        }
    })
    .to(".preloader-center, .preloader-top, .preloader-count", {
        y: -24,
        opacity: 0,
        duration: 0.35,
        stagger: 0.05,
        ease: "power2.in"
    })
    .to(preloaderEl, {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: prefersReducedMotion ? 0.2 : 0.9,
        ease: "expo.inOut",
        onComplete: () => {
            preloaderEl.style.display = "none";
        }
    })
    .from(".hero-script-watermark", {
        scale: 1.12,
        opacity: 0,
        duration: 1.1,
        ease: "power3.out"
    }, "-=0.7")
    .from(".hero-letter", {
        y: 95,
        opacity: 0,
        scale: 0.85,
        rotation: (idx, el) => Number(el.dataset.rot || 0) * 3,
        duration: 0.9,
        stagger: 0.06,
        ease: "back.out(1.4)"
    }, "-=0.85")
    .from(".hero-seal-stamp", {
        scale: 0,
        rotation: -120,
        opacity: 0,
        duration: 0.9,
        ease: "back.out(1.5)"
    }, "-=0.65")
    .from("#heroBadge", {
        scale: 0.4,
        y: -70,
        rotation: -14,
        opacity: 0,
        duration: 1.0,
        ease: "back.out(1.6)"
    }, "-=0.65")
    .from(".hero-dish-shadow", {
        scaleX: 0.3,
        opacity: 0,
        duration: 0.7,
        ease: "power2.out"
    }, "-=0.65")
    .from(".hero-dish-flag", {
        scaleY: 0,
        opacity: 0,
        duration: 0.55,
        ease: "back.out(1.8)"
    }, "-=0.45")
    .from(".hero-plate-badge", {
        y: 14,
        opacity: 0,
        duration: 0.5,
        ease: "power3.out"
    }, "-=0.4")
    .from(".reveal-up", {
        y: 22,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out"
    }, "-=0.55")
    .from(".hero-oval-logo, .hero-book-pill", {
        y: -18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: "power3.out"
    }, "-=0.6")
    .from(".poster-bl-copy, .hero-center-caption, .hero-poster-br > *, .hero-dish-pill", {
        y: 18,
        opacity: 0,
        duration: 0.6,
        stagger: 0.05,
        ease: "power3.out"
    }, "-=0.5")
    .from(".food-drop, .food-cutout", {
        y: "-115vh",
        opacity: 0,
        scale: 0.55,
        rotation: (idx, el) => Number(el.dataset.dropRot || 15) * -2,
        duration: prefersReducedMotion ? 0.2 : 1.25,
        stagger: { each: 0.07, from: "random" },
        ease: "bounce.out",
        onComplete: () => {
            if (!prefersReducedMotion) {
                gsap.utils.toArray(".food-drop, .food-cutout").forEach((el, i) => {
                    gsap.to(el, {
                        y: (i % 2 === 0 ? -12 : 12),
                        rotation: Number(el.dataset.dropRot || 10) * 0.45,
                        duration: 2.2 + (i % 3) * 0.6,
                        repeat: -1,
                        yoyo: true,
                        ease: "sine.inOut"
                    });
                });
            }
        }
    }, "-=0.95");

// Hero 3D Badge Tilt + Multi-Depth Food Parallax + Scroll Parallax
const heroSection = document.querySelector(".hero-main");
const heroBadge = document.getElementById("heroBadge");
const heroWatermark = document.querySelector(".hero-script-watermark");
const heroDropItems = gsap.utils.toArray(".food-drop, .food-cutout");

if (!prefersReducedMotion && !isTouchDevice && heroSection && heroBadge) {
    heroSection.addEventListener("mousemove", (e) => {
        const rect = heroSection.getBoundingClientRect();
        const normX = (e.clientX - rect.left) / rect.width - 0.5;
        const normY = (e.clientY - rect.top) / rect.height - 0.5;

        gsap.to(heroBadge, {
            rotateY: normX * 16,
            rotateX: -normY * 16,
            x: normX * 22,
            y: normY * 16,
            duration: 0.6,
            ease: "power2.out"
        });

        if (heroWatermark) {
            gsap.to(heroWatermark, {
                x: -normX * 38,
                y: -normY * 22,
                duration: 0.8,
                ease: "power2.out"
            });
        }

        heroDropItems.forEach((item) => {
            const depth = Number(item.dataset.depth || 0.5);
            gsap.to(item, {
                x: normX * 58 * depth,
                duration: 0.75,
                ease: "power2.out",
                overwrite: "auto"
            });
        });
    });

    heroSection.addEventListener("mouseleave", () => {
        gsap.to(heroBadge, {
            rotateY: 0,
            rotateX: 0,
            x: 0,
            y: 0,
            duration: 0.8,
            ease: "elastic.out(1, 0.5)"
        });
        if (heroWatermark) {
            gsap.to(heroWatermark, { x: 0, y: 0, duration: 0.8, ease: "power2.out" });
        }
        heroDropItems.forEach((item) => {
            gsap.to(item, { x: 0, duration: 0.8, ease: "power2.out" });
        });
    });
}

if (!prefersReducedMotion) {
    gsap.to(".hero-giant-word", {
        yPercent: 18,
        scale: 0.94,
        opacity: 0.5,
        ease: "none",
        scrollTrigger: {
            trigger: ".hero-main",
            start: "top top",
            end: "bottom top",
            scrub: true
        }
    });

    gsap.utils.toArray(".hero-letter").forEach((letter, idx) => {
        const spread = (idx - 2.5) * 10;
        gsap.to(letter, {
            xPercent: spread,
            ease: "none",
            scrollTrigger: {
                trigger: ".hero-main",
                start: "top top",
                end: "bottom top",
                scrub: true
            }
        });
    });

    gsap.to("#heroBadge", {
        scale: 0.84,
        yPercent: -10,
        ease: "none",
        scrollTrigger: {
            trigger: ".hero-main",
            start: "top top",
            end: "bottom top",
            scrub: true
        }
    });

    gsap.to(".hero-food-drops", {
        yPercent: 26,
        opacity: 0.15,
        ease: "none",
        scrollTrigger: {
            trigger: ".hero-main",
            start: "top top",
            end: "bottom top",
            scrub: true
        }
    });
}

// Dynamic Gravity Food & Spice Drop Burst
const spiceSymbols = ["🌶️", "🍋", "🌿", "🧄", "✨", "🔥", "🥜"];
const dropSpiceBtn = document.getElementById("dropSpiceBtn");

function triggerFoodDropBurst(count = 14) {
    if (!heroSection || prefersReducedMotion) return;

    const heroHeight = heroSection.offsetHeight || window.innerHeight;
    for (let i = 0; i < count; i++) {
        const piece = document.createElement("span");
        piece.textContent = spiceSymbols[i % spiceSymbols.length];
        piece.style.position = "absolute";
        piece.style.left = `${8 + Math.random() * 84}%`;
        piece.style.top = "-60px";
        piece.style.fontSize = `${1.25 + Math.random() * 1.4}rem`;
        piece.style.pointerEvents = "none";
        piece.style.zIndex = "8";
        piece.style.filter = "drop-shadow(0 8px 14px rgba(0,0,0,0.4))";
        heroSection.appendChild(piece);

        const targetY = heroHeight * (0.62 + Math.random() * 0.34);
        const driftX = (Math.random() - 0.5) * 140;
        const spin = (Math.random() - 0.5) * 540;

        gsap.timeline({
            onComplete: () => piece.remove()
        })
            .to(piece, {
                y: targetY,
                x: driftX,
                rotation: spin,
                duration: 1.05 + Math.random() * 0.55,
                delay: Math.random() * 0.28,
                ease: "bounce.out"
            })
            .to(piece, {
                opacity: 0,
                scale: 0.6,
                duration: 0.4,
                ease: "power2.in"
            }, "+=0.25");
    }
}

if (dropSpiceBtn) {
    dropSpiceBtn.addEventListener("click", () => triggerFoodDropBurst(16));
}

if (heroBadge) {
    heroBadge.addEventListener("click", () => triggerFoodDropBurst(10));
}

// Interactive Hero Dish Switcher
const heroRecipeImg = document.getElementById("heroRecipeImg");
const heroPlateName = document.getElementById("heroPlateName");
const heroCaption = document.getElementById("heroCaption");
const dishPills = document.querySelectorAll(".hero-dish-pill");

dishPills.forEach((pill) => {
    pill.addEventListener("click", () => {
        if (pill.classList.contains("active")) return;
        dishPills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");

        const nextImg = pill.dataset.dishImg;
        const nextName = pill.dataset.dishName;
        const nextCaption = pill.dataset.dishCaption;

        if (heroRecipeImg && nextImg) {
            gsap.timeline()
                .to(heroRecipeImg, { scale: 0.78, rotation: -18, opacity: 0.2, duration: 0.22, ease: "power2.in" })
                .add(() => {
                    heroRecipeImg.src = nextImg;
                    if (heroPlateName && nextName) heroPlateName.textContent = nextName;
                })
                .to(heroRecipeImg, { scale: 1, rotation: 0, opacity: 1, duration: 0.55, ease: "back.out(1.6)" });
        }

        if (heroCaption && nextCaption) {
            gsap.fromTo(heroCaption, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "power2.out" });
            heroCaption.textContent = nextCaption;
        }

        triggerFoodDropBurst(8);
    });
});

// Hero Rising Charcoal Embers + Falling Spice Canvas
const emberCanvas = document.getElementById("heroEmberCanvas");
if (emberCanvas && !prefersReducedMotion) {
    const ctx = emberCanvas.getContext("2d");
    let width = 0;
    let height = 0;
    let heroVisible = true;

    function resizeCanvas() {
        width = emberCanvas.width = emberCanvas.offsetWidth;
        height = emberCanvas.height = emberCanvas.offsetHeight;
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const particles = Array.from({ length: 34 }, (_, idx) => {
        const isFallingSpice = idx % 3 === 0;
        return {
            x: Math.random() * (width || 1200),
            y: Math.random() * (height || 800),
            r: isFallingSpice ? 2 + Math.random() * 2.5 : 1.2 + Math.random() * 2.2,
            vy: isFallingSpice ? 0.5 + Math.random() * 0.9 : -(0.35 + Math.random() * 0.75),
            vx: (Math.random() - 0.5) * 0.45,
            alpha: 0.25 + Math.random() * 0.55,
            isFallingSpice
        };
    });

    if ("IntersectionObserver" in window && heroSection) {
        const observer = new IntersectionObserver(
            (entries) => {
                heroVisible = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.05 }
        );
        observer.observe(heroSection);
    }

    function animateEmbers() {
        if (heroVisible && ctx) {
            ctx.clearRect(0, 0, width, height);
            for (const p of particles) {
                p.x += p.vx;
                p.y += p.vy;

                if (!p.isFallingSpice && p.y < -10) {
                    p.y = height + 10;
                    p.x = Math.random() * width;
                } else if (p.isFallingSpice && p.y > height + 10) {
                    p.y = -10;
                    p.x = Math.random() * width;
                }

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = p.isFallingSpice
                    ? `rgba(217, 82, 50, ${p.alpha})`
                    : `rgba(230, 168, 58, ${p.alpha})`;
                ctx.fill();
            }
        }
        requestAnimationFrame(animateEmbers);
    }
    animateEmbers();
}

// Interactive Bounce on Individual Hero Letters
if (!prefersReducedMotion && !isTouchDevice) {
    document.querySelectorAll(".hero-letter").forEach((letter) => {
        const baseRot = Number(letter.dataset.rot || 0);
        letter.addEventListener("mouseenter", () => {
            gsap.timeline({ overwrite: "auto" })
                .to(letter, {
                    y: -18,
                    scale: 1.07,
                    rotation: baseRot + (baseRot >= 0 ? 5 : -5),
                    duration: 0.22,
                    ease: "power2.out"
                })
                .to(letter, {
                    y: 0,
                    scale: 1,
                    rotation: baseRot,
                    duration: 0.65,
                    ease: "elastic.out(1, 0.45)"
                });
        });
    });
}

// 4. Velocity-Reactive Kinetic Marquee Ribbon
const marqueeTrack = document.getElementById("marqueeTrack");
if (marqueeTrack && !prefersReducedMotion) {
    const marqueeTween = gsap.to(marqueeTrack, {
        xPercent: -50,
        duration: 20,
        ease: "none",
        repeat: -1
    });
    const marqueeSkew = gsap.quickTo(marqueeTrack, "skewX", { duration: 0.35, ease: "power2.out" });

    ScrollTrigger.create({
        trigger: "body",
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
            const rawVel = self.getVelocity();
            const vel = Math.min(Math.abs(rawVel) / 450, 3.5);
            const direction = self.direction === -1 ? -1 : 1;
            marqueeSkew(gsap.utils.clamp(-10, 10, rawVel / -260));
            gsap.to(marqueeTween, {
                timeScale: direction * (1 + vel),
                duration: 0.35,
                overwrite: true,
                onComplete: () => {
                    marqueeSkew(0);
                    gsap.to(marqueeTween, {
                        timeScale: direction,
                        duration: 0.8
                    });
                }
            });
        }
    });
}

// 5. Bar-Topas Pinned Horizontal Menu Scroll + Velocity Skew + 3D Card Tilt
const track = document.getElementById("horizontalTrack");
const topasCards = gsap.utils.toArray(".topas-card");
const courseCounter = document.getElementById("courseCounter");
const totalCourses = topasCards.length;

if (!prefersReducedMotion) {
    gsap.from(".topas-kicker, .topas-head-line, .topas-meta-right", {
        yPercent: 110,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: "power4.out",
        scrollTrigger: {
            trigger: ".topas-menu-section",
            start: "top 75%"
        }
    });

    gsap.from(".topas-card", {
        y: 55,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".topas-menu-section",
            start: "top 72%"
        }
    });
}

const skewSetters = topasCards.map((card) =>
    gsap.quickTo(card, "skewX", { duration: 0.35, ease: "power2.out" })
);
let lastCourseIdx = 1;

function getMenuScrollDistance() {
    if (!track) return 0;
    const extraPad = window.innerWidth < 640 ? 36 : 110;
    return Math.max(0, track.scrollWidth - window.innerWidth + extraPad);
}

const menuProgressBar = document.getElementById("menuProgressBar");

gsap.to(track, {
    x: () => -getMenuScrollDistance(),
    ease: "none",
    force3D: true,
    scrollTrigger: {
        trigger: ".topas-menu-section",
        start: "top top",
        end: () => `+=${Math.max(100, getMenuScrollDistance())}`,
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
            if (menuProgressBar) {
                menuProgressBar.style.width = `${Math.max(11, Math.round(self.progress * 100))}%`;
            }
            if (courseCounter && totalCourses > 0) {
                const idx = Math.min(totalCourses, Math.max(1, Math.round(self.progress * (totalCourses - 1)) + 1));
                if (idx !== lastCourseIdx) {
                    lastCourseIdx = idx;
                    courseCounter.textContent = `${String(idx).padStart(2, "0")} / ${String(totalCourses).padStart(2, "0")}`;
                    if (!prefersReducedMotion) {
                        gsap.fromTo(courseCounter, { scale: 1.15 }, { scale: 1, duration: 0.3, ease: "back.out(2)" });
                    }
                }
            }
            if (!prefersReducedMotion) {
                const skew = gsap.utils.clamp(-6, 6, self.getVelocity() / -320);
                skewSetters.forEach((setSkew) => setSkew(skew));
            }
        },
        onScrubComplete: () => {
            skewSetters.forEach((setSkew) => setSkew(0));
        }
    }
});

window.addEventListener("load", () => ScrollTrigger.refresh());
let resizeTimer;
window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => ScrollTrigger.refresh(), 200);
});

if (!prefersReducedMotion) {
    gsap.to(".topas-bg-block-1", {
        x: -140,
        rotation: 12,
        ease: "none",
        scrollTrigger: {
            trigger: ".topas-menu-section",
            start: "top bottom",
            end: "bottom top",
            scrub: true
        }
    });

    gsap.to(".topas-bg-block-2", {
        x: 120,
        y: -40,
        ease: "none",
        scrollTrigger: {
            trigger: ".topas-menu-section",
            start: "top bottom",
            end: "bottom top",
            scrub: true
        }
    });
}

// 3D Tilt on Each Menu Card Inner
if (!isTouchDevice && !prefersReducedMotion) {
    topasCards.forEach((card) => {
        const inner = card.querySelector(".topas-card-inner");
        if (!inner) return;

        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            const nx = (e.clientX - rect.left) / rect.width - 0.5;
            const ny = (e.clientY - rect.top) / rect.height - 0.5;

            gsap.to(inner, {
                rotateY: nx * 16,
                rotateX: -ny * 16,
                scale: 1.04,
                duration: 0.4,
                ease: "power2.out"
            });
        });

        card.addEventListener("mouseleave", () => {
            gsap.to(inner, {
                rotateY: 0,
                rotateX: 0,
                scale: 1,
                duration: 0.65,
                ease: "elastic.out(1, 0.5)"
            });
        });
    });
}

// 5B. The Spice Pantry Bento Reveal & Interactive Drink / Heat Controls
if (!prefersReducedMotion) {
    gsap.from(".pantry-header > *", {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".pantry-section",
            start: "top 78%"
        }
    });

    gsap.from(".pantry-card", {
        y: 44,
        scale: 0.95,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".pantry-bento-grid",
            start: "top 78%"
        }
    });

    gsap.from(".states-chips span", {
        scale: 0.75,
        opacity: 0,
        duration: 0.45,
        stagger: 0.06,
        ease: "back.out(1.6)",
        scrollTrigger: {
            trigger: ".pantry-card-states",
            start: "top 80%"
        }
    });

    gsap.fromTo(
        "#pantryHeatFill",
        { width: "0%" },
        {
            width: "70%",
            duration: 1.1,
            ease: "power3.out",
            scrollTrigger: {
                trigger: ".pantry-card-spice",
                start: "top 80%"
            }
        }
    );
}

// Interactive Drink Tabs inside Pantry Card 01
const pantryDrinkTitle = document.getElementById("pantryDrinkTitle");
const pantryDrinkDesc = document.getElementById("pantryDrinkDesc");

document.querySelectorAll(".drink-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
        document.querySelectorAll(".drink-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");

        if (pantryDrinkTitle) pantryDrinkTitle.textContent = tab.dataset.drinkTitle || "";
        if (pantryDrinkDesc) pantryDrinkDesc.textContent = tab.dataset.drinkDesc || "";

        if (!prefersReducedMotion && pantryDrinkTitle && pantryDrinkDesc) {
            gsap.fromTo(
                [pantryDrinkTitle, pantryDrinkDesc],
                { y: 8, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.35, stagger: 0.05, ease: "power2.out" }
            );
        }
    });
});

// Interactive Sambal Heat Dial inside Pantry Card 02
const pantryHeatFill = document.getElementById("pantryHeatFill");
const pantryHeatNote = document.getElementById("pantryHeatNote");

document.querySelectorAll(".heat-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".heat-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        const pct = btn.dataset.heatPct || "70%";
        if (pantryHeatFill) {
            gsap.to(pantryHeatFill, { width: pct, duration: 0.5, ease: "back.out(1.4)" });
        }
        if (pantryHeatNote) {
            pantryHeatNote.textContent = btn.dataset.heatNote || "";
            if (!prefersReducedMotion) {
                gsap.fromTo(pantryHeatNote, { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3 });
            }
        }
    });
});

if (!prefersReducedMotion) {
    gsap.from(".visit-header > div, .reserve-btn-dark", {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".visit-section",
            start: "top 78%"
        }
    });

    gsap.from(".visit-card", {
        y: 44,
        rotationX: 14,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".visit-grid",
            start: "top 80%"
        }
    });

    gsap.from(".visit-num", {
        scale: 0.4,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
        ease: "back.out(1.8)",
        scrollTrigger: {
            trigger: ".visit-grid",
            start: "top 78%"
        }
    });
}

// 3D Mouse Tilt on Visit Cards & Pantry Cards
if (!isTouchDevice && !prefersReducedMotion) {
    document.querySelectorAll(".visit-card, .pantry-card").forEach((card) => {
        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            const nx = (e.clientX - rect.left) / rect.width - 0.5;
            const ny = (e.clientY - rect.top) / rect.height - 0.5;
            gsap.to(card, {
                rotateY: nx * 9,
                rotateX: -ny * 9,
                duration: 0.35,
                ease: "power2.out"
            });
        });
        card.addEventListener("mouseleave", () => {
            gsap.to(card, {
                rotateY: 0,
                rotateX: 0,
                duration: 0.6,
                ease: "elastic.out(1, 0.5)"
            });
        });
    });
}

// 6. Stacked Fire-Timeline Cards Depth & Clip-Path Reveal
const historyCards = gsap.utils.toArray(".history-card");

if (!prefersReducedMotion) {
    historyCards.forEach((card, i) => {
        const img = card.querySelector("img");
        const storyEls = card.querySelectorAll(".card-story h3, .card-story p, .big-year");

        if (img) {
            gsap.fromTo(
                img,
                { clipPath: "inset(14% 0% 14% 0%)", scale: 1.12 },
                {
                    clipPath: "inset(0% 0% 0% 0%)",
                    scale: 1,
                    duration: 1.1,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: card,
                        start: "top 80%"
                    }
                }
            );
        }

        if (storyEls.length) {
            gsap.from(storyEls, {
                y: 30,
                opacity: 0,
                duration: 0.8,
                stagger: 0.1,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: card,
                    start: "top 75%"
                }
            });
        }

        const bigYear = card.querySelector(".big-year");
        if (bigYear) {
            gsap.fromTo(
                bigYear,
                { yPercent: -12 },
                {
                    yPercent: 10,
                    ease: "none",
                    scrollTrigger: {
                        trigger: card,
                        start: "top bottom",
                        end: "bottom top",
                        scrub: true
                    }
                }
            );
        }

        // Compress & dim underlying card as the next card stacks on top
        if (i < historyCards.length - 1) {
            gsap.to(card, {
                scale: 0.91,
                y: -20,
                filter: "brightness(0.76)",
                ease: "none",
                scrollTrigger: {
                    trigger: historyCards[i + 1],
                    start: "top 85%",
                    end: "top 18%",
                    scrub: true
                }
            });
        }
    });
}

// 7. Anatomy of Flavour: Watermarks, Staggered Lists, Corner Parallax & Starburst
if (!prefersReducedMotion) {
    gsap.utils.toArray(".watermark-bg span").forEach((line, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        gsap.fromTo(
            line,
            { xPercent: -10 * dir },
            {
                xPercent: 10 * dir,
                ease: "none",
                scrollTrigger: {
                    trigger: ".anatomy-section",
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true
                }
            }
        );
    });

    gsap.from(".anatomy-title", {
        y: 45,
        opacity: 0,
        duration: 0.9,
        stagger: 0.15,
        ease: "power4.out",
        scrollTrigger: {
            trigger: ".anatomy-section",
            start: "top 75%"
        }
    });

    gsap.from(".ing-list.left li", {
        x: -36,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".anatomy-center",
            start: "top 78%"
        }
    });

    gsap.from(".ing-list.right li", {
        x: 36,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".anatomy-center",
            start: "top 78%"
        }
    });

    gsap.from(".starburst-wrap", {
        scale: 0.7,
        rotation: -25,
        opacity: 0,
        duration: 1,
        ease: "back.out(1.4)",
        scrollTrigger: {
            trigger: ".anatomy-center",
            start: "top 80%"
        }
    });

    // Corner Ingredients Parallax + Subtle Breathing Scale
    gsap.to(".corner-ing", {
        yPercent: -28,
        rotation: 22,
        ease: "none",
        scrollTrigger: {
            trigger: ".anatomy-section",
            start: "top bottom",
            end: "bottom top",
            scrub: true
        }
    });

    gsap.to(".starburst-wrap", {
        rotation: 36,
        ease: "none",
        scrollTrigger: {
            trigger: ".anatomy-section",
            start: "top bottom",
            end: "bottom top",
            scrub: true
        }
    });
}

// Interactive Dish Pulse on Ingredient Hover
const anatomyDishImg = document.querySelector(".anatomy-dish-img");
if (anatomyDishImg && !prefersReducedMotion) {
    document.querySelectorAll(".ing-list li").forEach((item) => {
        item.addEventListener("mouseenter", () => {
            gsap.to(anatomyDishImg, { scale: 1.06, rotation: 4, duration: 0.4, ease: "power2.out" });
        });
        item.addEventListener("mouseleave", () => {
            gsap.to(anatomyDishImg, { scale: 1, rotation: 0, duration: 0.5, ease: "power2.out" });
        });
    });
}

// 7B. Teal Location & Illustrated Map Section Reveal
if (!prefersReducedMotion) {
    gsap.from(".teal-wave-top", {
        y: -28,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".teal-map-section",
            start: "top 82%"
        }
    });

    gsap.from(".map-info-col > *", {
        y: 32,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".teal-map-section",
            start: "top 75%"
        }
    });

    gsap.from("#illustratedMapCard", {
        scale: 0.92,
        opacity: 0,
        duration: 0.95,
        ease: "back.out(1.3)",
        scrollTrigger: {
            trigger: ".teal-map-section",
            start: "top 72%"
        }
    });

    gsap.from(".kl-map-svg g[font-family] rect, .kl-map-svg g[font-family] text", {
        scale: 0.7,
        opacity: 0,
        transformOrigin: "center center",
        duration: 0.55,
        stagger: 0.06,
        ease: "back.out(1.6)",
        scrollTrigger: {
            trigger: "#illustratedMapCard",
            start: "top 78%"
        }
    });

    gsap.from(".kl-map-svg g[transform]", {
        scale: 0.3,
        opacity: 0,
        transformOrigin: "center center",
        duration: 0.75,
        delay: 0.3,
        ease: "back.out(1.9)",
        scrollTrigger: {
            trigger: "#illustratedMapCard",
            start: "top 78%"
        }
    });

    gsap.to(".kl-map-svg ellipse", {
        scale: 1.15,
        opacity: 0.35,
        transformOrigin: "center center",
        duration: 1.3,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
    });

    gsap.fromTo(
        ".map-outline-watermark",
        { xPercent: -6 },
        {
            xPercent: 8,
            ease: "none",
            scrollTrigger: {
                trigger: ".teal-map-section",
                start: "top bottom",
                end: "bottom top",
                scrub: true
            }
        }
    );

    gsap.fromTo(
        ".map-card-wrap",
        { y: 20 },
        {
            y: -20,
            ease: "none",
            scrollTrigger: {
                trigger: ".teal-map-section",
                start: "top bottom",
                end: "bottom top",
                scrub: true
            }
        }
    );
}

// 8. Bar-Topas Crimson Footer Choreography + Touch-to-Bounce Dishes
if (!prefersReducedMotion) {
    gsap.from(".footer-promo-card", {
        y: 32,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".awwwards-footer",
            start: "top 78%"
        }
    });

    gsap.from(".footer-translation", {
        y: 16,
        opacity: 0,
        duration: 0.65,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".footer-poster-center",
            start: "top 82%"
        }
    });

    gsap.from(".pincho-dish", {
        y: -75,
        opacity: 0,
        scale: 0.7,
        rotation: (i) => (i % 2 === 0 ? -20 : 20),
        duration: 0.95,
        stagger: 0.055,
        ease: "bounce.out",
        scrollTrigger: {
            trigger: ".footer-pinchos-stage",
            start: "top 82%"
        },
        onComplete: () => {
            gsap.to(".pincho-dish", {
                y: -9,
                duration: 0.9,
                stagger: { each: 0.12, repeat: -1, yoyo: true },
                ease: "sine.inOut"
            });
        }
    });

    gsap.from("#footerWordmark", {
        yPercent: 45,
        letterSpacing: "0.06em",
        opacity: 0,
        scale: 0.92,
        duration: 1.05,
        ease: "power4.out",
        scrollTrigger: {
            trigger: ".footer-pinchos-stage",
            start: "top 78%"
        }
    });

    gsap.from(".footer-bottom > *", {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".footer-bottom",
            start: "top 92%"
        }
    });
}

// Interactive "PSST... TOUCH THE DISHES." Bounce Physics
document.querySelectorAll(".pincho-dish").forEach((dish, idx) => {
    const bounceDish = () => {
        if (prefersReducedMotion) return;
        const tilt = (idx % 2 === 0 ? 1 : -1) * (12 + Math.random() * 16);
        gsap.timeline({ overwrite: "auto" })
            .to(dish, {
                y: -46,
                scale: 1.18,
                rotation: tilt,
                duration: 0.24,
                ease: "power2.out"
            })
            .to(dish, {
                y: idx % 2 === 0 ? 0 : 8,
                scale: 1,
                rotation: 0,
                duration: 0.75,
                ease: "bounce.out"
            });
    };

    dish.addEventListener("mouseenter", bounceDish);
    dish.addEventListener("click", bounceDish);
});

const footerEl = document.querySelector(".awwwards-footer");
const footerGlow = document.getElementById("footerGlow");
if (footerEl && footerGlow && !isTouchDevice) {
    const glowX = gsap.quickTo(footerGlow, "left", { duration: 0.65, ease: "power3.out" });
    const glowY = gsap.quickTo(footerGlow, "top", { duration: 0.65, ease: "power3.out" });

    footerEl.addEventListener("mousemove", (e) => {
        const rect = footerEl.getBoundingClientRect();
        glowX(e.clientX - rect.left);
        glowY(e.clientY - rect.top);
    });
}

// 9. Dish Details Modal
const modalBackdrop = document.getElementById("dishModalBackdrop");
const dishModal = document.getElementById("dishModal");
let isModalOpen = false;

const modalTl = gsap.timeline({ paused: true });
modalTl
    .to(modalBackdrop, { opacity: 1, pointerEvents: "auto", duration: 0.3 })
    .to(dishModal, { y: 0, scale: 1, duration: 0.5, ease: "back.out(1.4)" }, "-=0.15")
    .from(".modal-body > div > *", {
        y: 14,
        opacity: 0,
        duration: 0.35,
        stagger: 0.04,
        ease: "power2.out"
    }, "-=0.3");

document.querySelectorAll(".topas-card").forEach((card) => {
    card.addEventListener("click", () => {
        document.getElementById("modalTitle").textContent = card.dataset.title;
        document.getElementById("modalOrigin").textContent = card.dataset.origin;
        document.getElementById("modalPrice").textContent = card.dataset.price;
        document.getElementById("modalImg").src = card.dataset.img;
        document.getElementById("modalDesc").textContent = card.dataset.desc;
        document.getElementById("modalSpice").textContent = card.dataset.spice || "Balanced Berempah";
        document.getElementById("modalDietary").textContent = card.dataset.dietary || "100% Pork-Free • Halal Sourced";
        document.getElementById("modalIngredients").textContent = card.dataset.ingredients;
        document.getElementById("modalPairing").textContent = card.dataset.pairing;

        isModalOpen = true;
        lenis.stop();
        modalTl.play(0);
    });
});

function closeDishModal() {
    if (!isModalOpen) return;
    isModalOpen = false;
    modalTl.reverse();
    lenis.start();
}

document.getElementById("closeDishModal").addEventListener("click", closeDishModal);
modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeDishModal();
});

document.getElementById("modalReserveBtn").addEventListener("click", () => {
    isModalOpen = false;
    modalTl.reverse();
    isDrawerOpen = true;
    drawerTl.play(0);
});

// 10. Reservation Drawer
const backdrop = document.getElementById("drawerBackdrop");
const panel = document.getElementById("drawerPanel");
let isDrawerOpen = false;

const drawerTl = gsap.timeline({ paused: true });
drawerTl
    .to(backdrop, { opacity: 1, pointerEvents: "auto", duration: 0.35 })
    .to(panel, { x: "0%", duration: 0.65, ease: "expo.out" }, "-=0.2")
    .from(".drawer-item", {
        x: 35,
        opacity: 0,
        duration: 0.45,
        stagger: 0.07,
        ease: "power3.out"
    }, "-=0.35");

document.querySelectorAll(".open-drawer").forEach((btn) => {
    btn.addEventListener("click", () => {
        isDrawerOpen = true;
        lenis.stop();
        drawerTl.play(0);
    });
});

function closeReservationDrawer() {
    if (!isDrawerOpen) return;
    isDrawerOpen = false;
    drawerTl.reverse();
    lenis.start();
}

document.getElementById("closeDrawer").addEventListener("click", closeReservationDrawer);
backdrop.addEventListener("click", closeReservationDrawer);

window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        if (isModalOpen) closeDishModal();
        if (isDrawerOpen) closeReservationDrawer();
    }
});

document.querySelectorAll(".guest-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
        document.querySelectorAll(".guest-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
    });
});

document.getElementById("bookingForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const toast = document.getElementById("bookingToast");
    toast.style.display = "block";
    gsap.fromTo(toast, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 });
});
