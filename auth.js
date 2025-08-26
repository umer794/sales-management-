import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  sendPasswordResetEmail 
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import { 
  setDoc, 
  getDoc, 
  doc 
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

import { auth, db } from "./firebase-config.js";

// SweetAlert2 CDN load (agar HTML me nahi dala to)
if (!window.Swal) {
  const script = document.createElement("script");
  script.src = "https://cdn.jsdelivr.net/npm/sweetalert2@11";
  document.head.appendChild(script);
}

// ✅ Allowed admin emails
const adminEmails = ["umer@gmail.com", "testadmin@gmail.com"];

// SIGN UP FORM
const signupForm = document.getElementById("signup-form");
if (signupForm) {
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("signup-email").value.trim();
    const password = document.getElementById("signup-password").value.trim();

    try {
      const userCred = await createUserWithEmailAndPassword(auth, email, password);

      await setDoc(doc(db, "users", userCred.user.uid), {
        email: email,
        role: "user"
      });

      Swal.fire({
        icon: "success",
        title: "Signup Successful 🎉",
        text: "Your account has been created!",
        confirmButtonColor: "#38bdf8"
      }).then(() => {
        window.location.href = "login.html";
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Signup Failed",
        text: error.message
      });
    }
  });
}

// LOGIN FORM
const loginForm = document.getElementById("login-form");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value.trim();
    const selectedRole = document.getElementById("login-role").value;

    if (selectedRole === "admin" && adminEmails.includes(email)) {
      try {
        await signInWithEmailAndPassword(auth, email, password);
        Swal.fire({
          icon: "success",
          title: "Welcome Admin ✅"
        }).then(() => {
          window.location.href = "dashboard.html";
        });
        return;
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Admin Login Failed",
          text: error.message
        });
        return;
      }
    }

    try {
      const userCred = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(db, "users", userCred.user.uid));

      if (!userDoc.exists()) {
        Swal.fire({
          icon: "error",
          title: "No User Data Found"
        });
        return;
      }

      const userRole = userDoc.data().role;

      if (userRole === selectedRole) {
        Swal.fire({
          icon: "success",
          title: "Login Successful 🎉"
        }).then(() => {
          if (userRole === "admin") {
            window.location.href = "dashboard.html";
          } else {
            window.location.href = "user.html";
          }
        });
      } else {
        Swal.fire({
          icon: "error",
          title: `You are not a ${selectedRole}`
        });
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Login Failed",
        text: error.message
      });
    }
  });

  const resetBtn = document.getElementById("reset-pass");
  resetBtn.addEventListener("click", async () => {
    const email = document.getElementById("login-email").value.trim();
    if (!email) {
      Swal.fire({
        icon: "warning",
        title: "Please enter your email to reset password"
      });
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      Swal.fire({
        icon: "success",
        title: "Password reset email sent!"
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message
      });
    }
  });
}
