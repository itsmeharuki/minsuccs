(() => {
    const form = document.querySelector("[data-fine-form]");
    if (form) {
        const student = form.elements.namedItem("student_number");
        const studentName = form.querySelector("[data-student-name]");
        const studentHelp = studentName.textContent;
        const options = Array.from(form.querySelectorAll("option[data-name]"));
        const status = form.elements.namedItem("status");
        const settlement = form.querySelector("[data-settlement]");
        const issued = form.elements.namedItem("issued_on");
        const settled = form.elements.namedItem("settled_on");

        function matchStudent() {
            const match = options.find(
                (option) => option.value === student.value.trim(),
            );
            studentName.textContent = match ? match.dataset.name : studentHelp;
            studentName.toggleAttribute("data-matched", Boolean(match));
        }

        function showSettlement(keepErrors = false) {
            const visible =
                status.value !== "unpaid" ||
                (keepErrors && settlement.hasAttribute("data-has-errors"));
            settlement.hidden = !visible;
            settlement.querySelectorAll("input").forEach((input) => {
                input.disabled = !visible;
            });
        }

        function setSettlementMinimum() {
            settled.min = issued.value;
        }

        student.addEventListener("input", matchStudent);
        student.addEventListener("change", matchStudent);
        status.addEventListener("change", () => showSettlement());
        issued.addEventListener("change", setSettlementMinimum);
        form.addEventListener("submit", () => {
            const button = form.querySelector('button[type="submit"]');
            button.disabled = true;
            button.textContent = "Saving…";
        });
        window.addEventListener("pageshow", () => {
            const button = form.querySelector('button[type="submit"]');
            button.disabled = student.disabled;
            button.textContent = form.querySelector('input[name="_method"]')
                ? "Save fine"
                : "Record fine";
        });

        matchStudent();
        showSettlement(true);
        setSettlementMinimum();
    }
    document.querySelectorAll("[data-staff-dialog]").forEach((dialog) => {
        if (typeof dialog.showModal !== "function") return;
        let opener;
        let pointerStartedOutside = false;

        function openModal(trigger) {
            opener =
                trigger ||
                document.querySelector(".fine-row-editing a") ||
                document.querySelector(`[data-open-dialog="${dialog.id}"]`);
            if (dialog.open) dialog.removeAttribute("open");
            dialog.showModal();
            document.documentElement.classList.add("fine-modal-open");
            const field =
                dialog.querySelector('[aria-invalid="true"]') ||
                dialog.querySelector(
                    "input:not([type=hidden]), select, textarea",
                );
            field?.focus({ preventScroll: true });
        }
        function outside(event) {
            const bounds = dialog.getBoundingClientRect();
            return (
                event.clientX < bounds.left ||
                event.clientX > bounds.right ||
                event.clientY < bounds.top ||
                event.clientY > bounds.bottom
            );
        }
        document
            .querySelectorAll(`[data-open-dialog="${dialog.id}"]`)
            .forEach((trigger) => {
                trigger.setAttribute("aria-haspopup", "dialog");
                trigger.setAttribute("aria-controls", dialog.id);
                trigger.addEventListener("click", (event) => {
                    event.preventDefault();
                    history.replaceState(null, "", trigger.href);
                    openModal(trigger);
                });
            });
        dialog.querySelectorAll("[data-close-dialog]").forEach((control) => {
            control.addEventListener("click", (event) => {
                event.preventDefault();
                dialog.close();
            });
        });
        dialog.addEventListener("pointerdown", (event) => {
            pointerStartedOutside = outside(event);
        });
        dialog.addEventListener("click", (event) => {
            if (pointerStartedOutside && outside(event)) dialog.close();
            pointerStartedOutside = false;
        });
        dialog.addEventListener("keydown", (event) => {
            if (event.key !== "Tab") return;
            const controls = Array.from(
                dialog.querySelectorAll(
                    'a[href], button, input:not([type="hidden"]), select, textarea, [tabindex]',
                ),
            ).filter(
                (element) =>
                    !element.matches(":disabled") &&
                    element.tabIndex >= 0 &&
                    element.getClientRects().length > 0,
            );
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
        dialog.addEventListener("close", () => {
            document.documentElement.classList.remove("fine-modal-open");
            history.replaceState(null, "", dialog.dataset.returnUrl);
            opener?.focus({ preventScroll: true });
        });
        if (dialog.hasAttribute("data-auto-open")) openModal();
    });
})();
