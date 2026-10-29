import "@fontsource-variable/inter";
import "../css/app.css";
import { createInertiaApp, router } from "@inertiajs/react";
import { createRoot } from "react-dom/client";
import { useEffect } from "react";

router.on("start", (event) => {
    if (event.detail.visit.method === "get")
        window.dispatchEvent(new Event("ccs:page-loading"));
});
router.on("finish", () => window.dispatchEvent(new Event("ccs:page-ready")));

function PageReady() {
    useEffect(() => {
        window.dispatchEvent(new Event("ccs:page-ready"));
    }, []);
    return null;
}
const pages = import.meta.glob<{ default: React.ComponentType }>(
    "./pages/**/*.tsx",
);
createInertiaApp({
    title: (title) => title,
    resolve: async (name) => {
        const load = pages[`./pages/${name}.tsx`];
        if (!load) throw new Error(`Unknown page: ${name}`);
        return load();
    },
    setup: ({ el, App, props }) =>
        createRoot(el).render(
            <>
                <App {...props} />
                <PageReady />
            </>,
        ),
    progress: { color: "#E9B72F", delay: 150 },
});
