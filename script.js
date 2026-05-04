// Contact Form Submission
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.innerText;
        submitBtn.innerText = 'Sending...';
        submitBtn.disabled = true;

        const formData = new FormData(contactForm);

        fetch(contactForm.action, {
            method: 'POST',
            body: formData,
            headers: {
                'Accept': 'application/json'
            }
        })
        .then(response => {
            if (response.ok) {
                contactForm.reset();
                submitBtn.innerText = 'Message Sent! ✓';
                submitBtn.style.backgroundColor = 'var(--success, #10b981)';
                submitBtn.style.borderColor = 'var(--success, #10b981)';
                setTimeout(() => {
                    submitBtn.innerText = originalBtnText;
                    submitBtn.style.backgroundColor = '';
                    submitBtn.style.borderColor = '';
                    submitBtn.disabled = false;
                }, 3000);
            } else {
                throw new Error('Form submission failed');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            submitBtn.innerText = 'Error! Try again.';
            submitBtn.style.backgroundColor = 'var(--danger, #ef4444)';
            submitBtn.style.borderColor = 'var(--danger, #ef4444)';
            setTimeout(() => {
                submitBtn.innerText = originalBtnText;
                submitBtn.style.backgroundColor = '';
                submitBtn.style.borderColor = '';
                submitBtn.disabled = false;
            }, 3000);
        });
    });
}
// Room Selection scroll
function selectRoom(type) {
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
}

// Carousel logic
function moveCarousel(button, direction) {
    if (event) {
        event.stopPropagation();
    }
    const carouselWrapper = button.closest('.room-carousel');
    const imagesContainer = carouselWrapper.querySelector('.carousel-images');
    const totalImages = imagesContainer.children.length;
    
    let currentIndex = parseInt(carouselWrapper.dataset.index) || 0;
    currentIndex += direction;
    
    if (currentIndex < 0) {
        currentIndex = totalImages - 1;
    } else if (currentIndex >= totalImages) {
        currentIndex = 0;
    }
    
    carouselWrapper.dataset.index = currentIndex;
    imagesContainer.style.transform = `translateX(-${currentIndex * 100}%)`;
}

// Image Zoom/Modal logic with Gallery
const modal = document.getElementById('image-modal');
const modalImg = document.getElementById('modal-img');
const closeBtn = document.querySelector('.modal-close');
const zoomableImages = document.querySelectorAll('.zoomable');

let currentGalleryImages = [];
let currentGalleryIndex = 0;

zoomableImages.forEach(img => {
    img.addEventListener('click', function(e) {
        if (!modal || !modalImg) return;
        
        // Find sibling images in the same carousel
        const container = this.closest('.carousel-images');
        if (container) {
            currentGalleryImages = Array.from(container.querySelectorAll('img'));
            currentGalleryIndex = currentGalleryImages.indexOf(this);
        } else {
            currentGalleryImages = [this];
            currentGalleryIndex = 0;
        }
        
        modalImg.src = this.src;
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    });
});

function moveModalCarousel(direction, event) {
    if (event) {
        event.stopPropagation();
    }
    
    if (currentGalleryImages.length <= 1) return;
    
    currentGalleryIndex += direction;
    if (currentGalleryIndex < 0) {
        currentGalleryIndex = currentGalleryImages.length - 1;
    } else if (currentGalleryIndex >= currentGalleryImages.length) {
        currentGalleryIndex = 0;
    }
    
    // Quick fade out/in effect
    modalImg.style.opacity = '0.5';
    setTimeout(() => {
        modalImg.src = currentGalleryImages[currentGalleryIndex].src;
        modalImg.style.opacity = '1';
    }, 150);
}

function closeModal() {
    if (modal) {
        modal.classList.remove('show');
        document.body.style.overflow = 'auto';
        setTimeout(() => {
            if (!modal.classList.contains('show') && modalImg) {
                modalImg.src = '';
            }
        }, 300);
    }
}

if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
}

if (modal) {
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });
}
