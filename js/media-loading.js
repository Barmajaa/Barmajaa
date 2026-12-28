const DEFAULT_PREVIEW_LOADING_MS = 1800;

export function initializeProjectMediaLoading(container, {minimumDisplayMs = DEFAULT_PREVIEW_LOADING_MS} = {}) {
    const images = Array.from(container.querySelectorAll("[data-project-media-image]"));
    images.forEach(image => {
        const stage = image.closest(".project-media-image-stage");
        if (!stage) return;

        let imageLoaded = image.complete;
        let minimumDisplayElapsed = false;
        const finishLoading = () => {
            imageLoaded = true;
            if (minimumDisplayElapsed) stage.classList.remove("is-loading");
        };

        image.addEventListener("load", finishLoading, {once: true});
        image.addEventListener("error", finishLoading, {once: true});
        setTimeout(() => {
            minimumDisplayElapsed = true;
            if (imageLoaded) stage.classList.remove("is-loading");
        }, minimumDisplayMs);
    });
}