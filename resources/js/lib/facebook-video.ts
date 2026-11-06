export type FacebookPlayer = {
    mute(): void;
    play(): void;
    seek(seconds: number): void;
    subscribe(
        event: "finishedPlaying" | "startedPlaying",
        callback: () => void,
    ): { release(): void };
};
export type FacebookVideoEvent = {
    type: string;
    id: string;
    instance: FacebookPlayer;
};
type FacebookSdk = {
    init(options: { version: string; xfbml: boolean }): void;
    Event: {
        subscribe(
            event: "xfbml.ready",
            callback: (event: FacebookVideoEvent) => void,
        ): void;
        unsubscribe(
            event: "xfbml.ready",
            callback: (event: FacebookVideoEvent) => void,
        ): void;
    };
    XFBML: { parse(element: HTMLElement): void };
};
declare global {
    interface Window {
        FB?: FacebookSdk;
    }
}

let sdk: Promise<FacebookSdk> | undefined;

export function loadFacebookVideoSdk(): Promise<FacebookSdk> {
    if (sdk) return sdk;
    sdk = new Promise<FacebookSdk>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://connect.facebook.net/en_US/sdk.js";
        script.async = true;
        script.onload = () => {
            if (!window.FB) {
                reject(new Error("Facebook player unavailable"));
                return;
            }
            // Current version from Meta's embedded-player documentation, November 2026.
            window.FB.init({ version: "v26.0", xfbml: false });
            resolve(window.FB);
        };
        script.onerror = () => {
            script.remove();
            reject(new Error("Facebook player unavailable"));
        };
        document.head.appendChild(script);
    }).catch((error) => {
        sdk = undefined;
        throw error;
    });
    return sdk;
}
