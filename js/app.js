    const products = [
            { id: 1, name: 'Exclusive Perfumes Bundle (4x50ml)', price: 16000, reviews: 3, image: 'https://placehold.co/400x400/2ecc71/ffffff?text=4X+Exclusive', series: 'Exclusive' },
            { id: 2, name: 'Signature Collection Trio (3x50ml)', price: 8000, reviews: 0, image: 'https://placehold.co/400x400/e74c3c/ffffff?text=3X+Signature', series: 'Signature' },
            { id: 3, name: 'The Duo Elite Set (2x50ml)', price: 5500, reviews: 5, image: 'https://placehold.co/400x400/3498db/ffffff?text=2X+Elite', series: 'Signature' },
            { id: 4, name: 'Classic Oud & Attar Bundle', price: 9200, reviews: 1, image: 'https://placehold.co/400x400/f1c40f/333333?text=Oud+Attar', series: 'Prive' },
            { id: 5, name: 'Sport Series Refresh Bundle', price: 6800, reviews: 8, image: 'https://placehold.co/400x400/9b59b6/ffffff?text=Sport+Series', series: 'Signature' },
            { id: 6, name: 'Winter Warmth Collection', price: 7600, reviews: 2, image: 'https://placehold.co/400x400/e67e22/ffffff?text=Winter+Set', series: 'Exclusive' },
            { id: 7, name: 'Prive Gold Collection (3x100ml)', price: 20000, reviews: 4, image: 'https://placehold.co/400x400/8e44ad/ffffff?text=3X+Gold', series: 'Prive' },
        ];
        
        // Dynamically determine the maximum possible price from the product list
        const MAX_PRICE_GLOBAL = products.reduce((max, p) => Math.max(max, p.price), 0);
        
        let cart = [];
        let currentView = 'bundles'; 
        let selectedProductId = null;
        let currentFilters = {
            series: 'All',
            maxPrice: MAX_PRICE_GLOBAL 
        };

        // --- Core Functions ---

        // Function to switch between simulated pages
        function navigate(view, productId = null) {
            // Hide the filter sidebar if open on navigation
            toggleFilterSidebar(false); 
            
            currentView = view;
            selectedProductId = productId;
            document.querySelectorAll('.app-view').forEach(el => {
                el.classList.add('hidden-view');
            });
            
            const targetView = document.getElementById(`${view}View`);
            if (targetView) {
                targetView.classList.remove('hidden-view');
            } else {
                console.error(`View ${view} not found.`);
                return;
            }
            
            // Update active state in Navbar
            document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
            document.getElementById(`nav-${view}`)?.classList.add('active');

            // Specific View Renders
            if (view === 'bundles') {
                // Ensure initial filters are set before applying
                const priceRangeElement = document.getElementById('priceRange');
                const priceValueElement = document.getElementById('priceValue');
                const seriesFilterElement = document.querySelector(`input[name="seriesFilter"][value="${currentFilters.series}"]`);
                
                if (priceRangeElement) {
                    priceRangeElement.value = currentFilters.maxPrice;
                }
                if (priceValueElement) {
                    priceValueElement.textContent = formatPrice(currentFilters.maxPrice);
                }
                if (seriesFilterElement) {
                     seriesFilterElement.checked = true;
                }
                
                applyFiltersAndSort(); 
            } else if (view === 'productDetail' && productId !== null) {
                renderProductDetail(productId);
            } else if (view === 'cart') {
                renderCart();
                toggleCartDrawer(true); 
            }
            
            updateCartCount();
        }

        // Add item to cart logic
        function addToCart(productId, quantity = 1) {
            const product = products.find(p => p.id === productId);
            if (!product) return;

            const existingItem = cart.find(item => item.id === productId);

            if (existingItem) {
                existingItem.quantity += quantity;
            } else {
                cart.push({ ...product, quantity });
            }
            
            showNotification(`Added ${product.name} (x${quantity}) to cart!`, 'bg-green-500');

            updateCartCount();
            renderCart(); 
            toggleCartDrawer(true); 
        }
        
        // Remove item from cart logic
        function removeFromCart(productId) {
            cart = cart.filter(item => item.id !== productId);
            updateCartCount();
            renderCart();
            showNotification('Item removed from cart.', 'bg-red-500');
        }

        // Update the cart icon number
        function updateCartCount() {
            const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
            document.getElementById('cart-count').textContent = totalItems;
        }

        // Helper for price formatting (Rs.)
        function formatPrice(price) {
            return `Rs.${price.toLocaleString('en-US')}`;
        }
        
        // --- Filtering and Sorting Logic ---
        
        // Update filters from UI elements (called on change events)
        function updateFilters(type, value) {
            if (type === 'sort') {
                // Sorting is applied directly
                applyFiltersAndSort();
                return;
            }
            if (type === 'series') {
                currentFilters.series = value;
            }
            // Price range is updated on 'change' or 'input' event in setupFilterUI
            
            applyFiltersAndSort();
        }
        
        // Main function to filter, sort, and re-render the product grid
        function applyFiltersAndSort() {
            let filteredProducts = products.filter(product => {
                // 1. Series Filter
                const seriesMatch = currentFilters.series === 'All' || product.series === currentFilters.series;

                // 2. Price Filter
                const priceMatch = product.price <= currentFilters.maxPrice;

                return seriesMatch && priceMatch;
            });

            // 3. Sorting
            const sortElement = document.getElementById('sort');
            const sortValue = sortElement ? sortElement.value : 'Featured';
            
            filteredProducts.sort((a, b) => {
                switch (sortValue) {
                    case 'Price, Low to High':
                        return a.price - b.price;
                    case 'Price, High to Low':
                        return b.price - a.price;
                    case 'Newest':
                        // Simple reverse ID simulation for "newest"
                        return b.id - a.id;
                    case 'Featured':
                    default:
                        // Default sort: highest price first
                        return b.price - a.price; 
                }
            });

            renderBundles(filteredProducts);
        }


        // --- Rendering Functions ---

        // Render the main collection grid
        function renderBundles(filteredProducts) {
            const container = document.getElementById('bundlesGrid');
            const totalProductsSpan = document.getElementById('totalProductsCount');
            
            if (!filteredProducts) {
                // Should not happen if applyFiltersAndSort is called correctly
                filteredProducts = products; 
            }
            
            totalProductsSpan.textContent = filteredProducts.length;

            if (filteredProducts.length === 0) {
                 container.innerHTML = '<div class="lg:col-span-3 text-center py-12 text-gray-500 text-lg font-medium">No products found matching your current filters.</div>';
                 return;
            }

            container.innerHTML = filteredProducts.map(product => `
                <div class="product-card bg-white rounded-xl shadow-lg overflow-hidden cursor-pointer flex flex-col" onclick="navigate('productDetail', ${product.id})">
                    <!-- Product Image -->
                    <div class="bg-gray-100 p-4 flex-shrink-0">
                        <img src="${product.image}" alt="${product.name}" class="w-full h-48 object-cover rounded-md" 
                             onerror="this.onerror=null;this.src='https://placehold.co/400x400/cccccc/333333?text=Image+Unavailable';">
                    </div>
                    <!-- Product Details -->
                    <div class="p-4 flex-grow">
                        <span class="text-xs font-semibold text-gray-500">${product.series} Series</span>
                        <h3 class="text-lg font-semibold text-gray-800 line-clamp-2">${product.name}</h3>
                        <div class="mt-2 flex items-center text-yellow-500">
                            ${'★'.repeat(Math.min(5, product.reviews))}
                            ${'☆'.repeat(5 - Math.min(5, product.reviews))}
                            <span class="text-sm text-gray-500 ml-2">(${product.reviews} reviews)</span>
                        </div>
                        <p class="text-2xl font-bold text-gray-900 mt-2">${formatPrice(product.price)}</p>
                    </div>
                    <!-- Action Button -->
                    <div class="p-4 pt-0">
                        <button onclick="event.stopPropagation(); addToCart(${product.id})" class="w-full py-2 bg-black text-white rounded-full hover:bg-gray-800 transition-colors font-medium text-sm">
                            Add to Cart
                        </button>
                    </div>
                </div>
            `).join('');
        }
        
        // Render the detailed view of a single product (simplified)
        function renderProductDetail(productId) {
            const product = products.find(p => p.id === productId);
            const container = document.getElementById('productDetailContent');
            if (!product) {
                container.innerHTML = `<p class="text-center py-10 text-red-500">Product not found.</p>`;
                return;
            }
            
            container.innerHTML = `
                 <div class="max-w-4xl mx-auto bg-white p-6 md:p-10 rounded-xl shadow-2xl">
                     <button onclick="navigate('bundles')" class="text-gray-600 hover:text-black mb-6 flex items-center text-sm font-medium">
                     <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
                         Back to Bundles
                    </button>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <!-- Left: Image -->
                        <div class="bg-gray-100 p-4 rounded-lg">
                            <img src="${product.image}" alt="${product.name}" class="w-full h-96 object-contain rounded-lg shadow-md" 
                                 onerror="this.onerror=null;this.src='https://placehold.co/800x800/cccccc/333333?text=Image+Unavailable';">
                        </div>
                        
                        <!-- Right: Details -->
                        <div>
                            <span class="text-sm font-semibold text-green-600 bg-green-100 px-3 py-1 rounded-full">${product.series.toUpperCase()} SERIES</span>
                            <h1 class="text-3xl md:text-4xl font-extrabold text-gray-900 mt-3">${product.name}</h1>
                            <div class="flex items-center mt-3 text-yellow-500">
                                ${'★'.repeat(Math.min(5, product.reviews))}
                                ${'☆'.repeat(5 - Math.min(5, product.reviews))}
                                <span class="text-md text-gray-600 ml-3">${product.reviews} Customer Reviews</span>
                            </div>
                            
                            <p class="text-4xl font-bold text-black mt-5">${formatPrice(product.price)}</p>
                            <p class="text-gray-500 mt-4 leading-relaxed">
                                Experience the full collection with this exclusive bundle. Save big on our best-selling fragrances, meticulously curated for every occasion. This set includes four 50ml Eau de Parfum bottles.
                            </p>

                            <!-- Add to Cart Button -->
                            <div class="mt-8">
                                <button onclick="addToCart(${product.id}, 1)" class="w-full py-3 bg-black text-white text-lg font-bold rounded-xl hover:bg-gray-800 transition-colors shadow-xl shadow-gray-400/50">
                                    ADD TO CART
                                </button>
                            </div>

                            <!-- Key Features -->
                            <ul class="mt-8 space-y-3 text-gray-700 text-sm">
                                <li class="flex items-center"><span class="mr-2 text-green-500">&#10003;</span> Free Shipping on all bundles</li>
                                <li class="flex items-center"><span class="mr-2 text-green-500">&#10003;</span> 30-Day Money Back Guarantee</li>
                                <li class="flex items-center"><span class="mr-2 text-green-500">&#10003;</span> Secure Payment</li>
                            </ul>
                        </div>
                    </div>
                </div>
            `;
        }

        // Render the cart drawer content
        function renderCart() {
            const cartItemsContainer = document.getElementById('cartItems');
            const subtotalSpan = document.getElementById('cartSubtotal');
            const checkoutButton = document.getElementById('checkoutButton');
            let subtotal = 0;

            if (cart.length === 0) {
                cartItemsContainer.innerHTML = '<p class="text-center text-gray-500 py-10">Your cart is empty.</p>';
                subtotalSpan.textContent = formatPrice(0);
                checkoutButton.disabled = true;
                checkoutButton.classList.add('opacity-50', 'cursor-not-allowed');
                return;
            }
            
            checkoutButton.disabled = false;
            checkoutButton.classList.remove('opacity-50', 'cursor-not-allowed');

            cartItemsContainer.innerHTML = cart.map(item => {
                const itemTotal = item.price * item.quantity;
                subtotal += itemTotal;
                return `
                    <div class="flex justify-between items-center py-3 border-b border-gray-100">
                        <div class="flex items-center">
                            <img src="${item.image}" alt="${item.name}" class="w-12 h-12 object-cover rounded-md mr-3" 
                                 onerror="this.onerror=null;this.src='https://placehold.co/48x48/cccccc/333333?text=Img';">
                            <div>
                                <h4 class="text-sm font-medium text-gray-800">${item.name}</h4>
                                <p class="text-xs text-gray-500">${formatPrice(item.price)} x ${item.quantity}</p>
                            </div>
                        </div>
                        <div class="text-right">
                            <p class="text-sm font-semibold">${formatPrice(itemTotal)}</p>
                            <button onclick="removeFromCart(${item.id})" class="text-red-500 text-xs hover:text-red-700 mt-1 transition-colors">Remove</button>
                        </div>
                    </div>
                `;
            }).join('');

            subtotalSpan.textContent = formatPrice(subtotal);
        }
        
        // Toggle Cart Drawer
        function toggleCartDrawer(open) {
            const drawer = document.getElementById('cartDrawer');
            const overlay = document.getElementById('cartOverlay');
            if (open === true) {
                drawer.classList.add('open');
                overlay.classList.remove('hidden-view');
            } else {
                drawer.classList.remove('open');
                overlay.classList.add('hidden-view');
            }
        }

        // Toggle Filter Sidebar (Mobile)
        function toggleFilterSidebar(open) {
            const sidebar = document.getElementById('filterSidebar');
            const overlay = document.getElementById('filterOverlay');
            if (open === true) {
                sidebar.classList.add('open');
                overlay.classList.remove('hidden-view');
            } else {
                sidebar.classList.remove('open');
                overlay.classList.add('hidden-view');
            }
        }
        
        // Simple Notification Message Box
        function showNotification(message, bgColor) {
            const notification = document.getElementById('notificationBox');
            notification.textContent = message;
            notification.className = `fixed bottom-5 left-1/2 transform -translate-x-1/2 px-6 py-3 text-white rounded-full shadow-lg z-50 transition-opacity duration-300 ${bgColor}`;
            notification.style.opacity = '1';
            
            setTimeout(() => {
                notification.style.opacity = '0';
            }, 3000);
        }
        
        function checkout() {
            if (cart.length === 0) {
                 showNotification('Your cart is empty!', 'bg-red-500');
                 return;
            }
            showNotification('Checkout Simulated! Thank you for your order.', 'bg-indigo-500');
            cart = [];
            toggleCartDrawer(false);
            updateCartCount();
            renderCart();
        }
        
        // Setup initial UI components for filtering
        function setupFilterUI() {
            const priceRange = document.getElementById('priceRange');
            const priceValue = document.getElementById('priceValue');

            // Set up Max Range Display
            const maxRangeDisplay = document.getElementById('maxRangeDisplay');
            if (maxRangeDisplay) {
                maxRangeDisplay.textContent = MAX_PRICE_GLOBAL.toLocaleString('en-US');
            }

            if (priceRange) {
                priceRange.max = MAX_PRICE_GLOBAL;
                priceRange.step = 500;
                // Initialize slider to the max price
                priceRange.value = currentFilters.maxPrice; 
            }
            if (priceValue) {
                priceValue.textContent = formatPrice(currentFilters.maxPrice);
            }

            // Handle price range changes
            if (priceRange) {
                priceRange.addEventListener('input', (e) => {
                    const newPrice = parseInt(e.target.value);
                    // Update the visible price value immediately on input
                    document.getElementById('priceValue').textContent = formatPrice(newPrice); 
                });
                
                priceRange.addEventListener('change', (e) => {
                    // Apply filter only when the user stops dragging (change event)
                    const newPrice = parseInt(e.target.value);
                    currentFilters.maxPrice = newPrice;
                    applyFiltersAndSort();
                });
            }


            // Handle series filter changes
            document.querySelectorAll('input[name="seriesFilter"]').forEach(radio => {
                // Ensure the radio button is correctly set up for event handling
                radio.onclick = (e) => updateFilters('series', e.target.value);
            });
            
            // Handle sorting changes
            const sortElement = document.getElementById('sort');
            if (sortElement) {
                sortElement.onchange = () => applyFiltersAndSort();
            }
        }


        // Initial setup on DOM ready
        document.addEventListener('DOMContentLoaded', () => {
            // Set initial filter values globally
            currentFilters.maxPrice = MAX_PRICE_GLOBAL;
            
            setupFilterUI();
            // Start on the bundles view, which triggers the initial filtering and rendering
            navigate('bundles');
            updateCartCount();
            window.checkout = checkout;
        });
