
(() => {
  "use strict";
  let API_BASE = "https://am.dapjisync.my.id/api";
  const $ = id => document.getElementById(id);
  // API key bawaan. Catatan: key di frontend dapat dilihat pengunjung.
  let apiKey = "amk_5f618784db51fc8bae30eb8091908ca939790e8f";
  let toastTimer;

  $("year").textContent = new Date().getFullYear();

  // Jam nyata mengikuti zona waktu dan pengaturan waktu pada perangkat pengguna.
  function updateLocalClock() {
    const now = new Date();
    $("localClock").textContent = new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).format(now);
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "WAKTU PERANGKAT";
    $("localTimezone").textContent = zone.replaceAll("_", " ").toUpperCase();
  }
  updateLocalClock();
  setInterval(updateLocalClock, 1000);

  const historyModal = $("historyModal");
  function closeHistory() {
    historyModal.classList.remove("open");
    historyModal.setAttribute("aria-hidden", "true");
  }
  $("historyLaunch").addEventListener("click", () => {
    historyModal.classList.add("open");
    historyModal.setAttribute("aria-hidden", "false");
  });
  $("historyClose").addEventListener("click", closeHistory);
  $("historyBackdrop").addEventListener("click", closeHistory);

  const amModal = $("amModal");
  const amCards = [...document.querySelectorAll(".am-tools .tool-card")];
  const amTabs = [...document.querySelectorAll(".am-tab")];
  function selectAmTab(which) {
    amCards.forEach((card, i) => card.classList.toggle("active", i === (which === "send" ? 0 : 1)));
    amTabs.forEach(tab => tab.classList.toggle("active", tab.dataset.tab === which));
  }
  $("amLaunch").addEventListener("click", () => { amModal.classList.add("open"); amModal.setAttribute("aria-hidden","false"); selectAmTab("send"); });
  function closeAmModal(){amModal.classList.remove("open");amModal.setAttribute("aria-hidden","true");}
  $("amClose").addEventListener("click",closeAmModal);
  $("amBackdrop").addEventListener("click",closeAmModal);
  amTabs.forEach(tab=>tab.addEventListener("click",()=>selectAmTab(tab.dataset.tab)));

  async function showCountdown(){
    const overlay=$("countdownOverlay"), number=$("countdownNumber");
    overlay.classList.add("show"); overlay.setAttribute("aria-hidden","false");
    for(let n=3;n>=1;n--){
      number.textContent=String(n);
      number.style.animation="none"; void number.offsetWidth; number.style.animation="";
      await new Promise(resolve=>setTimeout(resolve,850));
    }
    overlay.classList.remove("show"); overlay.setAttribute("aria-hidden","true");
  }


  // Popup saluran WhatsApp: tombol "Nanti saja" aktif setelah hitung mundur 10 detik.
  let channelSeconds = 10;
  const channelCountdown = $("channelCountdown");
  const channelWait = $("channelWait");
  const channelLater = $("channelLater");
  const channelOverlay = $("channelOverlay");
  const channelTimer = setInterval(() => {
    channelSeconds -= 1;
    if (channelCountdown) channelCountdown.textContent = String(channelSeconds);
    if (channelSeconds <= 0) {
      clearInterval(channelTimer);
      if (channelWait) channelWait.textContent = "Kamu bisa melanjutkan ke website.";
      if (channelLater) channelLater.classList.add("ready");
    }
  }, 1000);
  if (channelLater) {
    channelLater.addEventListener("click", () => {
      if (channelSeconds > 0) return;
      channelOverlay.remove();
    });
  }



  // Key tidak perlu dimasukkan manual oleh pengguna.
  const apiSettings = document.querySelector(".settings");
  if (apiSettings) apiSettings.remove();

  $("themeBtn").addEventListener("click", () => {
    document.body.classList.toggle("dark");
    const dark = document.body.classList.contains("dark");
    $("themeBtn").textContent = dark ? "☀" : "☾";
    document.querySelector('meta[name="theme-color"]').content = dark ? "#102d50" : "#eaf3ff";
  });

  function toast(message) {
    const el = $("toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  }


  // Admin easter egg: tekan logo kiri atas 20 kali untuk membuka login.
  const ADMIN_PIN = "201221";
  const SERVER_STORAGE_KEY = "smathamotion_admin_servers_v1";
  const DEFAULT_SERVERS = [
    { id: "default-1", name: "SERVER 1", url: "https://am.dapjisync.my.id/api", key: "amk_04d202a11af61a6ffaeac32ee9d2cdb16c479a63" },
    { id: "default-2", name: "SERVER 2", url: "https://am.dapjisync.my.id/api", key: "amk_5f618784db51fc8bae30eb8091908ca939790e8f" }
  ];
  let servers = DEFAULT_SERVERS.slice();
  try {
    const savedServers = JSON.parse(localStorage.getItem(SERVER_STORAGE_KEY) || "null");
    if (Array.isArray(savedServers) && savedServers.length) {
      const valid = savedServers.filter(item =>
        item && typeof item.id === "string" && typeof item.name === "string" &&
        typeof item.url === "string" && typeof item.key === "string"
      );
      if (valid.length) servers = valid;
    }
  } catch (error) {
    console.warn("Konfigurasi server tersimpan tidak dapat dibaca.", error);
  }
  const ACTIVE_SERVER_STORAGE_KEY = "smathamotion_active_server_v1";
  let logoTapCount = 0;
  let logoTapReset;
  let activeServer = localStorage.getItem(ACTIVE_SERVER_STORAGE_KEY) || "default-2";
  if (!servers.some(server => server.id === activeServer)) activeServer = servers[0].id;
  const brandLogo = document.querySelector(".brand .logo");
  brandLogo.style.cursor = "pointer";
  brandLogo.title = "Logo";
  brandLogo.setAttribute("role", "button");
  brandLogo.setAttribute("tabindex", "0");

  function openAdminLogin() {
    $("adminLoginModal").classList.add("open");
    $("adminLoginModal").setAttribute("aria-hidden", "false");
    $("adminPin").value = "";
    $("adminLoginNotice").className = "notice";
    $("adminPin").focus();
  }
  function countLogoTap() {
    logoTapCount += 1;
    clearTimeout(logoTapReset);
    logoTapReset = setTimeout(() => { logoTapCount = 0; }, 4500);
    if (logoTapCount >= 20) {
      logoTapCount = 0;
      openAdminLogin();
    }
  }
  brandLogo.addEventListener("click", countLogoTap);
  brandLogo.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      countLogoTap();
    }
  });

  function closeAdminLogin() {
    $("adminLoginModal").classList.remove("open");
    $("adminLoginModal").setAttribute("aria-hidden", "true");
  }
  function closeAdminDashboard() {
    $("adminDashboardModal").classList.remove("open");
    $("adminDashboardModal").setAttribute("aria-hidden", "true");
  }
  document.querySelectorAll("[data-admin-close]").forEach(el => el.addEventListener("click", closeAdminLogin));
  document.querySelectorAll("[data-dashboard-close]").forEach(el => el.addEventListener("click", closeAdminDashboard));

  $("adminLoginBtn").addEventListener("click", () => {
    if ($("adminPin").value === ADMIN_PIN) {
      closeAdminLogin();
      $("adminDashboardModal").classList.add("open");
      $("adminDashboardModal").setAttribute("aria-hidden", "false");
      toast("Login admin berhasil.");
    } else {
      $("adminLoginNotice").className = "notice show bad";
      $("adminLoginNotice").textContent = "PIN salah. Silakan coba lagi.";
      $("adminPin").select();
    }
  });
  $("adminPin").addEventListener("keydown", event => {
    if (event.key === "Enter") $("adminLoginBtn").click();
  });

  function persistServers() {
    localStorage.setItem(SERVER_STORAGE_KEY, JSON.stringify(servers));
  }
  function renderServerList() {
    const list = $("serverList");
    list.replaceChildren();
    servers.forEach(server => {
      const card = document.createElement("div");
      const choose = document.createElement("button");
      choose.type = "button";
      choose.className = "admin-action" + (server.id === activeServer ? " active" : "");
      choose.textContent = server.name;
      const detail = document.createElement("small");
      detail.textContent = server.url;
      choose.appendChild(detail);
      choose.addEventListener("click", () => selectServer(server.id));
      card.appendChild(choose);
      if (!server.id.startsWith("default-")) {
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "admin-server-remove";
        remove.textContent = "HAPUS SERVER";
        remove.addEventListener("click", () => {
          if (!confirm("Hapus " + server.name + " dari daftar server?")) return;
          servers = servers.filter(item => item.id !== server.id);
          if (activeServer === server.id) activeServer = servers[0]?.id || "";
          persistServers();
          if (activeServer) selectServer(activeServer);
          else {
            apiKey = "";
            API_BASE = "";
            $("activeServerLabel").textContent = "BELUM ADA SERVER AKTIF";
            renderServerList();
          }
          toast("Server berhasil dihapus.");
        });
        card.appendChild(remove);
      }
      list.appendChild(card);
    });
  }
  function selectServer(serverId) {
    const server = servers.find(item => item.id === serverId);
    if (!server) return;
    activeServer = server.id;
    apiKey = server.key;
    API_BASE = server.url.replace(/\/+$/, "");
    localStorage.setItem(ACTIVE_SERVER_STORAGE_KEY, activeServer);
    $("activeServerLabel").textContent = "SERVER AKTIF: " + server.name;
    renderServerList();
    toast(server.name + " berhasil dipilih.");
  }
  $("addServerForm").addEventListener("submit", event => {
    event.preventDefault();
    const name = $("newServerName").value.trim();
    const rawUrl = $("newServerUrl").value.trim();
    const key = $("newServerKey").value.trim();
    let parsedUrl;
    try {
      parsedUrl = new URL(rawUrl);
      if (!["http:", "https:"].includes(parsedUrl.protocol)) throw new Error("URL tidak valid");
    } catch {
      toast("Masukkan Base URL API yang valid (http/https).");
      return;
    }
    if (!name || !key) {
      toast("Nama server dan API key wajib diisi.");
      return;
    }
    const server = {
      id: "custom-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
      name: name.toUpperCase(),
      url: parsedUrl.href.replace(/\/+$/, ""),
      key
    };
    servers.push(server);
    persistServers();
    $("addServerForm").reset();
    selectServer(server.id);
    toast("Server baru berhasil ditambahkan.");
  });
  renderServerList();
  selectServer(activeServer);

  $("checkLimitBtn").addEventListener("click", async () => {
    const btn = $("checkLimitBtn");
    const result = $("limitResult");
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> MEMERIKSA...';
    result.textContent = "Menghubungkan ke server...";
    try {
      const response = await fetch(API_BASE + "/limit", {
        method: "GET",
        headers: { "x-apikey": apiKey },
        cache: "no-store"
      });
      const body = await response.text();
      let parsed;
      try { parsed = body ? JSON.parse(body) : null; } catch { parsed = body; }
      result.textContent = "HTTP " + response.status + "\n" +
        (typeof parsed === "string" ? parsed : JSON.stringify(parsed, null, 2));
    } catch (error) {
      result.textContent = "Gagal memeriksa limit: " + error.message +
        "\nPastikan server mengizinkan request browser (CORS).";
    } finally {
      btn.disabled = false;
      btn.textContent = "CEK LIMIT ↗";
    }
  });

  const MAINTENANCE_STORAGE_KEY = "smathamotion_maintenance_enabled";
  let maintenanceTaps = 0;
  const maintenanceScreen = $("maintenanceScreen");
  function renderMaintenance() {
    const enabled = localStorage.getItem(MAINTENANCE_STORAGE_KEY) === "1";
    maintenanceScreen.classList.toggle("active", enabled);
    maintenanceScreen.setAttribute("aria-hidden", String(!enabled));
    $("maintenanceStatus").textContent = "STATUS: " + (enabled ? "ON" : "OFF");
    $("maintenanceToggle").textContent = enabled ? "NONAKTIFKAN" : "AKTIFKAN";
    $("maintenanceToggle").classList.toggle("on", enabled);
    $("maintenanceToggle").setAttribute("aria-pressed", String(enabled));
    $("maintenanceTapCount").textContent =
      "KETUK “LAGI” 20X UNTUK MEMBUKA WEBSITE · " + maintenanceTaps + "/20";
  }
  $("maintenanceToggle").addEventListener("click", () => {
    const enabled = localStorage.getItem(MAINTENANCE_STORAGE_KEY) === "1";
    localStorage.setItem(MAINTENANCE_STORAGE_KEY, enabled ? "0" : "1");
    maintenanceTaps = 0;
    renderMaintenance();
    toast(enabled ? "Maintenance dinonaktifkan." : "Maintenance diaktifkan.");
  });
  $("maintenanceAgain").addEventListener("click", () => {
    if (localStorage.getItem(MAINTENANCE_STORAGE_KEY) !== "1") return;
    maintenanceTaps += 1;
    if (maintenanceTaps >= 20) {
      localStorage.setItem(MAINTENANCE_STORAGE_KEY, "0");
      maintenanceTaps = 0;
      renderMaintenance();
      toast("Website kembali aktif.");
      return;
    }
    renderMaintenance();
    $("maintenanceAgain").animate(
      [{ transform: "scale(1)" }, { transform: "scale(.92)" }, { transform: "scale(1)" }],
      { duration: 180 }
    );
  });
  renderMaintenance();


  function showNotice(prefix, type, message) {
    const el = $(prefix + "Notice");
    el.className = "notice show " + type;
    el.textContent = message;
  }

  function hideResult(prefix) {
    $(prefix + "Result").classList.remove("show");
    $(prefix + "Notice").className = "notice";
  }

  function formatResponse(data, rawText) {
    if (data !== null && typeof data === "object") return JSON.stringify(data, null, 2);
    return rawText || String(data ?? "Tidak ada isi respons.");
  }

  async function request({prefix, endpoint, payload, buttonId}) {
    hideResult(prefix);
    const button = $(buttonId);
    const original = button.innerHTML;
    button.disabled = true;
    button.innerHTML = '<span class="spinner"></span> PROCESSING...';
    await showCountdown();
    showNotice(prefix, "info", "Menghubungkan ke server API…");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch(API_BASE + endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-apikey": apiKey
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      const rawText = await response.text();
      let data;
      try { data = rawText ? JSON.parse(rawText) : null; }
      catch { data = rawText; }

      $(""+prefix+"Output").textContent = formatResponse(data, rawText);
      $(prefix+"Result").classList.add("show");

      if (response.ok) {
        showNotice(prefix, "ok", "Server merespons dengan HTTP " + response.status + ". Periksa isi respons API di bawah.");
      } else {
        showNotice(prefix, "bad", "Permintaan ditolak server (HTTP " + response.status + "). Lihat detail respons di bawah.");
      }
    } catch (error) {
      const message = error.name === "AbortError"
        ? "Request melewati batas waktu 25 detik."
        : "Gagal menghubungi API. Periksa koneksi, alamat server, dan konfigurasi CORS.";
      showNotice(prefix, "bad", message + " Detail: " + error.message);
      $(""+prefix+"Output").textContent = error.message;
      $(prefix+"Result").classList.add("show");
    } finally {
      clearTimeout(timeout);
      button.disabled = false;
      button.innerHTML = original;
    }
  }

  $("sendForm").addEventListener("submit", event => {
    event.preventDefault();
    const gmail = $("sendEmail").value.trim();
    if (!gmail || !$("sendEmail").checkValidity()) {
      showNotice("send", "bad", "Masukkan alamat email dengan format yang valid.");
      return;
    }
    request({prefix:"send", endpoint:"/send", payload:{gmail}, buttonId:"sendBtn"});
  });

  $("verifyForm").addEventListener("submit", event => {
    event.preventDefault();
    const gmail = $("verifyEmail").value.trim();
    const link = $("verifyLink").value.trim();
    if (!gmail || !$("verifyEmail").checkValidity()) {
      showNotice("verify", "bad", "Masukkan alamat email dengan format yang valid.");
      return;
    }
    try {
      const parsed = new URL(link);
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Invalid protocol");
    } catch {
      showNotice("verify", "bad", "Masukkan URL verifikasi lengkap yang valid (http atau https).");
      return;
    }
    request({prefix:"verify", endpoint:"/verif", payload:{gmail, link}, buttonId:"verifyBtn"});
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeAdminLogin();
      closeAdminDashboard();
      closeHistory();
      closeAmModal();
    }
  });

  document.querySelectorAll("[data-copy]").forEach(button => {
    button.addEventListener("click", async () => {
      const text = $(button.dataset.copy).textContent;
      try {
        await navigator.clipboard.writeText(text);
        toast("Respons API berhasil disalin.");
      } catch {
        toast("Clipboard tidak tersedia di browser ini.");
      }
    });
  });

  // Halaman admin terpisah: langsung tampilkan dialog login admin.
  if (location.pathname.toLowerCase().endsWith("/admin.html") ||
      location.pathname.toLowerCase().endsWith("admin.html")) {
    window.addEventListener("load", () => openAdminLogin());
  }
})();