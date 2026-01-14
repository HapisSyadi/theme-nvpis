document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded. Initializing search functionality.');

    const headerTools = document.querySelector('.header-tools');

    if (!headerTools) {
        console.error('.header-tools not found. Search cannot be initialized.');
        return; 
    }

    // Check if search is enabled (the static search icon is our signal)
    const searchIcon = headerTools.querySelector('.search-icon');
    
    if (searchIcon) {
        console.log('Search Icon Element found. Initializing animated search.');
        
        // Remove existing static search icon to replace with the new animated form
        searchIcon.remove();

        // 2. Create the new animated search form structure (Jubayer-10 Style)
        const searchContainer = document.createElement('div');
        searchContainer.classList.add('search-container-jubayer');
        searchContainer.innerHTML = `
            <div class="search-box-jubayer">
                <div class="search-icon-wrapper">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22">
                        <path d="M18.9,16.776A10.539,10.539,0,1,0,16.776,18.9l5.1,5.1L24,21.88ZM10.5,18A7.5,7.5,0,1,1,18,10.5,7.507,7.507,0,0,1,10.5,18Z"></path>
                    </svg>
                </div>
                <input type="text" class="search-input-jubayer" placeholder="Cari...">
                <div class="search-clear-btn" style="display: none; cursor: pointer; padding: 0 12px; color: var(--secondary-color); font-size: 1.1rem; transition: all 0.2s;">
                    <i class="fas fa-times-circle"></i>
                </div>
            </div>
            <div class="search-results"></div>
        `;
        
        // 3. Append to header
        headerTools.appendChild(searchContainer);

        const searchInput = searchContainer.querySelector('.search-input-jubayer');
        const searchResults = searchContainer.querySelector('.search-results');
        const searchBox = searchContainer.querySelector('.search-box-jubayer');
        const searchClearBtn = searchContainer.querySelector('.search-clear-btn');

        // Clear button logic
        searchClearBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            searchInput.value = '';
            searchInput.focus();
            searchClearBtn.style.display = 'none';
            searchResults.classList.remove('active');
            searchResults.innerHTML = '';
            searchBox.classList.remove('active'); // Optional: collapse if desired, or keep active
        });

        // Focus handler to keep expanded state
        searchInput.addEventListener('focus', () => {
            searchBox.classList.add('active');
        });

        searchInput.addEventListener('blur', () => {
            if (searchInput.value === '') {
                searchBox.classList.remove('active');
            }
        });

        // Close results when clicking outside
        document.addEventListener('click', function(e) {
            // If click is outside the form, hide results
            if (!searchContainer.contains(e.target)) {
                searchResults.classList.remove('active');
                if (searchInput.value === '') {
                     searchBox.classList.remove('active');
                }
            }
        });

        // Close on escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                searchInput.blur(); // Collapse the input
                searchResults.classList.remove('active');
                searchResults.innerHTML = '';
                searchBox.classList.remove('active');
            }
        });

        // --- Search Functionality ---
        let searchIndex = [];

        // Fetch the search index
        fetch('/index.json')
            .then(response => response.json())
            .then(data => {
                searchIndex = data;
                console.log('Search index loaded successfully:', searchIndex.length, 'items'); 
            })
            .catch(error => console.error('Error fetching search index:', error));

        // Debounce function to limit how often the search runs
        const debounce = (func, wait) => {
            let timeout;
            return function(...args) {
                const context = this;
                clearTimeout(timeout);
                timeout = setTimeout(() => func.apply(context, args), wait);
            };
        };

        const performSearch = () => {
            const query = searchInput.value.toLowerCase();
            searchResults.innerHTML = ''; // Clear previous results

            if (query.length < 2) { 
                searchResults.classList.remove('active');
                return;
            }

            const filteredResults = searchIndex.filter(item => {
                return item.title.toLowerCase().includes(query) ||
                    item.content.toLowerCase().includes(query) ||
                    item.summary.toLowerCase().includes(query);
            });

            // Helper function to highlight text
            const highlightText = (text, query) => {
                if (!query) return text;
                const regex = new RegExp(`(${query})`, 'gi');
                return text.replace(regex, '<mark style="background-color: #ffeb3b; color: black; padding: 0 2px; border-radius: 2px;">$1</mark>');
            };

            if (filteredResults.length > 0) {
                searchResults.classList.add('active'); // Show results container
                filteredResults.forEach(item => {
                    const resultItem = document.createElement('div');
                    resultItem.classList.add('search-result-item');
                    resultItem.style.marginBottom = '10px';
                    resultItem.style.paddingBottom = '10px';
                    resultItem.style.borderBottom = '1px solid #eee';

                    const sectionLabel = item.section ? `<span style="font-size: 0.8em; background-color: #007bff; color: white; padding: 2px 6px; border-radius: 4px; margin-right: 8px;">${item.section}</span>` : '';
                    
                    // Highlight matches in title and summary
                    const highlightedTitle = highlightText(item.title, query);
                    // Truncate summary first, then highlight to avoid cutting off HTML tags potentially (simple approach here)
                    const summaryText = item.summary.substring(0, 100) + '...'; 
                    const highlightedSummary = highlightText(summaryText, query);

                    resultItem.innerHTML = `
                        <div style="margin-bottom: 4px;">
                            ${sectionLabel}
                            <a href="${item.permalink}" style="text-decoration: none; font-weight: bold; color: #333;">${highlightedTitle}</a>
                        </div>
                        <div style="font-size: 0.9em; color: #666;">${highlightedSummary}</div>
                    `;
                    searchResults.appendChild(resultItem);
                });
            } else {
                searchResults.classList.add('active');
                searchResults.innerHTML = '<div style="padding:10px;">Tidak ada hasil ditemukan.</div>';
            }
        };

        const debouncedSearch = debounce(performSearch, 300);
        searchInput.addEventListener('input', () => {
            if (searchInput.value.length > 0) {
                searchClearBtn.style.display = 'block';
            } else {
                searchClearBtn.style.display = 'none';
            }
            debouncedSearch();
        });
    } else {
        console.log('Search Icon Element NOT found. Search functionality disabled.');
    }

    // --- Mobile Menu Toggle ---
    const scrollTopBtn = document.getElementById("scrollTopBtn");
    
    if (scrollTopBtn) {
        // Function to toggle class
        const toggleScrollBtn = () => {
            if (document.body.scrollTop > 300 || document.documentElement.scrollTop > 300) {
                scrollTopBtn.classList.add("show");
            } else {
                scrollTopBtn.classList.remove("show");
            }
        };

        // Initial Check
        toggleScrollBtn();

        // Scroll Event
        window.addEventListener("scroll", toggleScrollBtn);

        // Click Event
        scrollTopBtn.addEventListener("click", function() {
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });
    }

    // --- Stats Counter Animation ---
    const counters = document.querySelectorAll('.counter');
    const speed = 200;

    const animateCounters = () => {
        counters.forEach(counter => {
            const updateCount = () => {
                const target = +counter.getAttribute('data-target');
                const count = +counter.innerText;
                const inc = target / speed;

                if (count < target) {
                    counter.innerText = Math.ceil(count + inc);
                    setTimeout(updateCount, 20);
                } else {
                    counter.innerText = target;
                }
            };
            updateCount();
        });
    };

    const statsSection = document.querySelector('.stats-section');
    if (statsSection) {
        const observer = new IntersectionObserver((entries) => {
            if(entries[0].isIntersecting) {
                animateCounters();
                observer.disconnect();
            }
        });
        observer.observe(statsSection);
    }

    // --- Smooth Scroll Reveal Animation (Global) ---
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1, 
        rootMargin: "0px 0px -50px 0px" 
    });

    const targets = document.querySelectorAll(
        '.hero-title, .hero-overlay p, ' +
        '.section-title, .section-subtitle, .title-underline, ' +
        '.pimpinan-label, .pimpinan-name, .pimpinan-title, .pimpinan-quote, .btn-pimpinan, .pimpinan-img-frame, ' +
        '.news-card, .layanan-card, .stats-item, .gallery-item, ' +
        '.faq-main-title, .faq-subtext, .faq-card-modern, ' +
        '.btn, .btn-outline, .profil-intro, .profil-section-block, ' +
        'h1, h2, h3, p, li, img' // Broad selection for all pages
    );

    targets.forEach(el => {
        // Only animate if it's main content to avoid animating header/footer incorrectly
        if (el.closest('main') || el.closest('.profil-wrapper')) {
            el.classList.add('animate-on-scroll');
            revealObserver.observe(el);
        }
    });

    // --- Text-to-Speech (TTS) Feature ---
    const ttsBtn = document.getElementById('ttsBtn');
    const ttsStatus = document.getElementById('ttsStatus');
    let ttsEnabled = false;
    let synth = window.speechSynthesis;
    let selectedVoice = null;

    if (ttsBtn) {
        // Load voices
        const loadVoices = () => {
            const voices = synth.getVoices();
            // Try to find an Indonesian voice (Google or otherwise)
            selectedVoice = voices.find(voice => voice.lang.includes('id-ID') || voice.lang.includes('id_ID'));
        };

        loadVoices();
        if (speechSynthesis.onvoiceschanged !== undefined) {
            speechSynthesis.onvoiceschanged = loadVoices;
        }

        // Toggle TTS
        ttsBtn.addEventListener('click', () => {
            ttsEnabled = !ttsEnabled;
            
            if (ttsEnabled) {
                ttsBtn.classList.add('active');
                ttsStatus.innerText = "Pembaca Layar: Aktif (Blok teks untuk membaca)";
                ttsStatus.style.opacity = '1';
                setTimeout(() => { ttsStatus.style.opacity = ''; }, 3000); // Hide status after 3s
            } else {
                ttsBtn.classList.remove('active');
                ttsBtn.classList.remove('speaking');
                ttsStatus.innerText = "Pembaca Layar: Nonaktif";
                ttsStatus.style.opacity = '1';
                setTimeout(() => { ttsStatus.style.opacity = ''; }, 3000);
                synth.cancel(); // Stop speaking
            }
        });

        // Listen for text selection
        document.addEventListener('mouseup', () => {
            if (!ttsEnabled) return;

            // Small delay to ensure selection is complete
            setTimeout(() => {
                const selectedText = window.getSelection().toString().trim();
                if (selectedText.length > 0) {
                    synth.cancel(); // Stop any previous speech
                    
                    const utterance = new SpeechSynthesisUtterance(selectedText);
                    utterance.lang = 'id-ID';
                    if (selectedVoice) utterance.voice = selectedVoice;
                    
                    utterance.onstart = () => {
                        ttsBtn.classList.add('speaking');
                    };
                    
                    utterance.onend = () => {
                        ttsBtn.classList.remove('speaking');
                    };
                    
                    utterance.onerror = () => {
                        ttsBtn.classList.remove('speaking');
                    };

                    synth.speak(utterance);
                }
            }, 100);
        });
    }

});

    // --- Transparent Header Logic ---
    const header = document.querySelector('body > header');
    if (header) {
        const handleHeaderScroll = () => {
            if (window.scrollY > 10) {
                header.classList.add('header-scrolled');
            } else {
                header.classList.remove('header-scrolled');
            }
        };

        window.addEventListener('scroll', handleHeaderScroll);
        handleHeaderScroll(); // Check on load
    }


    // --- Mobile Menu Toggle Logic ---
    const hamburgerInput = document.querySelector('.hamburger input');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburgerInput && navMenu) {
        hamburgerInput.addEventListener('change', function() {
            if (this.checked) {
                navMenu.classList.add('active');
            } else {
                navMenu.classList.remove('active');
            }
        });
    }

