/* =========================================================
   ADRIAN'S RESTAURANT - SCRIPT.JS
   jQuery & JavaScript Functionality
   ========================================================= */

$(function () {
  "use strict";

  // 1. MENU DATA
  const MENU_ITEMS = [
    { id: "m1", name: "Trufa Filet Mignon", category: "Meals", price: 850, desc: "Prime tenderloin steak served with truffle mash and red wine reduction.", image: "https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=600&q=80" },
    { id: "m2", name: "Pan-Seared Herb Salmon", category: "Meals", price: 680, desc: "Fresh Norwegian salmon fillet with lemon butter caper sauce and asparagus.", image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=600&q=80" },
    { id: "m3", name: "Adrian's Signature Wagyu Burger", category: "Burgers", price: 450, desc: "Double wagyu patty, melted gruyere, crispy bacon, and truffle mayo on a brioche bun.", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80" },
    { id: "m4", name: "Crispy Chicken Deluxe Burger", category: "Burgers", price: 380, desc: "Buttermilk fried chicken breast, spicy slaw, and pickles with garlic aioli.", image: "https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?auto=format&fit=crop&w=600&q=80" },
    { id: "m5", name: "Truffle Quattro Formaggi Pizza", category: "Pizza", price: 590, desc: "Wood-fired artisanal crust topped with four cheeses, honey drizzle, and black truffle.", image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80" },
    { id: "m6", name: "Classic Pepperoni Supreme", category: "Pizza", price: 520, desc: "Rich San Marzano tomato sauce, fresh mozzarella, and premium spicy pepperoni.", image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80" },
    { id: "m7", name: "Creamy Carbonara Pasta", category: "Pasta", price: 420, desc: "Authentic Roman style with pancetta, pecorino romano, egg yolk, and cracked pepper.", image: "https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=600&q=80" },
    { id: "m8", name: "Seafood Arrabbiata Linguine", category: "Pasta", price: 490, desc: "Shrimp, mussels, and squid tossed in a spicy garlic tomato herb sauce.", image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80" },
    { id: "m9", name: "Molten Lava Chocolate Cake", category: "Desserts", price: 260, desc: "Warm dark chocolate cake with a gooey center, served with vanilla bean gelato.", image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80" },
    { id: "m10", name: "Classic New York Cheesecake", category: "Desserts", price: 240, desc: "Rich, velvety smooth cheesecake with a graham crust and fresh berry compote.", image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=600&q=80" },
    { id: "m11", name: "Artisanal Iced Caramel Macchiato", category: "Drinks", price: 180, desc: "Double espresso layered over cold milk and house-made salted caramel syrup.", image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80" },
    { id: "m12", name: "Fresh Calamansi Mint Cooler", category: "Drinks", price: 150, desc: "Refreshing local citrus juice infused with garden fresh mint and honey.", image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80" }
  ];

  // STORAGE KEYS
  const CART_KEY = "adrians_restaurant_cart";
  const RESERVATIONS_KEY = "adrians_restaurant_reservations";
  const ORDERS_KEY = "adrians_restaurant_orders";
  const USERS_KEY = "adrians_restaurant_users";
  const CURRENT_USER_KEY = "adrians_restaurant_current_user";

  function loadStorageArray(key) {
    try {
      const data = localStorage.getItem(key);
      const parsed = data ? JSON.parse(data) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveStorageArray(key, list) {
    localStorage.setItem(key, JSON.stringify(list));
  }

  let cart = loadStorageArray(CART_KEY);

  function saveCart() {
    saveStorageArray(CART_KEY, cart);
    updateCartUI();
  }

  function formatCurrency(amount) {
    return "₱" + Number(amount).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function showToast(message) {
    const $toast = $(`<div class="toast">${message}</div>`);
    $("#toastContainer").append($toast);
    $toast.hide().fadeIn(200);
    setTimeout(() => {
      $toast.fadeOut(300, function () { $(this).remove(); });
    }, 3000);
  }

  // 2. NAVIGATION & MOBILE TOGGLE
  $("#mobileNavToggle").on("click", function () {
    $("#primaryNav").toggleClass("open");
  });

  $(".nav-link").on("click", function () {
    $("#primaryNav").removeClass("open");
    $(".nav-link").removeClass("active");
    $(this).addClass("active");
  });

  // 3. RENDER MENU CATALOG
  let activeCategory = "All";

  function renderMenu() {
    const query = ($("#menuSearchInput").val() || "").trim().toLowerCase();
    const $grid = $("#menuGrid").empty();

    const filtered = MENU_ITEMS.filter(item => {
      const matchCat = activeCategory === "All" || item.category === activeCategory;
      const matchQuery = item.name.toLowerCase().includes(query) || item.desc.toLowerCase().includes(query);
      return matchCat && matchQuery;
    });

    if (filtered.length === 0) {
      $grid.html(`<p class="text-muted text-center" style="grid-column: 1/-1; padding: 2rem;">No dishes found matching your criteria.</p>`);
      return;
    }

    filtered.forEach(item => {
      $grid.append(`
        <div class="menu-card">
          <img src="${item.image}" alt="${item.name}" class="menu-img" loading="lazy" />
          <div class="menu-body">
            <span class="menu-cat">${item.category}</span>
            <h4>${item.name}</h4>
            <p>${item.desc}</p>
          </div>
          <div class="menu-footer">
            <span class="price">${formatCurrency(item.price)}</span>
            <button type="button" class="btn btn-gold btn-sm add-to-cart-btn" data-id="${item.id}">+ Add</button>
          </div>
        </div>
      `);
    });
  }

  $(".tab-btn").on("click", function () {
    $(".tab-btn").removeClass("active");
    $(this).addClass("active");
    activeCategory = $(this).data("category");
    renderMenu();
  });

  $("#menuSearchInput").on("input", renderMenu);

  // 4. CART INTERACTIONS
  $(document).on("click", ".add-to-cart-btn", function () {
    const id = $(this).data("id");
    const item = MENU_ITEMS.find(m => m.id === id);
    if (!item) return;

    const existing = cart.find(c => c.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: item.id, name: item.name, price: item.price, qty: 1 });
    }

    saveCart();
    showToast(`Added ${item.name} to cart.`);
  });

  function updateCartUI() {
    const totalCount = cart.reduce((sum, i) => sum + i.qty, 0);
    const subtotal = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
    const tax = subtotal * 0.12;
    const grandTotal = subtotal + tax;

    $("#cartBadge").text(totalCount);
    $("#cartSubtotal").text(formatCurrency(subtotal));
    $("#cartTax").text(formatCurrency(tax));
    $("#cartGrandTotal").text(formatCurrency(grandTotal));

    const $container = $("#cartItemsContainer").empty();
    if (cart.length === 0) {
      $container.html(`<p class="text-muted">Your cart is currently empty. Browse the menu above and add items!</p>`);
      return;
    }

    cart.forEach(item => {
      $container.append(`
        <div class="cart-item-row">
          <div>
            <strong>${item.name}</strong><br/>
            <small class="text-muted">${formatCurrency(item.price)} &times; ${item.qty}</small>
          </div>
          <div class="cart-controls">
            <button type="button" class="qty-btn dec-qty" data-id="${item.id}">-</button>
            <span>${item.qty}</span>
            <button type="button" class="qty-btn inc-qty" data-id="${item.id}">+</button>
            <button type="button" class="qty-btn remove-item" data-id="${item.id}" title="Remove">&times;</button>
          </div>
        </div>
      `);
    });
  }

  $(document).on("click", ".inc-qty", function () {
    const id = $(this).data("id");
    const item = cart.find(c => c.id === id);
    if (item) {
      item.qty += 1;
      saveCart();
    }
  });

  $(document).on("click", ".dec-qty", function () {
    const id = $(this).data("id");
    const item = cart.find(c => c.id === id);
    if (item) {
      item.qty -= 1;
      if (item.qty <= 0) {
        cart = cart.filter(c => c.id !== id);
      }
      saveCart();
    }
  });

  $(document).on("click", ".remove-item", function () {
    const id = $(this).data("id");
    cart = cart.filter(c => c.id !== id);
    saveCart();
    showToast("Item removed from cart.");
  });

  $("#checkoutBtn").on("click", function () {
    if (cart.length === 0) {
      showToast("Your cart is empty!");
      return;
    }
    $("html, body").animate({ scrollTop: $("#checkoutForm").offset().top - 100 }, 300);
  });

  // 5. CHECKOUT, SAVE ORDER & RECEIPT GENERATION
  $("#checkoutForm").on("submit", function (e) {
    e.preventDefault();
    $(".error-msg").text("");
    $("input, textarea, select").removeClass("invalid");

    let isValid = true;
    const name = ($("#orderName").val() || "").trim();
    const phone = ($("#orderPhone").val() || "").trim();
    const address = ($("#orderAddress").val() || "").trim();
    const payment = $("#orderPayment").val() || "Cash on Delivery";

    if (name.length < 2) {
      $("#orderName").addClass("invalid");
      $("#err-orderName").text("Please enter a valid full name.");
      isValid = false;
    }

    const phoneRegex = /^(09|\+639)\d{9}$/;
    if (!phoneRegex.test(phone.replace(/\s+/g, ""))) {
      $("#orderPhone").addClass("invalid");
      $("#err-orderPhone").text("Enter valid PH mobile number (e.g. 09171234567).");
      isValid = false;
    }

    if (address.length < 5) {
      $("#orderAddress").addClass("invalid");
      $("#err-orderAddress").text("Please provide a complete delivery address.");
      isValid = false;
    }

    if (cart.length === 0) {
      showToast("Cannot checkout with an empty cart!");
      isValid = false;
    }

    if (!isValid) return;

    const subtotal = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
    const tax = subtotal * 0.12;
    const total = subtotal + tax;
    const refId = "ADR-" + Math.floor(100000 + Math.random() * 900000);

    const orders = loadStorageArray(ORDERS_KEY);
    orders.unshift({
      id: refId,
      name: name,
      phone: phone,
      address: address,
      payment: payment,
      items: cart.map(i => ({ id: i.id, name: i.name, qty: i.qty, price: i.price })),
      totalAmount: total,
      totalFormatted: formatCurrency(total),
      createdAt: new Date().toLocaleString("en-PH")
    });
    saveStorageArray(ORDERS_KEY, orders);
    renderAdminData();

    const itemsHtml = cart.map(i => `<li>${i.name} (${i.qty}x) - ${formatCurrency(i.price * i.qty)}</li>`).join("");

    const receiptHtml = `
      <h4>Order Receipt #${refId}</h4>
      <p><strong>Customer:</strong> ${name}</p>
      <p><strong>Phone:</strong> ${phone}</p>
      <p><strong>Payment:</strong> ${payment}</p>
      <p><strong>Address:</strong> ${address}</p>
      <hr style="border-color: var(--border); margin: 0.5rem 0;" />
      <ul style="padding-left: 1.2rem; margin-bottom: 0.5rem;">${itemsHtml}</ul>
      <p><strong>Total Paid: ${formatCurrency(total)}</strong> (Incl. VAT)</p>
      <p style="color: var(--gold); font-size: 0.8rem; margin-top: 0.5rem;">Status: Order Confirmed &amp; Preparing!</p>
    `;

    $("#receiptOutputBox").html(receiptHtml).removeClass("hidden");
    showToast("Order placed successfully!");

    cart = [];
    saveCart();
    this.reset();
    prefillCustomerForms();
  });

  // 6. RESERVATION VALIDATION & SAVE
  $("#resDate").attr("min", new Date().toISOString().split("T")[0]);

  $("#reservationForm").on("submit", function (e) {
    e.preventDefault();
    $(".error-msg").text("");
    $("input, select, textarea").removeClass("invalid");

    let isValid = true;
    const name = ($("#resName").val() || "").trim();
    const phone = ($("#resPhone").val() || "").trim();
    const date = $("#resDate").val();
    const time = $("#resTime").val();
    const guests = $("#resGuests").val();
    const notes = ($("#resNotes").val() || "").trim();

    if (name.length < 2) {
      $("#resName").addClass("invalid");
      $("#err-resName").text("Please enter your name.");
      isValid = false;
    }

    const phoneRegex = /^(09|\+639)\d{9}$/;
    if (!phoneRegex.test(phone.replace(/\s+/g, ""))) {
      $("#resPhone").addClass("invalid");
      $("#err-resPhone").text("Enter valid PH mobile number.");
      isValid = false;
    }

    if (!date) {
      $("#resDate").addClass("invalid");
      $("#err-resDate").text("Please select a reservation date.");
      isValid = false;
    }

    if (!time) {
      $("#resTime").addClass("invalid");
      $("#err-resTime").text("Please select a time slot.");
      isValid = false;
    }

    if (!guests || Number(guests) < 1) {
      $("#resGuests").addClass("invalid");
      $("#err-resGuests").text("Enter at least 1 guest.");
      isValid = false;
    }

    if (!isValid) return;

    const reservations = loadStorageArray(RESERVATIONS_KEY);
    reservations.unshift({
      id: "RES-" + Math.floor(100000 + Math.random() * 900000),
      name: name,
      phone: phone,
      date: date,
      time: time,
      guests: Number(guests),
      notes: notes,
      createdAt: new Date().toLocaleString("en-PH")
    });
    saveStorageArray(RESERVATIONS_KEY, reservations);
    renderAdminData();

    $("#resSuccessMsg")
      .text(`Table successfully reserved for ${name} on ${date} at ${time} (${guests} guests)!`)
      .removeClass("hidden");

    showToast("Reservation confirmed!");
    this.reset();
    $("#resGuests").val(2);
    prefillCustomerForms();
  });

  // 7. ADMIN LOGIN & DASHBOARD
  const ADMIN_USER = "admin";
  const ADMIN_PASS = "adrian123";

  function renderAdminData() {
    const reservations = loadStorageArray(RESERVATIONS_KEY);
    const orders = loadStorageArray(ORDERS_KEY);

    const $resBody = $("#adminReservationsBody");
    if ($resBody.length) {
      if (reservations.length === 0) {
        $resBody.html('<tr><td colspan="5" class="text-muted">No reservations yet.</td></tr>');
      } else {
        $resBody.html(
          reservations.map(r => `
            <tr>
              <td>${r.name || "-"}</td>
              <td>${r.phone || "-"}</td>
              <td>${r.date || "-"} ${r.time ? "• " + r.time : ""}</td>
              <td>${r.guests || "-"}</td>
              <td>${r.notes || "-"}</td>
            </tr>
          `).join("")
        );
      }
    }

    const $ordBody = $("#adminOrdersBody");
    if ($ordBody.length) {
      if (orders.length === 0) {
        $ordBody.html('<tr><td colspan="4" class="text-muted">No orders yet.</td></tr>');
      } else {
        $ordBody.html(
          orders.map(o => `
            <tr>
              <td>${o.id || "-"}</td>
              <td>${o.name || "-"}</td>
              <td>${o.payment || "-"}</td>
              <td>${o.totalFormatted || formatCurrency(o.totalAmount || 0)}</td>
            </tr>
          `).join("")
        );
      }
    }
  }

  function syncAdminUI() {
    const isLoggedIn = sessionStorage.getItem("adrian_admin_auth") === "true";
    if (isLoggedIn) {
      $("#admin").removeClass("hidden");
      $("#adminNavBtn").text("Admin Panel");
      renderAdminData();
    } else {
      $("#admin").addClass("hidden");
      $("#adminNavBtn").text("Admin Login");
    }
  }

  $("#adminNavBtn").on("click", function (e) {
    if (sessionStorage.getItem("adrian_admin_auth") === "true") {
      renderAdminData();
      return;
    }
    e.preventDefault();
    $("#err-adminUsername, #err-adminPassword").text("");
    $("#adminLoginModal").removeClass("hidden");
    $("#adminUsername").trigger("focus");
  });

  $("#closeAdminModal").on("click", function () {
    $("#adminLoginModal").addClass("hidden");
  });

  $("#adminLoginModal").on("click", function (e) {
    if (e.target === this) {
      $(this).addClass("hidden");
    }
  });

  $("#adminLoginForm").on("submit", function (e) {
    e.preventDefault();
    const username = ($("#adminUsername").val() || "").trim();
    const password = $("#adminPassword").val() || "";

    $("#err-adminUsername, #err-adminPassword").text("");

    if (!username) {
      $("#err-adminUsername").text("Username is required.");
      return;
    }
    if (!password) {
      $("#err-adminPassword").text("Password is required.");
      return;
    }

    if (username === ADMIN_USER && password === ADMIN_PASS) {
      sessionStorage.setItem("adrian_admin_auth", "true");
      $("#adminLoginModal").addClass("hidden");
      this.reset();
      syncAdminUI();
      $("html, body").animate({ scrollTop: $("#admin").offset().top - 70 }, 400);
    } else {
      $("#err-adminPassword").text("Invalid admin username or password.");
    }
  });

  $("#adminLogoutBtn").on("click", function () {
    sessionStorage.removeItem("adrian_admin_auth");
    syncAdminUI();
    $("html, body").animate({ scrollTop: $("#home").offset().top }, 400);
  });

  // 8. CUSTOMER LOGIN & CREATE ACCOUNT
  function getCurrentUser() {
    try {
      const raw = localStorage.getItem(CURRENT_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setCurrentUser(user) {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
    syncCustomerUI();
  }

  function switchAuthMode(mode) {
    const user = getCurrentUser();
    $("#err-loginEmail, #err-loginPassword, #err-signupName, #err-signupEmail, #err-signupPhone, #err-signupPassword").text("");

    if (user && mode === "profile") {
      $("#customerAuthTitle").text("My Account");
      $("#tabCustomerLogin, #tabCustomerSignup, #customerLoginForm, #customerSignupForm").addClass("hidden");
      $("#customerProfileBox").removeClass("hidden");
      $("#profileName").text(user.name);
      $("#profileEmail").text(user.email);
      $("#profilePhone").text(user.phone);
      return;
    }

    $("#customerProfileBox").addClass("hidden");
    $("#tabCustomerLogin, #tabCustomerSignup").removeClass("hidden");

    if (mode === "signup") {
      $("#customerAuthTitle").text("Create Account");
      $("#tabCustomerSignup").removeClass("btn-outline-gold").addClass("btn-gold");
      $("#tabCustomerLogin").removeClass("btn-gold").addClass("btn-outline-gold");
      $("#customerLoginForm").addClass("hidden");
      $("#customerSignupForm").removeClass("hidden");
      $("#signupName").trigger("focus");
    } else {
      $("#customerAuthTitle").text("Customer Login");
      $("#tabCustomerLogin").removeClass("btn-outline-gold").addClass("btn-gold");
      $("#tabCustomerSignup").removeClass("btn-gold").addClass("btn-outline-gold");
      $("#customerSignupForm").addClass("hidden");
      $("#customerLoginForm").removeClass("hidden");
      $("#loginEmail").trigger("focus");
    }
  }

  function prefillCustomerForms() {
    const user = getCurrentUser();
    if (!user) return;
    if (!$("#orderName").val()) $("#orderName").val(user.name);
    if (!$("#orderPhone").val()) $("#orderPhone").val(user.phone);
    if (!$("#resName").val()) $("#resName").val(user.name);
    if (!$("#resPhone").val()) $("#resPhone").val(user.phone);
  }

  function syncCustomerUI() {
    const user = getCurrentUser();
    if (user) {
      const firstName = user.name.split(" ")[0];
      $("#accountNavBtn").text(`Hi, ${firstName}`);
      prefillCustomerForms();
    } else {
      $("#accountNavBtn").text("Sign In / Sign Up");
    }
  }

  $(document).on("click", "#accountNavBtn", function (e) {
    e.preventDefault();
    const user = getCurrentUser();
    $("#customerAuthModal").removeClass("hidden");
    switchAuthMode(user ? "profile" : "login");
  });

  $(document).on("click", "#tabCustomerLogin", function () {
    switchAuthMode("login");
  });

  $(document).on("click", "#tabCustomerSignup", function () {
    switchAuthMode("signup");
  });

  $(document).on("click", "#closeCustomerModal", function () {
    $("#customerAuthModal").addClass("hidden");
  });

  $(document).on("click", "#customerAuthModal", function (e) {
    if (e.target === this) {
      $(this).addClass("hidden");
    }
  });

  $(document).on("submit", "#customerSignupForm", function (e) {
    e.preventDefault();
    $("#err-signupName, #err-signupEmail, #err-signupPhone, #err-signupPassword").text("");

    const name = ($("#signupName").val() || "").trim();
    const email = ($("#signupEmail").val() || "").trim().toLowerCase();
    const phone = ($("#signupPhone").val() || "").trim().replace(/\s+/g, "");
    const password = $("#signupPassword").val() || "";

    let valid = true;
    if (name.length < 2) {
      $("#err-signupName").text("Please enter your full name.");
      valid = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      $("#err-signupEmail").text("Please enter a valid email address.");
      valid = false;
    }
    if (!/^(09|\+639)\d{9}$/.test(phone)) {
      $("#err-signupPhone").text("Enter valid PH mobile number (e.g. 09171234567).");
      valid = false;
    }
    if (password.length < 6) {
      $("#err-signupPassword").text("Password must be at least 6 characters.");
      valid = false;
    }
    if (!valid) return;

    const users = loadStorageArray(USERS_KEY);
    const exists = users.some(u => u.email === email || u.phone === phone);
    if (exists) {
      $("#err-signupEmail").text("An account with this email or phone already exists.");
      return;
    }

    const newUser = {
      id: "USR-" + Math.floor(100000 + Math.random() * 900000),
      name,
      email,
      phone,
      password
    };

    users.push(newUser);
    saveStorageArray(USERS_KEY, users);
    setCurrentUser({ id: newUser.id, name: newUser.name, email: newUser.email, phone: newUser.phone });

    this.reset();
    $("#customerAuthModal").addClass("hidden");
    showToast(`Welcome to Adrian's, ${newUser.name}!`);
  });

  $(document).on("submit", "#customerLoginForm", function (e) {
    e.preventDefault();
    $("#err-loginEmail, #err-loginPassword").text("");

    const identifier = ($("#loginEmail").val() || "").trim().toLowerCase();
    const password = $("#loginPassword").val() || "";

    if (!identifier) {
      $("#err-loginEmail").text("Please enter your email or mobile number.");
      return;
    }
    if (!password) {
      $("#err-loginPassword").text("Please enter your password.");
      return;
    }

    const users = loadStorageArray(USERS_KEY);
    const matched = users.find(
      u => (u.email === identifier || u.phone === identifier) && u.password === password
    );

    if (!matched) {
      $("#err-loginPassword").text("Invalid credentials. Please try again or create an account.");
      return;
    }

    setCurrentUser({ id: matched.id, name: matched.name, email: matched.email, phone: matched.phone });
    this.reset();
    $("#customerAuthModal").addClass("hidden");
    showToast(`Signed in as ${matched.name}`);
  });

  $(document).on("click", "#customerLogoutBtn", function () {
    setCurrentUser(null);
    $("#customerAuthModal").addClass("hidden");
    showToast("You have been logged out.");
  });

  // INITIALIZE ALL
  renderMenu();
  updateCartUI();
  syncAdminUI();
  syncCustomerUI();
});