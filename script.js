const WHATSAPP_NUMBER = "254710914462";

const menuItems = [
  {
    id: 1,
    name: "Classic Milk Tea",
    category: "Boba",
    price: 350,
    icon: "🧋",
    description:
      "Creamy milk tea served with chewy tapioca pearls."
  },
  {
    id: 2,
    name: "Brown Sugar Boba",
    category: "Boba",
    price: 420,
    icon: "🧋",
    description:
      "Rich brown sugar syrup, milk and boba pearls."
  },
  {
    id: 3,
    name: "Passion Fruit Tea",
    category: "Fruit Tea",
    price: 380,
    icon: "🍹",
    description:
      "Refreshing passion fruit tea with a tropical finish."
  },
  {
    id: 4,
    name: "Mango Fruit Tea",
    category: "Fruit Tea",
    price: 380,
    icon: "🥭",
    description:
      "Sweet mango flavour served over chilled tea."
  },
  {
    id: 5,
    name: "Masala Chai",
    category: "Hot Drinks",
    price: 250,
    icon: "☕",
    description:
      "Warm Kenyan-style chai with aromatic spices."
  },
  {
    id: 6,
    name: "Cappuccino",
    category: "Hot Drinks",
    price: 300,
    icon: "☕",
    description:
      "Espresso topped with steamed and foamed milk."
  },
  {
    id: 7,
    name: "Chicken Wrap",
    category: "Food",
    price: 550,
    icon: "🌯",
    description:
      "A filling chicken wrap served with fresh accompaniments."
  },
  {
    id: 8,
    name: "Loaded Fries",
    category: "Food",
    price: 500,
    icon: "🍟",
    description:
      "Crispy fries finished with flavourful toppings."
  },
  {
    id: 9,
    name: "Ice Cream Cup",
    category: "Dessert",
    price: 300,
    icon: "🍨",
    description:
      "A chilled sweet treat for any time of day."
  }
];

let activeCategory = "All";

let cart =
  JSON.parse(localStorage.getItem("bobaCafeCart")) || [];

const menuGrid =
  document.getElementById("menuGrid");

const categoryFilters =
  document.getElementById("categoryFilters");

const cartDrawer =
  document.getElementById("cartDrawer");

const overlay =
  document.getElementById("overlay");

const cartItemsElement =
  document.getElementById("cartItems");

const cartCount =
  document.getElementById("cartCount");

const cartTotal =
  document.getElementById("cartTotal");

function formatMoney(value) {
  return KSh ${value.toLocaleString("en-KE")};
}

function renderFilters() {
  const categories = [
    "All",
    ...new Set(
      menuItems.map((item) => item.category)
    )
  ];

  categoryFilters.innerHTML = categories
    .map(
      (category) => `
        <button
          class="filter-button ${
            category === activeCategory ? "active" : ""
          }"
          data-category="${category}"
        >
          ${category}
        </button>
      `
    )
    .join("");

  const buttons =
    categoryFilters.querySelectorAll("button");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;

      renderFilters();
      renderMenu();
    });
  });
}

function renderMenu() {
  const visibleItems =
    activeCategory === "All"
      ? menuItems
      : menuItems.filter(
          (item) =>
            item.category === activeCategory
        );

  menuGrid.innerHTML = visibleItems
    .map(
      (item) => `
        <article class="menu-card">
          <div
            class="menu-icon"
            aria-hidden="true"
          >
            ${item.icon}
          </div>

          <h3>${item.name}</h3>

          <p>${item.description}</p>

          <div class="menu-card-footer">
            <strong>
              ${formatMoney(item.price)}
            </strong>

            <button
              class="add-button"
              data-id="${item.id}"
              aria-label="Add ${item.name} to cart"
            >
              +
            </button>
          </div>
        </article>
      `
    )
    .join("");

  const addButtons =
    menuGrid.querySelectorAll(".add-button");

  addButtons.forEach((button) => {
    button.addEventListener("click", () => {
      addToCart(Number(button.dataset.id));
    });
  });
}

function addToCart(id) {
  const existingItem =
    cart.find((item) => item.id === id);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: id,
      quantity: 1
    });
  }

  saveCart();
  openCart();
}

function updateQuantity(id, change) {
  const cartItem =
    cart.find((item) => item.id === id);

  if (!cartItem) {
    return;
  }

  cartItem.quantity += change;

  cart = cart.filter(
    (item) => item.quantity > 0
  );

  saveCart();
}

function saveCart() {
  localStorage.setItem(
    "bobaCafeCart",
    JSON.stringify(cart)
  );

  renderCart();
}

function renderCart() {
  const numberOfItems =
    cart.reduce(
      (total, item) =>
        total + item.quantity,
      0
    );

  cartCount.textContent = numberOfItems;

  if (cart.length === 0) {
    cartItemsElement.innerHTML = `
      <div class="empty-state">
        Your basket is empty.
        <br />
        Add something delicious from the menu.
      </div>
    `;

    cartTotal.textContent = formatMoney(0);

    return;
  }

  cartItemsElement.innerHTML = cart
    .map((cartEntry) => {
      const menuItem = menuItems.find(
        (item) => item.id === cartEntry.id
      );

      return `
        <div class="cart-item">
          <div>
            <strong>
              ${menuItem.name}
            </strong>

            <p>
              ${formatMoney(menuItem.price)} each
            </p>
          </div>

          <div>
            <strong>
              ${formatMoney(
                menuItem.price *
                  cartEntry.quantity
              )}
            </strong>

            <div class="qty-controls">
              <button
                data-id="${menuItem.id}"
                data-change="-1"
                aria-label="Reduce quantity"
              >
                −
              </button>

              <span>
                ${cartEntry.quantity}
              </span>

              <button
                data-id="${menuItem.id}"
                data-change="1"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  const quantityButtons =
    cartItemsElement.querySelectorAll(
      ".qty-controls button"
    );

  quantityButtons.forEach((button) => {
    button.addEventListener("click", () => {
      updateQuantity(
        Number(button.dataset.id),
        Number(button.dataset.change)
      );
    });
  });

  const totalPrice =
    cart.reduce((total, cartEntry) => {
      const menuItem = menuItems.find(
        (item) => item.id === cartEntry.id
      );

      return (
        total +
        menuItem.price *
          cartEntry.quantity
      );
    }, 0);

  cartTotal.textContent =
    formatMoney(totalPrice);
}

function openCart() {
  cartDrawer.classList.add("open");
  overlay.classList.add("show");
  document.body.classList.add("cart-open");

  cartDrawer.setAttribute(
    "aria-hidden",
    "false"
  );
}

function closeCart() {
  cartDrawer.classList.remove("open");
  overlay.classList.remove("show");
  document.body.classList.remove("cart-open");

  cartDrawer.setAttribute(
    "aria-hidden",
    "true"
  );
}

function checkoutOnWhatsApp() {
  if (cart.length === 0) {
    alert(
      "Please add at least one item to your basket."
    );

    return;
  }

  const orderLines =
    cart.map((cartEntry) => {
      const menuItem = menuItems.find(
        (item) => item.id === cartEntry.id
      );

      return (
        `• ${cartEntry.quantity} × ` +
        `${menuItem.name} — ` +
        `${formatMoney(
          menuItem.price *
            cartEntry.quantity
        )}`
      );
    });

  const totalPrice =
    cart.reduce((total, cartEntry) => {
      const menuItem = menuItems.find(
        (item) => item.id === cartEntry.id
      );

      return (
        total +
        menuItem.price *
          cartEntry.quantity
      );
    }, 0);

  const orderNote =
    document
      .getElementById("orderNote")
      .value.trim();

  const messageParts = [
    "Hello Boba Cafe KE!",
    "",
    "I would like to place the following order:",
    "",
    ...orderLines,
    "",
    Total: ${formatMoney(totalPrice)},
    orderNote
      ? Order note: ${orderNote}
      : "",
    "",
    "Please confirm availability, final price, payment and delivery or pickup details."
  ];

  const message =
    messageParts
      .filter(Boolean)
      .join("\n");

  const whatsappUrl =
    https://wa.me/${WHATSAPP_NUMBER} +
    ?text=${encodeURIComponent(message)};

  window.open(
    whatsappUrl,
    "_blank"
  );
}

document
  .getElementById("openCart")
  .addEventListener("click", openCart);

document
  .getElementById("closeCart")
  .addEventListener("click", closeCart);

overlay.addEventListener(
  "click",
  closeCart
);

document
  .getElementById("clearCart")
  .addEventListener("click", () => {
    cart = [];
    saveCart();
  });

document
  .getElementById("whatsappCheckout")
  .addEventListener(
    "click",
    checkoutOnWhatsApp
  );

const menuToggle =
  document.querySelector(".menu-toggle");

const navigation =
  document.querySelector(".nav-links");

menuToggle.addEventListener("click", () => {
  const navigationIsOpen =
    navigation.classList.toggle("open");

  menuToggle.setAttribute(
    "aria-expanded",
    String(navigationIsOpen)
  );
});

navigation
  .querySelectorAll("a")
  .forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("open");

      menuToggle.setAttribute(
        "aria-expanded",
        "false"
      );
    });
  });

document.getElementById("year").textContent =
  new Date().getFullYear();

renderFilters();
renderMenu();
renderCart();
