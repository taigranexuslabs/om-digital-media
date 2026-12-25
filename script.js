const heroNav = document.querySelector(".oh-menu");
const stickyHeader = document.querySelector(".oh-header");
stickyHeader.append(document.querySelector(".oh-logo"), document.querySelector(".oh-app"));
        const heroNavLinks = [...heroNav.querySelectorAll("a[href^='#']")];
        const setActiveHeroNavLink = (activeLink = null) => {
            heroNavLinks.forEach((link) => {
                const isActive = activeLink ? link === activeLink : link.hash === location.hash;
                link.classList.toggle("on", isActive);
                if (isActive) {
                    link.setAttribute("aria-current", "location");
                } else {
                    link.removeAttribute("aria-current");
                }
            });
        };

        heroNavLinks.forEach((link) => {
            link.addEventListener("click", () => {
                setActiveHeroNavLink(link);
            });
        });
        window.addEventListener("hashchange", () => setActiveHeroNavLink());
        setActiveHeroNavLink();

        const hero = document.querySelector(".orbit-hero");
        const scaleHero = () => hero.style.setProperty("--oh-s", String(hero.getBoundingClientRect().width / 1440));
        scaleHero();
        new ResizeObserver(scaleHero).observe(hero);

        const spin = document.querySelector(".orbit-spin");
        const cards = [...document.querySelectorAll(".orbit-card")];
        let frame;
        const updateBackCards = () => {
            const matrix = new DOMMatrixReadOnly(getComputedStyle(spin).transform);
            const spinAngle = Math.atan2(-matrix.m13, matrix.m11) * 180 / Math.PI;
            cards.forEach((card) => {
                const cardAngle = parseFloat(card.style.getPropertyValue("--angle")) || 0;
                const behind = Math.cos((cardAngle + spinAngle) * Math.PI / 180) < 0;
                card.classList.toggle("is-behind", behind);
                card.style.zIndex = behind ? "6" : "7";
            });
            frame = requestAnimationFrame(updateBackCards);
        };
        updateBackCards();
        window.addEventListener("pagehide", () => cancelAnimationFrame(frame), { once: true });

        const creationRail = document.querySelector(".creation-rail");
        if (creationRail) {
            const creationTrack = creationRail.querySelector(".creation-track");
            const overlay = document.querySelector("#creation-overlay");
            const overlayMedia = document.querySelector("#creation-overlay-media");
            const overlayTitle = document.querySelector("#creation-overlay-title");
            const overlayDescription = document.querySelector("#creation-overlay-description");
            const overlayCount = document.querySelector("#creation-overlay-count");
            const overlayPrev = document.querySelector("#creation-overlay-prev");
            const overlayNext = document.querySelector("#creation-overlay-next");
            const slicesPerTile = 16;
            const creationTiles = [];
            const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
            let creationOffset = 0;
            let creationFrame;
            let previousTime = performance.now();
            let creationItems = [];
            let activeCreation = 0;
            let creationPaused = false;
            let previousFocus = null;

            const closeOverlay = () => {
                overlay.classList.remove("is-open");
                overlay.setAttribute("aria-hidden", "true");
                creationPaused = false;
                overlayMedia.querySelectorAll("video").forEach((video) => video.pause());
                window.setTimeout(() => {
                    overlay.hidden = true;
                    previousFocus?.focus();
                }, 250);
            };

            const showCreation = (index) => {
                activeCreation = (index + creationItems.length) % creationItems.length;
                const item = creationItems[activeCreation];
                overlayMedia.replaceChildren();

                if (item.type === "video") {
                    const video = document.createElement("video");
                    video.src = item.src;
                    video.poster = item.poster || "";
                    video.autoplay = true;
                    video.controls = true;
                    video.muted = true;
                    video.loop = true;
                    video.playsInline = true;
                    video.setAttribute("aria-label", item.alt || item.title);
                    overlayMedia.append(video);
                } else {
                    const image = document.createElement("img");
                    image.src = item.src;
                    image.alt = item.alt || item.title;
                    overlayMedia.append(image);
                }

                overlayTitle.textContent = item.title;
                overlayDescription.textContent = item.description;
                overlayCount.textContent = `${activeCreation + 1} / ${creationItems.length}`;
            };

            const openOverlay = (index) => {
                previousFocus = document.activeElement;
                creationPaused = true;
                showCreation(index);
                overlay.hidden = false;
                overlay.setAttribute("aria-hidden", "false");
                requestAnimationFrame(() => overlay.classList.add("is-open"));
                overlay.querySelector(".creation-overlay-close").focus();
            };

            overlay.querySelectorAll("[data-overlay-close]").forEach((button) =>
                button.addEventListener("click", closeOverlay));
            overlayPrev.addEventListener("click", () => showCreation(activeCreation - 1));
            overlayNext.addEventListener("click", () => showCreation(activeCreation + 1));
            document.addEventListener("keydown", (event) => {
                if (overlay.hidden) return;
                if (event.key === "Escape") closeOverlay();
                if (event.key === "ArrowLeft") showCreation(activeCreation - 1);
                if (event.key === "ArrowRight") showCreation(activeCreation + 1);
            });

            const buildTiles = () => {
                const tileCount = Math.max(8, creationItems.length * 4);
                creationTrack.replaceChildren();
                creationTiles.length = 0;

                for (let tileIndex = 0; tileIndex < tileCount; tileIndex++) {
                    const itemIndex = tileIndex % creationItems.length;
                    const item = creationItems[itemIndex];
                    const tile = document.createElement("button");
                    tile.type = "button";
                    tile.className = "creation-tile";
                    tile.setAttribute("aria-label", `View ${item.title}`);
                    tile.dataset.creationIndex = String(itemIndex);

                    if (item.type === "video") {
                        const video = document.createElement("video");
                        video.className = "creation-video";
                        video.src = item.src;
                        video.poster = item.poster || "";
                        video.autoplay = true;
                        video.muted = true;
                        video.loop = true;
                        video.playsInline = true;
                        tile.append(video);
                    } else {
                        for (let sliceIndex = 0; sliceIndex < slicesPerTile; sliceIndex++) {
                            const slice = document.createElement("span");
                            slice.className = "creation-slice";
                            slice.style.backgroundImage = `url('${item.src}')`;
                            slice.style.backgroundPosition =
                                `${sliceIndex / (slicesPerTile - 1) * 100}% 50%`;
                            tile.append(slice);
                        }
                    }

                    tile.addEventListener("click", () => openOverlay(itemIndex));
                    creationTrack.append(tile);
                    creationTiles.push(tile);
                }
            };

            const animateCreations = (time) => {
                const railWidth = creationRail.clientWidth;
                const tileHeight = creationTiles[0].offsetHeight;
                const camera = 1.6;
                const bend = 80 * Math.PI / 180;
                const radius = railWidth *
                    (camera - 1 + Math.cos(bend)) / (2 * camera * Math.sin(bend));
                const unit = tileHeight / radius * 180 / Math.PI;
                const pitch = 1.78 * unit;
                const limit = 80 + 1.78 * unit / 2;
                const loopWidth = creationTiles.length * pitch;
                const delta = Math.min((time - previousTime) / 1000, .05);
                previousTime = time;
                creationTrack.style.perspective = `${radius * camera}px`;

                if (!reduceMotion.matches && !creationPaused) {
                    creationOffset = (creationOffset + delta * 12) % loopWidth;
                }

                creationTiles.forEach((tile, index) => {
                    let angle = ((index * pitch - creationOffset + loopWidth / 2) % loopWidth + loopWidth)
                        % loopWidth - loopWidth / 2;
                    const visible = Math.abs(angle) <= limit;
                    tile.style.visibility = visible ? "visible" : "hidden";
                    tile.style.transform =
                        `translate(-50%, -50%) translateZ(${radius}px) rotateY(${angle}deg) translateZ(-${radius}px)`;
                    tile.style.opacity = String(Math.max(0, 1 - Math.abs(angle) / limit));

                    [...tile.children].forEach((slice, sliceIndex) => {
                        const sliceAngle =
                            (1.7777778 / 2 - (sliceIndex + .5) * (1.7777778 / slicesPerTile)) * unit;
                        slice.style.transform =
                            `translateZ(${radius}px) rotateY(${sliceAngle}deg) translateZ(-${radius}px)`;
                    });
                });

                creationFrame = requestAnimationFrame(animateCreations);
            };

            fetch("creations.json")
                .then((response) => {
                    if (!response.ok) throw new Error(`Could not load creations.json (${response.status})`);
                    return response.json();
                })
                .then((items) => {
                    if (!Array.isArray(items) || items.length === 0) {
                        throw new Error("creations.json must contain a non-empty array");
                    }
                    creationItems = items;
                    buildTiles();
                    creationFrame = requestAnimationFrame(animateCreations);
                })
                .catch((error) => {
                    console.error(error);
                    creationRail.setAttribute("aria-label", "Creations could not be loaded");
                });
            window.addEventListener("pagehide", () => cancelAnimationFrame(creationFrame), { once: true });
        }

        const footerWordmark = document.querySelector(".footer-wordmark");
        const footerWordmarkMeasure = document.querySelector(".footer-wordmark-measure");
        const fitFooterWordmark = () => {
            const naturalWidth = footerWordmarkMeasure.getBoundingClientRect().width;
            if (naturalWidth > 0) {
                footerWordmark.style.setProperty("--footer-wordmark-size",
                    `${footerWordmark.clientWidth / naturalWidth * 100}px`);
            }
        };
        fitFooterWordmark();
        new ResizeObserver(fitFooterWordmark).observe(footerWordmark);
        document.fonts.ready.then(fitFooterWordmark);

        const footerClock = document.querySelector(".footer-clock b");
        const updateFooterClock = () => {
            footerClock.textContent = new Intl.DateTimeFormat("en-GB", {
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "Asia/Kathmandu"
            }).format(new Date());
        };
        updateFooterClock();
        window.setInterval(updateFooterClock, 15_000);

        document.querySelector(".back-to-top").addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        });

        const whatsappForm = document.querySelector("#whatsapp-form");
        whatsappForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const data = new FormData(whatsappForm);
            const message = [
                "Hello Om Digital Media!",
                "",
                `Name: ${data.get("name")}`,
                `Phone: ${data.get("phone")}`,
                `Service: ${data.get("service")}`,
                `Project details: ${data.get("message")}`
            ].join("\n");
            window.open(`https://wa.me/9779802328761?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
        });

        const teamBadges = [...document.querySelectorAll(".lanyard-badge")];
        const teamCaption = document.querySelector(".team-lanyard-caption");
        const setTeamCaption = (badge = null) => {
            const title = teamCaption.querySelector("p");
            const hint = teamCaption.querySelector("span");
            if (!badge) {
                title.textContent = "Click a badge to meet someone";
                hint.textContent = "Every role is part of the finished result.";
                return;
            }
            title.textContent = `${badge.dataset.name} — ${badge.dataset.role}`;
            hint.textContent = badge.classList.contains("is-flipped")
                ? badge.dataset.back
                : badge.dataset.front;
        };

        teamBadges.forEach((badge) => {
            badge.addEventListener("click", () => {
                const wasFlipped = badge.classList.contains("is-flipped");
                teamBadges.forEach((otherBadge) => {
                    if (otherBadge !== badge) {
                        otherBadge.classList.remove("is-flipped");
                        otherBadge.setAttribute("aria-pressed", "false");
                    }
                });
                badge.classList.toggle("is-flipped", !wasFlipped);
                badge.setAttribute("aria-pressed", String(!wasFlipped));
                setTeamCaption(badge);
            });
        });

        document.addEventListener("keydown", (event) => {
            if (event.key !== "Escape") return;
            teamBadges.forEach((badge) => {
                badge.classList.remove("is-flipped");
                badge.setAttribute("aria-pressed", "false");
            });
            setTeamCaption();
        });