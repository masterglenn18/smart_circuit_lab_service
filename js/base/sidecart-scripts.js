const $container = $("#cartItems");
const $subtotal = $("#cart-subtotal");
const $cartFooter = $(".cart-footer");
let cartData = null;

function loadSidecart() {
    const userId = getUserIdByDecodedTokenOrLocalStorage();
    fetchShoppingCart(userId)
        .then((cart) => {
            const parsedBody = JSON.parse(cart.body);
            cartData = CustomerPayloadDto.fromJSON(parsedBody);
            renderCart();
        })
        .catch((err) => {
            showEmptyCart();
        });
}

function renderCart() {
    $container.empty();

    const itemCount = cartData?.orderItems?.length || 0;
    $(".cart-header-title").text(`Your cart (${itemCount})`);

    if (!cartData?.orderItems?.length) {
        showEmptyCart();
        return;
    }

    $cartFooter.show();

    let subtotal = 0;

    cartData.orderItems.forEach((item, index) => {
        const colors = Object.keys(item.images);
        const selectedColor = (item.color || colors[0]).toLowerCase();
        const imageSrc = item.images[selectedColor][0];

        const minusButton =
            item.quantity === 1
                ? `<button class="qty-btn minus trash-btn"><i class="fas fa-trash"></i></button>`
                : `<button class="qty-btn minus">−</button>`;

        const selectedSize = item.size.toLowerCase();
        const basePrice = item.prices[selectedSize] || item.price;
        const salePrice = item.isSale
            ? item.salePrice[selectedSize] || basePrice
            : null;

        let priceHTML;
        let priceForSubtotal;

        if (salePrice !== null && salePrice < basePrice) {
            priceForSubtotal = salePrice * item.quantity;
            priceHTML = `<span class="price">₱${salePrice * item.quantity} <span class="base-price">₱${basePrice}</span></span>`;
        } else {
            priceForSubtotal = basePrice * item.quantity;
            priceHTML = `<span class="price">₱${priceForSubtotal}</span>`;
        }

        subtotal += priceForSubtotal;

        const html = `
            <div class="cart-item" data-index="${index}">
                <img src="${imageSrc}" class="product-image">
                <div class="item-details">
                    <h5 class="sidecart-product-title">${item.title}</h5>
                    <div class="product-options">
                        <label>
                            Size:
                            <select class="product-sizes">
                                ${item.sizes.map((s) => `<option value="${s}" ${s.toLowerCase() === item.size.toLowerCase() ? "selected" : ""}>${s}</option>`).join("")}
                            </select>
                        </label>
                        <label>
                            Color:
                            <select class="product-color">
                                ${colors.map((c) => {
                                const display =
                                    c.charAt(0).toUpperCase() +
                                    c.slice(1).toLowerCase();
                                    return `<option value="${c}" ${c === selectedColor ? "selected" : ""}>${display}</option>`;
                                }).join("")}
                            </select>
                        </label>
                    </div>
                    <div class="item-actions">
                        <div class="qty">
                            ${minusButton}
                            <input type="number" min="1" value="${item.quantity}" class="qty-input">
                            <button class="qty-btn plus">+</button>
                        </div>
                        ${priceHTML}
                    </div>
                </div>
            </div>
        `;

        $container.append(html);
    });

    if (itemCount > 0) {
        const rewardStepperHtml = `
            <div id="reward-bar" class="wizz-rewardbar-container">
                <div class="reward-inner-container">
                    <p class="reward-message">
                        Your cart total 
                        <span class="reward-subtotal">₱${formatCurrency(subtotal)}</span>
                        gets Free Shipping!
                    </p>

                    <!-- Stepper --> 
                    <div class="reward-stepper"> 
                        <!-- Line --> 
                        <div class="reward-line"></div> 
                        <!-- Circle with car icon --> 
                        <div class="reward-circle-wrapper"> 
                            <div class="reward-circle"> 
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="#fff" class="reward-car-icon"> <path fill-rule="evenodd" clip-rule="evenodd" d="M4 5.25C4 4.83579 4.33579 4.5 4.75 4.5H11.7414C12.9692 4.5 14.0483 5.31394 14.3856 6.49452L14.8125 7.98862C14.837 8.07452 14.9055 8.1408 14.9922 8.16247L16.6744 8.58303C17.4535 8.77779 18 9.47776 18 10.2808V11.5C18 12.2108 17.5763 12.8226 16.9676 13.0966C16.9889 13.2279 17 13.3627 17 13.5C17 14.8807 15.8807 16 14.5 16C13.1193 16 12 14.8807 12 13.5C12 13.4156 12.0042 13.3322 12.0123 13.25H8.98766C8.99582 13.3322 9 13.4156 9 13.5C9 14.8807 7.88071 16 6.5 16C5.11929 16 4 14.8807 4 13.5C4 13.1444 4.07422 12.8062 4.20802 12.5H3.75C3.33579 12.5 3 12.1642 3 11.75C3 11.3358 3.33579 11 3.75 11H6.25C6.27988 11 6.30935 11.0017 6.33831 11.0051C6.39177 11.0017 6.44568 11 6.5 11C7.19935 11 7.83163 11.2872 8.28536 11.75H12.7146C13.1684 11.2872 13.8007 11 14.5 11C15.1982 11 15.8296 11.2863 16.2832 11.7478C16.4056 11.7316 16.5 11.6268 16.5 11.5V10.2808C16.5 10.1661 16.4219 10.0661 16.3106 10.0382L14.6284 9.61769C14.0217 9.466 13.542 9.00205 13.3702 8.4007L12.9433 6.9066C12.79 6.36997 12.2995 6 11.7414 6H4.75C4.33579 6 4 5.66421 4 5.25ZM6.5 14.5C7.05228 14.5 7.5 14.0523 7.5 13.5C7.5 12.9477 7.05228 12.5 6.5 12.5C5.94772 12.5 5.5 12.9477 5.5 13.5C5.5 14.0523 5.94772 14.5 6.5 14.5ZM14.5 14.5C15.0523 14.5 15.5 14.0523 15.5 13.5C15.5 12.9477 15.0523 12.5 14.5 12.5C13.9477 12.5 13.5 12.9477 13.5 13.5C13.5 14.0523 13.9477 14.5 14.5 14.5Z"></path> </svg> 
                            </div> 
                            <span class="reward-label">
                                <span>Free</span>
                                <span>Shipping</span> 
                            </span> 
                        </div> 
                    </div>
                </div>
            </div>
        `;

        $("#reward-bar").remove();
        $(".cart-header").after(rewardStepperHtml);
    }

    $cartFooter
        .html(
            `
        <div class="subtotal">
            <span style="font-size: 15px;">Subtotal</span>
            <strong id="cart-subtotal">₱${subtotal.toFixed(2)}</strong>
        </div>
        <button class="btn btn-secondary d-flex justify-content-center align-items-center mt-2 mb-2" id="checkout-btn">
            <i class="far fa-credit-card mr-1" style="font-size:14px"></i> &nbsp;Check out
        </button>
    `,
        )
        .show();

    updateSubtotal();
}

function showEmptyCart() {
    $container.empty();
    $container.append(`
        <div class="cart-empty text-center" style="padding: 40px 20px;">
            <h4 style="font-weight: bold; color: rgb(48, 48, 48);">Your cart is empty</h4>
            <p style="font-size: 12px; color: rgb(48, 48, 48);">Start shopping to fill your cart with great finds.</p>
            <a href="/telatak/shop/home" class="btn btn-secondary d-flex justify-content-center align-items-center mt-2 mb-2" id="homepage-btn">Go to Homepage</a>
        </div>
    `);
    $subtotal.text(`₱0`);
    $cartFooter.hide();

    $("#reward-bar").remove();

    // Add "Continue Shopping" text centered in the footer
    $cartFooter
        .html(
            `
        <div style="width: 100%; text-align: center; padding: 10px 0;">
            <p href="/telatak/shop/home" style="color: #303030; font-weight: bold; font-size: 12px;">Continue Shopping</p>
        </div>
    `,
        )
        .show();
}

$(document).on(
    "click",
    "#homepage-btn",
    () => (window.location.href = "/telatak/shop/home"),
);

function updateSubtotal() {
    let subtotal = 0;

    cartData.orderItems.forEach((item) => {
        const selectedSize = item.size.toLowerCase();
        const basePrice = item.prices[selectedSize] || item.price || 0;
        const salePrice = item.isSale
            ? item.salePrice[selectedSize] || basePrice
            : null;

        const finalPrice = salePrice !== null && salePrice < basePrice
            ? salePrice
            : basePrice;

        subtotal += finalPrice * item.quantity;
    });

    const formattedSubtotal = formatCurrency(subtotal);

    $("#cart-subtotal").text(`₱${formattedSubtotal}`);
    $(".reward-subtotal").text(`₱${formattedSubtotal}`);
    $("#checkout-btn").html(
        `<i class="far fa-credit-card mr-1" style="font-size:14px"></i> &nbsp;Checkout - ₱${formattedSubtotal}`
    );
}

function formatCurrency(value) {
    return value.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

$(document).ready(function () {
    const $sidebar = $('.mobile-sidenav');
    const $cart = $('.shopping-cart-panel');
    const $mobileCartButton = $('#mobileCartButton');
    const $desktopCartButton = $('#desktopCartButton');
    const $burgerButton = $('#burgerToggle');

    $mobileCartButton.on('click', function() {

        if ($sidebar.hasClass('show')) {
            $sidebar.removeClass('show');
            $('body').removeClass('sidenav-open');
        }

        $cart.toggleClass('show');
        $burgerButton.removeClass('open');
    });

    $desktopCartButton.on('click', function() {
        if ($sidebar.hasClass('show')) {
            $sidebar.removeClass('show');
            $('body').removeClass('sidenav-open');
        }

        $cart.toggleClass('show');
        $burgerButton.removeClass('open');
    });

    window.toggleCart = function () {
        const $cart = $("#cartSidebar");
        const $overlay = $("#cartOverlay");
        const isOpening = !$cart.hasClass("active");

        $cart.toggleClass("active");
        $overlay.toggleClass("active");
        $("body").toggleClass("cart-open", isOpening);
    };

    $("#cartOverlay").on("click", toggleCart);
    loadSidecart();

    $(document).on("click", ".qty-btn.minus", function () {
        const $item = $(this).closest(".cart-item");
        const index = $item.data("index");
        const $input = $item.find(".qty-input");

        let qty = parseInt($input.val());

        if (qty > 1) {
            qty--;
            $input.val(qty);

            if (qty === 1) {
                $(this).html('<i class="fas fa-trash"></i>').addClass("trash-btn");
            }

            updateItem(index, { quantity: qty });
            $item
                .find(".price")
                .replaceWith(getPriceHTML(cartData.orderItems[index], qty));
        } else if (qty === 1) {

            cartData.orderItems.splice(index, 1);
            renderCart();
            addOrUpdateCart(cartData);
        }
    });

    $(document).on("click", ".qty-btn.plus", function () {
        const $item = $(this).closest(".cart-item");
        const index = $item.data("index");
        const $input = $item.find(".qty-input");

        let qty = parseInt($input.val()) + 1;
        $input.val(qty);

        const $minusBtn = $item.find(".qty-btn.minus");
        if ($minusBtn.hasClass("trash-btn")) {
            $minusBtn.removeClass("trash-btn").html("−");
        }

        updateItem(index, { quantity: qty });
        $item
            .find(".price")
            .replaceWith(getPriceHTML(cartData.orderItems[index], qty));
    });

    $(document).on("change", ".qty-input", function () {
        const $item = $(this).closest(".cart-item");
        const index = $item.data("index");

        let qty = Math.max(1, parseInt($(this).val()));
        $(this).val(qty);

        // Update minus button
        const $minusBtn = $item.find(".qty-btn.minus");
        if (qty === 1) {
            $minusBtn.addClass("trash-btn").html('<i class="fas fa-trash"></i>');
        } else {
            $minusBtn.removeClass("trash-btn").html("−");
        }

        updateItem(index, { quantity: qty });
        $item
            .find(".price")
            .replaceWith(getPriceHTML(cartData.orderItems[index], qty));
    });

    $(document).on("change", ".product-color", function () {
        const $item = $(this).closest(".cart-item");
        const index = $item.data("index");
        const color = $(this).val();

        const img = cartData.orderItems[index].images[color][0];
        $item.find(".product-image").attr("src", img);

        updateItem(index, { color });
    });

    $(document).on("change", ".product-sizes", function () {
        const index = $(this).closest(".cart-item").data("index");
        updateItem(index, { size: $(this).val() });
    });

    $(document).on("click", "#checkout-btn", function (e) {
        e.preventDefault();

        let userId = getUserIdByDecodedTokenOrLocalStorage();
        checkoutCart(userId, JSON.stringify({ orderItems: cartData.orderItems }));
    });

    function getPriceHTML(item, qty) {
        const selectedSize = item.size.toLowerCase();
        console.log(selectedSize);
        console.log(item.prices[selectedSize]);
        const basePrice = item.prices[selectedSize] || item.price;
        const salePrice = (item.isSale && item.salePrice && item.salePrice[selectedSize] > 0)
            ? item.salePrice[selectedSize]
            : null;

        if (salePrice !== null && salePrice < basePrice) {
            return `<span class="price">₱${salePrice * qty} <span class="base-price">₱${basePrice}</span></span>`;
        } else {
            return `<span class="price">₱${getItemPrice(item) * qty}</span>`;
        }
    }

    function getItemPrice(item) {
        const selectedSize = item.size.toLowerCase();

        // Ensure prices are numbers
        const basePrice =
            item.prices && item.prices[selectedSize] !== undefined
                ? Number(item.prices[selectedSize])
                : Number(item.price) || 0;

        // Only use salePrice if > 0
        if (item.isSale && item.salePrice && Number(item.salePrice[selectedSize]) > 0) {
            return Number(item.salePrice[selectedSize]);
        }

        return basePrice;
    }

    function updateItem(index, updates) {
        Object.assign(cartData.orderItems[index], updates);
        updateSubtotal();
        addOrUpdateCart(cartData);
    }

    function addOrUpdateCart(dto) {
        const userId = getUserIdByDecodedTokenOrLocalStorage();
        addOrUpdateShoppingCart(userId, dto.toJSON());
    }
});