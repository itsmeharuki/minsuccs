(() => {
    const drawer = document.querySelector("[data-workspace-drawer]");
    const trigger = document.querySelector("[data-workspace-menu]");
    if (drawer && trigger && typeof drawer.showModal === "function") {
        const close = () => drawer.close();
        trigger.addEventListener("click", () => {
            drawer.showModal();
            trigger.setAttribute("aria-expanded", "true");
            document.documentElement.classList.add("workspace-nav-open");
            drawer.querySelector("[aria-current=page]")?.focus();
        });
        drawer
            .querySelector("[data-workspace-close]")
            ?.addEventListener("click", close);
        drawer.addEventListener("keydown", (event) => {
            if (event.key !== "Tab") return;
            const controls = [
                ...drawer.querySelectorAll("a[href], button:not([disabled])"),
            ];
            const first = controls[0];
            const last = controls[controls.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last?.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first?.focus();
            }
        });
        let outside = false;
        drawer.addEventListener("pointerdown", (event) => {
            outside = event.target === drawer;
        });
        drawer.addEventListener("click", (event) => {
            if (outside && event.target === drawer) close();
            if (event.target.closest("a[href]")) close();
        });
        drawer.addEventListener("close", () => {
            trigger.setAttribute("aria-expanded", "false");
            document.documentElement.classList.remove("workspace-nav-open");
            trigger.focus({ preventScroll: true });
        });
        const desktop = matchMedia("(min-width:1024px)");
        desktop.addEventListener("change", () => {
            if (desktop.matches && drawer.open) close();
        });
        window.addEventListener("pageshow", () => {
            if (drawer.open) close();
        });
    }
})();
