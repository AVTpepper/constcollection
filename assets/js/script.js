// Prevent auto-scroll on page load/refresh
if (history.scrollRestoration) {
    history.scrollRestoration = 'manual';
}

// Ensure page always starts at top on load
window.addEventListener('load', function() {
    // Remove hash from URL without triggering navigation
    if (window.location.hash) {
        history.replaceState(null, null, window.location.pathname);
    }
    // Force scroll to top
    setTimeout(function() {
        window.scrollTo(0, 0);
    }, 0);
});

// Autoplay videos when they come into view
document.addEventListener('DOMContentLoaded', function() {
    // Ensure page starts at top
    window.scrollTo(0, 0);
    
    const autoVideos = document.querySelectorAll('.auto-video');

    if (autoVideos.length) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const vid = entry.target;
                if (entry.isIntersecting) {
                    vid.play().catch(error => {
                        console.log('Autoplay prevented:', error);
                    });
                } else {
                    vid.pause();
                }
            });
        }, { threshold: 0.5 });

        autoVideos.forEach(v => observer.observe(v));
    }

    // Gallery filter functionality
    const filterBtns = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-grid .gallery-item');
    
    // Pagination variables
    let itemsPerPage = calculateItemsPerPage();
    let currentPage = 1;
    let currentFilter = 'all';
    let filteredItems = Array.from(galleryItems);
    
    const prevPageBtn = document.getElementById('prevPage');
    const nextPageBtn = document.getElementById('nextPage');
    const pageInfo = document.getElementById('pageInfo');
    
    // Calculate items per page based on viewport height
    function calculateItemsPerPage() {
        const viewportHeight = window.innerHeight;
        const isMobile = window.innerWidth <= 768;
        const isTablet = window.innerWidth <= 1024 && window.innerWidth > 768;
        
        // Estimate average item height based on screen size
        // Mobile: 1 column, Tablet: 2 columns, Desktop: 3 columns
        let estimatedItemHeight;
        if (isMobile) {
            estimatedItemHeight = 400; // Single column items are taller
        } else if (isTablet) {
            estimatedItemHeight = 350; // Two columns
        } else {
            estimatedItemHeight = 300; // Three columns
        }
        
        // Target height: fill approximately 1.5-2 viewport heights worth of content
        const targetHeight = viewportHeight * 1.5;
        const columnsCount = isMobile ? 1 : (isTablet ? 2 : 3);
        const rowsNeeded = Math.ceil(targetHeight / estimatedItemHeight);
        const itemsNeeded = rowsNeeded * columnsCount;
        
        // Minimum 6 items, maximum 15 items per page
        return Math.min(Math.max(itemsNeeded, 6), 15);
    }
    
    // Recalculate items per page on window resize
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            const newItemsPerPage = calculateItemsPerPage();
            if (newItemsPerPage !== itemsPerPage) {
                itemsPerPage = newItemsPerPage;
                currentPage = 1; // Reset to first page
                updatePagination();
            }
        }, 250);
    });

    function updatePagination() {
        const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        
        // Hide all items first
        galleryItems.forEach(item => item.classList.add('hidden'));
        
        // Show only items for current page
        filteredItems.slice(startIndex, endIndex).forEach(item => {
            item.classList.remove('hidden');
        });
        
        // Update pagination controls
        pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
        prevPageBtn.disabled = currentPage === 1;
        nextPageBtn.disabled = currentPage === totalPages;
        
        // Scroll to gallery filters (not featured section)
        const galleryFilters = document.getElementById('gallery-filters');
        if (galleryFilters) {
            galleryFilters.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            currentFilter = filter;
            currentPage = 1; // Reset to first page when filtering
            
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Update filtered items
            if (filter === 'all') {
                filteredItems = Array.from(galleryItems);
            } else {
                filteredItems = Array.from(galleryItems).filter(item => {
                    const categories = item.getAttribute('data-category');
                    return categories && categories.includes(filter);
                });
            }
            
            updatePagination();
        });
    });
    
    // Pagination event listeners
    prevPageBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            updatePagination();
        }
    });
    
    nextPageBtn.addEventListener('click', () => {
        const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
        if (currentPage < totalPages) {
            currentPage++;
            updatePagination();
        }
    });
    
    // Initialize pagination on page load
    updatePagination();

    // Artwork Modal functionality
    const modal = document.getElementById('artworkModal');
    const allGalleryItems = document.querySelectorAll('.gallery-item[data-title]');
    const modalImage = document.getElementById('modalImage');
    const modalTitle = document.getElementById('modalTitle');
    const modalYear = document.getElementById('modalYear');
    const modalMedium = document.getElementById('modalMedium');
    const modalDimensions = document.getElementById('modalDimensions');
    const modalPrice = document.getElementById('modalPrice');
    const modalDescription = document.getElementById('modalDescription');
    const closeBtn = document.querySelector('.modal-close');
    const prevBtn = document.querySelector('.modal-prev');
    const nextBtn = document.querySelector('.modal-next');
    const inquireBtn = document.querySelector('.modal-inquire-btn');
    
    let currentIndex = 0;
    let visibleItems = Array.from(allGalleryItems);

    function openModal(index) {
        const item = visibleItems[index];
        if (!item) return;

        currentIndex = index;
        
        modalImage.src = item.dataset.image;
        modalImage.alt = item.dataset.title;
        modalTitle.textContent = item.dataset.title;
        modalYear.textContent = item.dataset.year;
        modalMedium.textContent = item.dataset.medium;
        modalDimensions.textContent = item.dataset.dimensions;
        modalPrice.textContent = item.dataset.price;
        modalDescription.textContent = item.dataset.description;
        
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    function showNext() {
        currentIndex = (currentIndex + 1) % visibleItems.length;
        openModal(currentIndex);
    }

    function showPrev() {
        currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
        openModal(currentIndex);
    }

    // Open modal when clicking gallery items
    allGalleryItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            visibleItems = Array.from(allGalleryItems);
            currentIndex = visibleItems.indexOf(item);
            openModal(currentIndex);
        });
    });

    // Close modal
    closeBtn.addEventListener('click', closeModal);
    
    // Click outside modal content to close
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Navigation
    nextBtn.addEventListener('click', showNext);
    prevBtn.addEventListener('click', showPrev);

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (!modal.classList.contains('active')) return;
        
        if (e.key === 'Escape') closeModal();
        if (e.key === 'ArrowRight') showNext();
        if (e.key === 'ArrowLeft') showPrev();
    });

    // Inquire button - scroll to contact section
    inquireBtn.addEventListener('click', () => {
        closeModal();
        const contactSection = document.getElementById('contact');
        if (contactSection) {
            contactSection.scrollIntoView({ behavior: 'smooth' });
        }
    });

    // Touch swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;

    modal.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    });

    modal.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    });

    function handleSwipe() {
        const swipeThreshold = 50;
        if (touchEndX < touchStartX - swipeThreshold) {
            showNext();
        }
        if (touchEndX > touchStartX + swipeThreshold) {
            showPrev();
        }
    }

    // Auto-close the burger (collapsed) menu when a nav link is clicked
    const navLinks = document.querySelectorAll('#navbarNav .nav-link');
    const navbarToggler = document.querySelector('.navbar-toggler');
    const navbarCollapse = document.getElementById('navbarNav');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            
            // Only handle anchor links
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const targetId = href.substring(1);
                const targetSection = document.getElementById(targetId);
                
                if (targetSection) {
                    // Get the navbar height
                    const navbar = document.querySelector('.navbar');
                    const navbarHeight = navbar ? navbar.offsetHeight : 0;
                    
                    // Calculate position
                    const targetPosition = targetSection.getBoundingClientRect().top + window.pageYOffset - navbarHeight;
                    
                    // Collapse menu first if needed
                    if (navbarToggler && window.getComputedStyle(navbarToggler).display !== 'none') {
                        if (typeof $ !== 'undefined' && $('#navbarNav').collapse) {
                            $('#navbarNav').collapse('hide');
                        } else if (navbarCollapse) {
                            navbarCollapse.classList.remove('show');
                        }
                    }
                    
                    // Scroll to position after a brief delay to let menu collapse
                    setTimeout(() => {
                        window.scrollTo({
                            top: targetPosition,
                            behavior: 'smooth'
                        });
                    }, 100);
                }
            }
        });
    });
});
