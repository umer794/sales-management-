import { auth, db } from "./firebase-config.js";
import { signOut } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
import { collection, getDocs, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const logoutBtn = document.getElementById("logout-btn");
const productsContainer = document.getElementById("products-container");
const cartModal = document.getElementById("cartModal");
const toggleCartBtn = document.getElementById("toggle-cart-btn");
const closeBtn = document.querySelector(".close-btn");
const cartItemsDiv = document.getElementById("cart-items");
const paymentBtn = document.getElementById("payment-btn");
const ibanInput = document.getElementById("iban-input");

let cart = [];

// Load products
async function loadProducts() {
  const querySnapshot = await getDocs(collection(db, "products"));
  productsContainer.innerHTML = "";

  querySnapshot.forEach((doc) => {
    const product = doc.data();
    const card = document.createElement("div");
    card.classList.add("product-card");
    card.innerHTML = `
      <img src="${product.image || 'https://via.placeholder.com/150'}" alt="${product.name}">
      <h4>${product.name}</h4>
      <p>${product.description}</p>
      <p><b>Price:</b> $${product.price}</p>
      <button>Add to Cart</button>
    `;
    card.querySelector("button").addEventListener("click", () => {
      addToCart(product);
    });
    productsContainer.appendChild(card);
  });
}

// Add to cart
function addToCart(product) {
  const existing = cart.find(item => item.name === product.name);
  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  Swal.fire({
    icon: "success",
    title: "Added to Cart",
    text: `${product.name} has been added to your cart`,
    timer: 1500,
    showConfirmButton: false
  });
}

// Render cart
function renderCart() {
  cartItemsDiv.innerHTML = "";
  if (cart.length === 0) {
    cartItemsDiv.innerHTML = "<p>Your cart is empty.</p>";
    return;
  }

  cart.forEach((item, index) => {
    const div = document.createElement("div");
    div.innerHTML = `
      <p><b>${item.name}</b> - $${item.price} x ${item.quantity}</p>
      <button onclick="updateQuantity(${index}, 1)">+</button>
      <button onclick="updateQuantity(${index}, -1)">-</button>
    `;
    cartItemsDiv.appendChild(div);
  });
}

window.updateQuantity = function (index, change) {
  cart[index].quantity += change;
  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }
  renderCart();
};

// Cart modal toggle
toggleCartBtn.addEventListener("click", () => {
  renderCart();
  cartModal.style.display = "block";
});
closeBtn.addEventListener("click", () => {
  cartModal.style.display = "none";
});
window.onclick = function (event) {
  if (event.target == cartModal) {
    cartModal.style.display = "none";
  }
};

// Payment
paymentBtn.addEventListener("click", async () => {
  if (!ibanInput.value.trim()) {
    Swal.fire("Error", "Please enter a valid IBAN number", "error");
    return;
  }

  try {
    // Save order in Firestore
    await addDoc(collection(db, "orders"), {
      cart: cart,
      iban: ibanInput.value.trim(),
      createdAt: serverTimestamp()
    });

    Swal.fire({
      icon: "success",
      title: "Thank You!",
      text: "Your order will be delivered in 1 hour.",
      confirmButtonText: "OK"
    });

    // Clear cart after 1 hour
    setTimeout(() => {
      cart = [];
    }, 3600000); // 1 hour
    cartModal.style.display = "none";
  } catch (error) {
    console.error("Error saving order: ", error);
    Swal.fire("Error", "Failed to process your order. Please try again.", "error");
  }
});

// Logout
logoutBtn.addEventListener("click", () => {
  Swal.fire({
    title: "Are you sure?",
    text: "You will be logged out!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, logout",
    cancelButtonText: "Cancel"
  }).then((result) => {
    if (result.isConfirmed) {
      signOut(auth).then(() => {
        Swal.fire("Logged out", "You have been logged out.", "success").then(() => {
          window.location.href = "login.html";
        });
      });
    }
  });
});

loadProducts();
