document.addEventListener("DOMContentLoaded", () => {
  const sidebar = document.getElementById("adminSidebar");
  const toggle = document.getElementById("sidebarToggle");
  const backdrop = document.getElementById("sidebarBackdrop");

  if (!sidebar || !toggle || !backdrop) return;

  function setSidebarOpen(open) {
    sidebar.classList.toggle("open", open);
    backdrop.classList.toggle("show", open);

    toggle.setAttribute("aria-expanded", String(open));
  }

  toggle.addEventListener("click", () => {
    setSidebarOpen(!sidebar.classList.contains("open"));
  });

  backdrop.addEventListener("click", () => {
    setSidebarOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setSidebarOpen(false);
    }
  });

  // Tự động đăng xuất Admin nếu không thao tác trong 15 phút
  const IDLE_LIMIT_MS = 15 * 60 * 1000;
  const WARN_BEFORE_MS = 60 * 1000;
  let idleTimer = null;
  let warnTimer = null;
  let warnBanner = null;

  function removeIdleWarning() {
    if (warnBanner) {
      warnBanner.remove();
      warnBanner = null;
    }
  }

  function showIdleWarning() {
    if (warnBanner) return;
    warnBanner = document.createElement("div");
    warnBanner.className =
      "alert alert-warning shadow position-fixed bottom-0 end-0 m-3";
    warnBanner.style.zIndex = "2000";
    warnBanner.innerHTML =
      "<strong>Cảnh báo phiên:</strong> Bạn sẽ tự động đăng xuất sau 1 phút nếu không thao tác.";
    document.body.appendChild(warnBanner);
  }

  function resetIdleTimers() {
    removeIdleWarning();
    if (warnTimer) clearTimeout(warnTimer);
    if (idleTimer) clearTimeout(idleTimer);

    warnTimer = setTimeout(showIdleWarning, IDLE_LIMIT_MS - WARN_BEFORE_MS);
    idleTimer = setTimeout(() => {
      removeIdleWarning();
      window.alert(
        "Bạn đã không thao tác trong 15 phút. Hệ thống sẽ tự động đăng xuất và yêu cầu đăng nhập lại.",
      );
      window.location.href = "/idle-logout";
    }, IDLE_LIMIT_MS);
  }

  ["mousemove", "mousedown", "keydown", "scroll", "touchstart", "click"].forEach(
    (evt) => {
      document.addEventListener(evt, resetIdleTimers, { passive: true });
    },
  );
  resetIdleTimers();
});
