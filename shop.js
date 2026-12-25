
document.addEventListener("DOMContentLoaded", function () {

    // ==============================
    // GET HTML ELEMENTS
    // ==============================

    const productGrid = document.getElementById("productGrid");
    const productCards = Array.from(
        document.querySelectorAll(".product-card")
    );

    const categoryButtons = document.querySelectorAll(".category-btn");

    const searchInput = document.getElementById("searchInput");
    const priceRange = document.getElementById("priceRange");
    const maxPriceLabel = document.getElementById("maxPriceLabel");
    const sortSelect = document.getElementById("sortSelect");

    const resultsCount = document.getElementById("resultsCount");
    const emptyState = document.getElementById("emptyState");

    // ==============================
    // CREATE CART MESSAGE
    // ==============================

    let cartToast = document.querySelector(".cart-toast");

    if (!cartToast) {
        cartToast = document.createElement("div");
        cartToast.className = "cart-toast";
        cartToast.textContent = "Product added to cart!";
        document.body.appendChild(cartToast);
    }

    let toastTimer;

    function showToast(message) {
        cartToast.textContent = message;
        cartToast.classList.add("show");

        clearTimeout(toastTimer);

        toastTimer = setTimeout(function () {
            cartToast.classList.remove("show");
        }, 2000);
    }

    // ==============================
    // FILTER VARIABLES
    // ==============================

    let activeCategory = "all";
    let searchValue = "";
    let maxPrice = priceRange
        ? Number(priceRange.value)
        : Infinity;

    // ==============================
    // GET PRODUCT INFORMATION
    // ==============================

    function getProductPrice(card) {
        return Number(card.dataset.price) || 0;
    }

    function getProductRating(card) {
        return Number(card.dataset.rale) || 0;
    }

    function getProductName(card) {
        return (card.dataset.name || "").toLowerCase();
    }

    function getProductCategory(card) {
        return (card.dataset.category || "").toLowerCase();
    }

    // ==============================
    // FILTER PRODUCTS
    // ==============================

    function filterProducts() {

        let visibleProducts = productCards.filter(function (card) {

            const category = getProductCategory(card);
            const name = getProductName(card);
            const price = getProductPrice(card);

            const matchesCategory =
                activeCategory === "all" ||
                category === activeCategory;

            const matchesSearch =
                name.includes(searchValue);

            const matchesPrice =
                price <= maxPrice;

            return (
                matchesCategory &&
                matchesSearch &&
                matchesPrice
            );

        });

        // ==============================
        // SORT PRODUCTS
        // ==============================

        const sortValue = sortSelect
            ? sortSelect.value
            : "default";

        if (sortValue === "low-high") {

            visibleProducts.sort(function (a, b) {
                return getProductPrice(a) - getProductPrice(b);
            });

        } else if (sortValue === "high-low") {

            visibleProducts.sort(function (a, b) {
                return getProductPrice(b) - getProductPrice(a);
            });

        } else if (sortValue === "rating") {

            visibleProducts.sort(function (a, b) {
                return getProductRating(b) - getProductRating(a);
            });

        } else if (sortValue === "name") {

            visibleProducts.sort(function (a, b) {
                return getProductName(a).localeCompare(
                    getProductName(b)
                );
            });

        }

        // ==============================
        // SHOW / HIDE PRODUCTS
        // ==============================

        productCards.forEach(function (card) {
            card.style.display = "none";
        });

        visibleProducts.forEach(function (card) {
            card.style.display = "";
            productGrid.appendChild(card);
        });

        // ==============================
        // UPDATE RESULTS COUNT
        // ==============================

        if (resultsCount) {
            resultsCount.textContent =
                "Showing " + visibleProducts.length +
                " of " + productCards.length + " products";
        }

        // ==============================
        // EMPTY MESSAGE
        // ==============================

        if (emptyState) {
            emptyState.style.display =
                visibleProducts.length === 0 ? "block" : "none";
        }
    }

    // ==============================
    // CATEGORY BUTTONS
    // ==============================

    categoryButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            categoryButtons.forEach(function (btn) {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            activeCategory = (
                button.dataset.category ||
                button.textContent.trim()
            ).toLowerCase();

            filterProducts();

        });

    });

    // ==============================
    // SEARCH
    // ==============================

    if (searchInput) {

        searchInput.addEventListener("input", function () {

            searchValue = searchInput.value
                .trim()
                .toLowerCase();

            filterProducts();

        });

    }

    // ==============================
    // PRICE RANGE
    // ==============================

    if (priceRange) {

        maxPrice = Number(priceRange.value);

        if (maxPriceLabel) {
            maxPriceLabel.textContent = "$" + maxPrice;
        }

        priceRange.addEventListener("input", function () {

            maxPrice = Number(priceRange.value);

            if (maxPriceLabel) {
                maxPriceLabel.textContent = "$" + maxPrice;
            }

            filterProducts();

        });

    }

    // ==============================
    // SORT
    // ==============================

    if (sortSelect) {

        sortSelect.addEventListener("change", function () {
            filterProducts();
        });

    }

    // ==============================
    // ADD TO CART
    // ==============================

    productGrid.addEventListener("click", function (event) {

        const button = event.target.closest(".add-cart");

        if (!button) return;

        const productCard = button.closest(".product-card");

        if (!productCard) return;

        const productName =
            productCard.dataset.name || "Product";

        showToast(productName + " added to cart!");

    });

    // ==============================
    // OPEN CATEGORY FROM URL
    // Example: shop.html?category=watches
    // ==============================

    const urlParams = new URLSearchParams(window.location.search);

    const requestedCategory = (
        urlParams.get("category") || "all"
    ).toLowerCase();

    const categoryExists = Array.from(categoryButtons).some(
        function (button) {
            const category = (
                button.dataset.category ||
                button.textContent.trim()
            ).toLowerCase();

            return category === requestedCategory;
        }
    );

    if (categoryExists) {

        activeCategory = requestedCategory;

        categoryButtons.forEach(function (button) {

            const category = (
                button.dataset.category ||
                button.textContent.trim()
            ).toLowerCase();

            button.classList.toggle(
                "active",
                category === requestedCategory
            );

        });

    }

    // ==============================
    // INITIAL DISPLAY
    // ==============================

    filterProducts();

});
