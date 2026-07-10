import httpRequest from "./utils/httpRequest.js";
import { toast } from "./utils/toast.js";
// Auth Modal Functionality
document.addEventListener("DOMContentLoaded", function () {
  // Get DOM elements
  const signupBtn = document.querySelector(".signup-btn");
  const loginBtn = document.querySelector(".login-btn");
  const authModal = document.getElementById("authModal");
  const modalClose = document.getElementById("modalClose");
  const signupForm = document.getElementById("signupForm");
  const loginForm = document.getElementById("loginForm");
  const showLoginBtn = document.getElementById("showLogin");
  const showSignupBtn = document.getElementById("showSignup");

  // Function to show signup form
  function showSignupForm() {
    signupForm.style.display = "block";
    loginForm.style.display = "none";
  }

  // Function to show login form
  function showLoginForm() {
    signupForm.style.display = "none";
    loginForm.style.display = "block";
  }

  // Function to open modal
  function openModal() {
    authModal.classList.add("show");
    document.body.style.overflow = "hidden"; // Prevent background scrolling
  }

  // Open modal with Sign Up form when clicking Sign Up button
  signupBtn.addEventListener("click", function () {
    showSignupForm();
    openModal();
  });

  // Open modal with Login form when clicking Login button
  loginBtn.addEventListener("click", function () {
    showLoginForm();
    openModal();
  });

  // Close modal function
  function closeModal() {
    authModal.classList.remove("show");
    document.body.style.overflow = "auto"; // Restore scrolling
  }

  // Close modal when clicking close button
  modalClose.addEventListener("click", closeModal);

  // Close modal when clicking overlay (outside modal container)
  authModal.addEventListener("click", function (e) {
    if (e.target === authModal) {
      closeModal();
    }
  });

  // Close modal with Escape key
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && authModal.classList.contains("show")) {
      closeModal();
    }
  });

  // Switch to Login form
  showLoginBtn.addEventListener("click", function () {
    showLoginForm();
  });

  // Switch to Signup form
  showSignupBtn.addEventListener("click", function () {
    showSignupForm();
  });

  // Register
  signupForm
    .querySelector(".auth-form-content")
    .addEventListener("submit", async (e) => {
      e.preventDefault();
      const emailInput = document.querySelector("#signupEmail");
      const passwordInput = document.querySelector("#signupPassword");

      const email = emailInput.value.trim();
      const password = passwordInput.value;

      const emailGroup = emailInput.closest(".form-group");
      const passwordGroup = passwordInput.closest(".form-group");

      // Validate
      const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      const isValidPassword = (value) =>
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/.test(value);
      const emailOk = isValidEmail(email);
      const passwordOk = isValidPassword(password);

      emailGroup.classList.toggle("invalid", !emailOk);
      passwordGroup.classList.toggle("invalid", !passwordOk);

      if (!emailOk || !passwordOk) {
        return;
      }
      const credentials = {
        email,
        password,
      };
      try {
        const { user, access_token } = await httpRequest.post(
          "auth/register",
          credentials,
        );
        localStorage.setItem("accessToken", access_token);
        localStorage.setItem("user", JSON.stringify(user));

        toast({
          title: "Thành công!",
          message: "Bạn đã đăng ký thành công tài khoản.",
          type: "success",
        });

        closeModal();
        e.target.reset();
        updateAuthUI();
      } catch (error) {
        if (error?.response?.error?.code === "EMAIL_EXISTS") {
          emailGroup.classList.add("invalid");
          emailGroup.querySelector(".error-message span").textContent =
            error.response.error.message;
        } else {
          toast({
            title: "Thất bại!",
            message:
              error?.response?.error?.message ||
              "Có lỗi xảy ra, vui lòng thử lại.",
            type: "error",
          });
        }
      }
    });

  // Login
  loginForm
    .querySelector(".auth-form-content")
    .addEventListener("submit", async (e) => {
      e.preventDefault();

      const emailInput = document.querySelector("#loginEmail");
      const passwordInput = document.querySelector("#loginPassword");

      const email = emailInput.value.trim();
      const password = passwordInput.value;

      const emailGroup = emailInput.closest(".form-group");
      const passwordGroup = passwordInput.closest(".form-group");

      const isEmailEmpty = email === "";
      const isPasswordEmpty = password === "";

      emailGroup.classList.toggle("invalid", isEmailEmpty);
      passwordGroup.classList.toggle("invalid", isPasswordEmpty);

      if (isEmailEmpty || isPasswordEmpty) return;

      const credentials = { email, password };

      try {
        const { user, access_token } = await httpRequest.post(
          "auth/login",
          credentials,
        );

        localStorage.setItem("accessToken", access_token);
        localStorage.setItem("user", JSON.stringify(user));

        toast({
          title: "Thành công!",
          message: "Đăng nhập thành công.",
          type: "success",
        });

        closeModal();
        e.target.reset();
        updateAuthUI();
      } catch (error) {
        toast({
          title: "Đăng nhập thất bại!",
          message:
            error?.response?.error?.message ||
            "Email hoặc mật khẩu không chính xác.",
          type: "error",
        });

        emailGroup.classList.add("invalid");
        passwordGroup.classList.add("invalid");
      }
    });
});

// User Menu Dropdown Functionality
document.addEventListener("DOMContentLoaded", function () {
  const userAvatar = document.getElementById("userAvatar");
  const userDropdown = document.getElementById("userDropdown");
  const logoutBtn = document.getElementById("logoutBtn");

  // Toggle dropdown when clicking avatar
  userAvatar.addEventListener("click", function (e) {
    e.stopPropagation();
    userDropdown.classList.toggle("show");
  });

  // Close dropdown when clicking outside
  document.addEventListener("click", function (e) {
    if (!userAvatar.contains(e.target) && !userDropdown.contains(e.target)) {
      userDropdown.classList.remove("show");
    }
  });

  // Close dropdown when pressing Escape
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && userDropdown.classList.contains("show")) {
      userDropdown.classList.remove("show");
    }
  });

  // Handle logout button click
  logoutBtn.addEventListener("click", async function () {
    // Close dropdown first
    userDropdown.classList.remove("show");
    try {
      await httpRequest.post("auth/logout");
    } catch (error) {
      console.log(error);
    }
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");

    toast({
      title: "Đăng xuất thành công",
      message: "Hẹn gặp lại bạn lần sau!",
      type: "success",
    });

    updateAuthUI();

    window.scrollTo(0, 0);
  });
});

// Other functionality
document.addEventListener("DOMContentLoaded", async () => {
  updateAuthUI();
});

// UpdateAuth
export function updateAuthUI() {
  const authButtons = document.querySelector(".auth-buttons");
  const userMenu = document.querySelector(".user-menu");

  const accessToken = localStorage.getItem("accessToken");

  if (accessToken) {
    if (authButtons) authButtons.style.display = "none";
    if (userMenu) userMenu.style.display = "flex";

    const userStr = localStorage.getItem("user");
    if (userStr) {
      const user = JSON.parse(userStr);
      const displayName = user.email.split("@")[0];

      const dropdownUsername = document.getElementById("dropdownUsername");
      if (dropdownUsername) {
        dropdownUsername.textContent = displayName;
      }
      const userAvatarImg = document.querySelector("#userAvatar img");
      if (userAvatarImg) {
        userAvatarImg.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
          displayName,
        )}&background=random&color=fff`;
        userAvatarImg.alt = displayName;
      }
    }
  } else {
    if (authButtons) authButtons.style.display = "flex";
    if (userMenu) userMenu.style.display = "none";
  }
}
