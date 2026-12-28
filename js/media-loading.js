export function initializeProjectMediaLoading(container) {
    const images = Array.from(container.querySelectorAll("[data-project-media-image]"));
    images.forEach(image => {
        const stage = image.closest(".project-media-image-stage");
        if (!stage) return;

        const finishLoading = () => {
            stage.classList.remove("is-loading");
        };

        if (image.complete) {
            finishLoading();
            return;
        }

        image.addEventListener("load", finishLoading, {once: true});
        image.addEventListener("error", finishLoading, {once: true});
    });
}