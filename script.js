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