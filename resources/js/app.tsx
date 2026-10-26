import "@fontsource-variable/inter";
import "../css/app.css";
import { createInertiaApp } from "@inertiajs/react";
import { createRoot } from "react-dom/client";
const pages = import.meta.glob<{ default: React.ComponentType }>(
    "./pages/**/*.tsx",
);
createInertiaApp({
    title: (title) => `${title} | MinSU CCS`,
    resolve: async (name) => {
        const load = pages[`./pages/${name}.tsx`];
        if (!load) throw new Error(`Unknown page: ${name}`);
        return load();
    },
    setup: ({ el, App, props }) => createRoot(el).render(<App {...props} />),
    progress: { color: "#E9B72F", delay: 150 },
});
