

import {
  getAuth,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {
  collection,
  addDoc,
  getDocs,
  doc,
  deleteDoc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

import { auth, db } from "./firebase-config.js";

// DOM Elements
const dashboardSection = document.getElementById("dashboard-section");
const logoutBtn = document.getElementById("logout-btn");
const productsContainer = document.getElementById("products-container");
const addProductBtn = document.getElementById("add-product-btn");
const addProductForm = document.getElementById("add-product-form");
const submitProductBtn = document.getElementById("submit-product");

const pname = document.getElementById("product-name");
const pdesc = document.getElementById("product-description");
const pprice = document.getElementById("product-price");
const pimage = document.getElementById("product-image");

// Check login
onAuthStateChanged(auth, (user) => {
  if (user) {
    dashboardSection.style.display = "block";
    loadProducts();
  } else {
    window.location.href = "login.html";
  }
});

// Logout
logoutBtn.addEventListener("click", () => {
  Swal.fire({
    title: "Are you sure?",
    text: "You will be logged out!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, logout"
  }).then((result) => {
    if (result.isConfirmed) {
      signOut(auth).then(() => {
        Swal.fire("Logged out!", "", "success").then(() => {
          window.location.href = "login.html";
        });
      });
    }
  });
});

// Toggle Add Product Form
addProductBtn.addEventListener("click", () => {
  addProductForm.style.display =
    addProductForm.style.display === "none" ? "block" : "none";
});

// Submit Product
submitProductBtn.addEventListener("click", async () => {
  const name = pname.value.trim();
  const description = pdesc.value.trim();
  const price = pprice.value.trim();
  const image = pimage.value.trim();

  if (!name || !description || !price) {
    Swal.fire("Error!", "Please fill all required fields!", "error");
    return;
  }

  try {
    await addDoc(collection(db, "products"), {
      name,
      description,
      price,
      image
    });

    Swal.fire("Success!", "Product added successfully!", "success");
    pname.value = "";
    pdesc.value = "";
    pprice.value = "";
    pimage.value = "";
    addProductForm.style.display = "none";
    loadProducts();
  } catch (err) {
    Swal.fire("Error!", err.message, "error");
  }
});

// Load products
async function loadProducts() {
  productsContainer.innerHTML = "";
  const querySnapshot = await getDocs(collection(db, "products"));
  querySnapshot.forEach((docSnap) => {
    const data = docSnap.data();
    const key = docSnap.id;

    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <img src="${data.image || 'https://via.placeholder.com/150'}" />
      <h4>${data.name}</h4>
      <p>${data.description}</p>
      <p><strong>Rs. ${data.price}</strong></p>
      <button onclick="editProduct('${key}')">Edit</button>
      <button onclick="deleteProduct('${key}')">Delete</button>
    `;
    productsContainer.appendChild(card);
  });
}

// Delete product
window.deleteProduct = async function (key) {
  Swal.fire({
    title: "Delete this product?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, delete it!"
  }).then(async (result) => {
    if (result.isConfirmed) {
      await deleteDoc(doc(db, "products", key));
      Swal.fire("Deleted!", "Product has been deleted.", "success");
      loadProducts();
    }
  });
};

// Edit product
window.editProduct = async function (key) {
  const { value: formValues } = await Swal.fire({
    title: "Edit Product",
    html:
      `<input id="swal-name" class="swal2-input" placeholder="Name">` +
      `<input id="swal-desc" class="swal2-input" placeholder="Description">` +
      `<input id="swal-price" class="swal2-input" placeholder="Price">`,
    focusConfirm: false,
    preConfirm: () => {
      return [
        document.getElementById("swal-name").value,
        document.getElementById("swal-desc").value,
        document.getElementById("swal-price").value
      ];
    }
  });

  if (formValues && formValues[0] && formValues[1] && formValues[2]) {
    await updateDoc(doc(db, "products", key), {
      name: formValues[0],
      description: formValues[1],
      price: formValues[2]
    });
    Swal.fire("Updated!", "Product details updated!", "success");
    loadProducts();
  }
};
