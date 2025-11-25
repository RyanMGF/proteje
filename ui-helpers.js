document.addEventListener("DOMContentLoaded", () => {
    const backToTopButton = document.getElementById('back-to-top');

    if (backToTopButton) {
        const scrollContainer = document.querySelector('.app-container');

        scrollContainer.addEventListener('scroll', () => {
            if (scrollContainer.scrollTop > 300) {
                backToTopButton.classList.add('visible');
            } else {
                backToTopButton.classList.remove('visible');
            }
        });

        backToTopButton.addEventListener('click', () => {
            scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
});