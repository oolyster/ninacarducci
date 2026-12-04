$(document).ready(function() {
    $('.gallery').mauGallery({
        columns: {
            xs: 1,
            sm: 2,
            md: 3,
            lg: 3,
            xl: 3
        },
        lightBox: true,
        lightboxId: 'myAwesomeLightbox',
        showTags: true,
        tagsPosition: 'top'
    });
});

// Bouton pause / lecture du carrousel
$(document).ready(function() {
    var carousel = document.getElementById('carouselExampleIndicators');
    var button = carousel.querySelector('.carousel-pause');
    var paused = false;

    button.addEventListener('click', function() {
        var slider = bootstrap.Carousel.getOrCreateInstance(carousel);
        paused = !paused;
        if (paused) {
            slider.pause();
        } else {
            slider.cycle();
        }
        button.setAttribute('aria-label', paused ? 'Relancer le diaporama' : 'Mettre le diaporama en pause');
        button.firstElementChild.textContent = paused ? '►' : '❚❚';
    });

    // Reste en pause même après un changement de photo à la main
    carousel.addEventListener('slid.bs.carousel', function() {
        if (paused) {
            bootstrap.Carousel.getOrCreateInstance(carousel).pause();
        }
    });
});
