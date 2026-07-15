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

// Toggle list/grid view
document.addEventListener("DOMContentLoaded", function () {
  const sortBtn = document.getElementById("sortBtn");
  const sortBtnLabel = document.getElementById("sortBtnLabel");
  const sortBtnIcon = sortBtn.querySelector("i");
  const sortMenu = document.getElementById("sortMenu");
  const sortOptions = document.querySelectorAll(".sort-option");
  const viewModeBtns = document.querySelectorAll(".view-mode-btn");
  const libraryContent = document.querySelector(".library-content");

  sortBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    sortMenu.classList.toggle("show");
  });

  document.addEventListener("click", function (e) {
    if (!sortMenu.contains(e.target) && e.target !== sortBtn) {
      sortMenu.classList.remove("show");
    }
  });

  sortOptions.forEach((option) => {
    option.addEventListener("click", function () {
      sortOptions.forEach((o) => o.classList.remove("active"));
      option.classList.add("active");
      applySortOrder(option.dataset.sort);

      const label = option.childNodes[0].textContent.trim();
      sortBtnLabel.textContent = label;
      sortBtn.dataset.tooltip = label;
    });
  });

  function applySortOrder(sortType) {
    const items = Array.from(document.querySelectorAll(".library-item"));

    items.sort((a, b) => {
      if (sortType === "alphabetical") {
        return a
          .querySelector(".item-title")
          .textContent.localeCompare(
            b.querySelector(".item-title").textContent,
          );
      }
      if (sortType === "creator") {
        return (a.dataset.creator || "").localeCompare(b.dataset.creator || "");
      }
      if (sortType === "recently-added") {
        return new Date(b.dataset.added) - new Date(a.dataset.added);
      }
      return 0;
    });

    items.forEach((item) => libraryContent.appendChild(item));
  }

  const viewIcons = {
    compact: "fa-bars",
    list: "fa-list",
    "grid-small": "fa-th",
    "grid-large": "fa-th-large",
  };

  viewModeBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      viewModeBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      libraryContent.classList.remove(
        "view-compact",
        "view-list",
        "view-grid-small",
        "view-grid-large",
      );
      libraryContent.classList.add(`view-${btn.dataset.view}`);
      localStorage.setItem("libraryView", btn.dataset.view);

      sortBtnIcon.className = `fas ${viewIcons[btn.dataset.view]}`;
    });
  });

  const savedView = localStorage.getItem("libraryView") || "list";
  libraryContent.classList.add(`view-${savedView}`);
  viewModeBtns.forEach((b) => {
    b.classList.toggle("active", b.dataset.view === savedView);
  });
  sortBtnIcon.className = `fas ${viewIcons[savedView]}`;
});

// Disable Context-menu
document.addEventListener("DOMContentLoaded", function () {
  document.addEventListener("contextmenu", function (e) {
    const isEditable = e.target.closest(
      "input, textarea, [contenteditable='true']",
    );

    if (!isEditable) {
      e.preventDefault();
    }
  });
});

// Filter Playlist/Artist
document.addEventListener("DOMContentLoaded", function () {
  const navTabs = document.querySelectorAll(".nav-tab");
  const searchInput = document.querySelector(".library-search-input");

  function getActiveTypeFilter() {
    const activeTab = document.querySelector(".nav-tab.active");
    if (!activeTab) return null;
    return activeTab.textContent.trim().toLowerCase() === "playlists"
      ? "playlist"
      : "artist";
  }

  function applyLibraryFilters() {
    const typeFilter = getActiveTypeFilter();
    const query = (searchInput?.value || "").toLowerCase().trim();
    const libraryItems = document.querySelectorAll(".library-item");

    libraryItems.forEach((item) => {
      const matchesType = !typeFilter || item.dataset.type === typeFilter;

      const title =
        item.querySelector(".item-title")?.textContent.toLowerCase() || "";
      const subtitle =
        item.querySelector(".item-subtitle")?.textContent.toLowerCase() || "";
      const matchesSearch =
        !query || title.includes(query) || subtitle.includes(query);

      item.style.display = matchesType && matchesSearch ? "flex" : "none";
    });
  }

  navTabs.forEach((tab) => {
    tab.addEventListener("click", function () {
      const isAlreadyActive = tab.classList.contains("active");
      navTabs.forEach((t) => t.classList.remove("active"));
      if (!isAlreadyActive) tab.classList.add("active");
      applyLibraryFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", applyLibraryFilters);
  }
});

// Tooltip
document.addEventListener("DOMContentLoaded", function () {
  const tooltip = document.getElementById("tooltipPopup");
  let currentTarget = null;

  function positionTooltip(target) {
    const rect = target.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    const gap = 8;

    let left = rect.left + rect.width / 2 - tooltipRect.width / 2;
    let top = rect.top - tooltipRect.height - gap;

    if (top < 8) {
      top = rect.bottom + gap;
    }
    const maxLeft = window.innerWidth - tooltipRect.width - 8;
    left = Math.max(8, Math.min(left, maxLeft));

    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  }

  function showTooltip(target) {
    const text = target.dataset.tooltip;
    if (!text) return;

    tooltip.textContent = text;
    tooltip.classList.add("show");
    currentTarget = target;
    positionTooltip(target);
  }

  function hideTooltip() {
    tooltip.classList.remove("show");
    currentTarget = null;
  }

  document.addEventListener(
    "mouseover",
    function (e) {
      const target = e.target.closest("[data-tooltip]");
      if (target) showTooltip(target);
    },
    true,
  );

  document.addEventListener(
    "mouseout",
    function (e) {
      const target = e.target.closest("[data-tooltip]");
      if (target && target === currentTarget) hideTooltip();
    },
    true,
  );

  window.addEventListener("scroll", hideTooltip, true);
  window.addEventListener("resize", hideTooltip);
});

// Item info for grid small
document.addEventListener("DOMContentLoaded", function () {
  const libraryContent = document.querySelector(".library-content");
  const hoverCard = document.getElementById("libraryHoverCard");
  let currentItem = null;

  function positionHoverCard(item) {
    const itemRect = item.getBoundingClientRect();
    const cardRect = hoverCard.getBoundingClientRect();
    const gap = 8;

    let left = itemRect.right + gap;
    const top = itemRect.top + itemRect.height / 2 - cardRect.height / 2;

    if (left + cardRect.width > window.innerWidth - 8) {
      left = itemRect.left - gap - cardRect.width;
    }

    hoverCard.style.left = `${Math.max(8, left)}px`;
    hoverCard.style.top = `${top}px`;
  }

  function showHoverCard(item) {
    const info = item.querySelector(".item-info");
    if (!info) return;

    hoverCard.innerHTML = info.innerHTML;
    hoverCard.classList.add("show");
    currentItem = item;
    positionHoverCard(item);
  }

  function hideHoverCard() {
    hoverCard.classList.remove("show");
    currentItem = null;
  }

  libraryContent.addEventListener(
    "mouseover",
    function (e) {
      if (!libraryContent.classList.contains("view-grid-small")) return;

      const item = e.target.closest(".library-item");
      if (item) showHoverCard(item);
    },
    true,
  );

  libraryContent.addEventListener(
    "mouseout",
    function (e) {
      const item = e.target.closest(".library-item");
      if (item && item === currentItem) hideHoverCard();
    },
    true,
  );

  window.addEventListener("scroll", hideHoverCard, true);
  window.addEventListener("resize", hideHoverCard);
});

// Create contextmenu
document.addEventListener("DOMContentLoaded", () => {
  const contextMenu = document.createElement("div");
  contextMenu.id = "customContextMenu";
  contextMenu.className = "context-menu";
  document.body.appendChild(contextMenu);

  const libraryItems = document.querySelectorAll(".library-item");

  libraryItems.forEach((item) => {
    item.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      e.stopPropagation();

      const subtitleEl = item.querySelector(".item-subtitle");
      if (!subtitleEl) return;

      const subtitleText = subtitleEl.textContent.toLowerCase();
      const isArtist = subtitleText.includes("artist");
      const isPlaylist = subtitleText.includes("playlist");

      if (!isArtist && !isPlaylist) {
        contextMenu.classList.remove("show");
        return;
      }

      let menuHTML = "";
      if (isArtist) {
        menuHTML = `<div class="context-menu-item" data-action="unfollow">Unfollow</div>`;
      } else if (isPlaylist) {
        menuHTML = `
          <div class="context-menu-item" data-action="remove">Remove from profile</div>
          <div class="context-menu-item" data-action="delete">Delete</div>
        `;
      }
      contextMenu.innerHTML = menuHTML;

      let x = e.clientX;
      let y = e.clientY;

      contextMenu.style.visibility = "hidden";
      contextMenu.classList.add("show");
      const menuWidth = contextMenu.offsetWidth;
      const menuHeight = contextMenu.offsetHeight;

      if (x + menuWidth > window.innerWidth) {
        x = window.innerWidth - menuWidth - 5;
      }

      if (y + menuHeight > window.innerHeight) {
        y = window.innerHeight - menuHeight - 5;
      }

      contextMenu.style.left = `${x}px`;
      contextMenu.style.top = `${y}px`;
      contextMenu.style.visibility = "visible";
    });
  });

  document.addEventListener("click", () => {
    contextMenu.classList.remove("show");
  });

  document.addEventListener(
    "scroll",
    () => {
      contextMenu.classList.remove("show");
    },
    { passive: true },
  );
});

// Search
document.addEventListener("DOMContentLoaded", () => {
  const searchWrapper = document.querySelector(".library-search-wrapper");
  const searchBtn = document.querySelector(
    ".library-search-wrapper .search-library-btn",
  );
  const searchInput = document.querySelector(".library-search-input");

  if (searchBtn && searchWrapper && searchInput) {
    searchBtn.addEventListener("click", (e) => {
      e.stopPropagation();

      searchWrapper.classList.toggle("expanded");

      if (searchWrapper.classList.contains("expanded")) {
        searchInput.focus();
      } else {
        searchInput.value = "";
        searchInput.dispatchEvent(new Event("input"));
      }
    });

    document.addEventListener("click", (e) => {
      if (
        !searchWrapper.contains(e.target) &&
        searchWrapper.classList.contains("expanded") &&
        searchInput.value.trim() === ""
      ) {
        searchWrapper.classList.remove("expanded");
      }
    });
  }
});

//Get Playlist/ Artist home page
document.addEventListener("DOMContentLoaded", () => {
  const hitsGrid = document.getElementById("hitsGrid");
  const artistsGrid = document.getElementById("artistsGrid");

  if (!hitsGrid || !artistsGrid) return;

  const FALLBACK_IMAGE = "placeholder.svg?height=160&width=160";
  const SKELETON_COUNT = 6;

  function renderSkeleton(container, count, skeletonClass) {
    container.innerHTML = Array.from({ length: count })
      .map(
        () => `
        <div class="${skeletonClass}">
          <div class="skeleton-cover"></div>
          <div class="skeleton-line"></div>
          <div class="skeleton-line short"></div>
        </div>
      `,
      )
      .join("");
  }

  function renderEmpty(container, message) {
    container.innerHTML = `
      <div class="section-state">
        <i class="fas fa-music"></i>
        <p>${message}</p>
      </div>
    `;
  }

  function renderError(container, onRetry) {
    container.innerHTML = `
      <div class="section-state">
        <i class="fas fa-triangle-exclamation"></i>
        <p>Không tải được dữ liệu. Vui lòng thử lại.</p>
        <button type="button" class="section-retry-btn">Thử lại</button>
      </div>
    `;
    const retryBtn = container.querySelector(".section-retry-btn");
    if (retryBtn) retryBtn.addEventListener("click", onRetry);
  }

  function renderHitCard(playlist) {
    const cover = playlist.image_url || FALLBACK_IMAGE;
    const subtitle =
      playlist.description ||
      (playlist.user_display_name || playlist.user_username
        ? `By ${playlist.user_display_name || playlist.user_username}`
        : "Playlist");

    return `
      <div class="hit-card" data-playlist-id="${playlist.id}">
        <div class="hit-card-cover">
          <img
            src="${cover}"
            alt="${playlist.name}"
            onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';"
          />
          <button class="hit-play-btn" type="button" aria-label="Play ${playlist.name}">
            <i class="fas fa-play"></i>
          </button>
        </div>
        <div class="hit-card-info">
          <h3 class="hit-card-title">${playlist.name}</h3>
          <p class="hit-card-artist">${subtitle}</p>
        </div>
      </div>
    `;
  }

  function renderArtistCard(artist) {
    const cover = artist.image_url || FALLBACK_IMAGE;

    return `
      <div class="artist-card" data-artist-id="${artist.id}">
        <div class="artist-card-cover">
          <img
            src="${cover}"
            alt="${artist.name}"
            onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';"
          />
          <button class="artist-play-btn" type="button" aria-label="Play ${artist.name}">
            <i class="fas fa-play"></i>
          </button>
        </div>
        <div class="artist-card-info">
          <h3 class="artist-card-name">${artist.name}</h3>
          <p class="artist-card-type">Artist</p>
        </div>
      </div>
    `;
  }

  async function loadHits() {
    renderSkeleton(hitsGrid, SKELETON_COUNT, "hit-card-skeleton");
    try {
      const res = await httpRequest.get("playlists?limit=6");
      const playlists = res?.playlists || [];

      if (playlists.length === 0) {
        renderEmpty(hitsGrid, "Chưa có playlist nào.");
        return;
      }

      hitsGrid.innerHTML = playlists.map(renderHitCard).join("");
    } catch (error) {
      console.log(error);
      renderError(hitsGrid, loadHits);
    }
  }

  async function loadArtists() {
    renderSkeleton(artistsGrid, SKELETON_COUNT, "artist-card-skeleton");
    try {
      const res = await httpRequest.get("artists?limit=6");
      const artists = res?.artists || [];

      if (artists.length === 0) {
        renderEmpty(artistsGrid, "Chưa có nghệ sĩ nào.");
        return;
      }

      artistsGrid.innerHTML = artists.map(renderArtistCard).join("");
    } catch (error) {
      console.log(error);
      renderError(artistsGrid, loadArtists);
    }
  }

  Promise.allSettled([loadHits(), loadArtists()]);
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
      const userAvatarEl = document.getElementById("userAvatar");
      if (userAvatarEl) {
        userAvatarEl.dataset.tooltip = displayName;
      }
    }
  } else {
    if (authButtons) authButtons.style.display = "flex";
    if (userMenu) userMenu.style.display = "none";
  }
}
