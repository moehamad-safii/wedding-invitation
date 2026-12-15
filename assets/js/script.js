/* =====================================================
   GOOGLE SHEETS API CONFIGURATION
===================================================== */

/* =====================================================
   GOOGLE SHEETS API CONFIGURATION
===================================================== */

// Undangan utama
const API_URL =
  "https://script.google.com/macros/s/AKfycbwNzU35B1q2CqiL3LerZj-g4Wk0_vYYYu1d9ugrlt815Y6rscz5sJQRS-NZlnJDlLQB/exec";

// Undangan kedua (keluarga)
const API_URL2 =
  "https://script.google.com/macros/s/AKfycbwjxeNcyWF60JSM9-Zm-EIgR9l6uMBvv0abxnxXya2pEe8m6eNbwk129UhcnVPYwzUndQ/exec";

// Deteksi alamat undangan
const isUndanganKeluarga =
  window.location.pathname.replace(/\/+$/, "") === "/keluarga";

// Pilih API berdasarkan alamat
const API_URL_AKTIF = isUndanganKeluarga ? API_URL2 : API_URL;

const params = new URLSearchParams(window.location.search);

let weddingData = {};

/* =====================================================
   GET WEDDING DATA - JSONP
===================================================== */

function getWeddingData() {
  return new Promise((resolve, reject) => {
    if (!API_URL) {
      reject(new Error("URL API belum tersedia."));
      return;
    }

    const callbackName = "weddingCallback_" + Date.now();
    const script = document.createElement("script");

    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error("Waktu koneksi API habis."));
    }, 15000);

    function cleanup() {
      clearTimeout(timeout);
      delete window[callbackName];
      script.remove();
    }

    window[callbackName] = function (response) {
      cleanup();

      if (!response || !response.success) {
        reject(new Error(response?.message || "Gagal membaca data."));
        return;
      }

      resolve(response.data || {});
    };

    script.onerror = function () {
      cleanup();
      reject(new Error("Tidak dapat terhubung ke Google Sheets."));
    };

    script.src =
      API_URL +
      (API_URL.includes("?") ? "&" : "?") +
      "callback=" +
      encodeURIComponent(callbackName);

    document.body.appendChild(script);
  });
}

/* =====================================================
   HELPER FUNCTIONS
===================================================== */

function setText(id, value) {
  const element = document.getElementById(id);

  if (!element || value === undefined || value === null) {
    return;
  }

  const text = String(value).trim();

  if (text !== "") {
    element.textContent = text;
  }
}

/* =====================================================
   IMAGE HELPER
===================================================== */

function getImageUrl(value) {
  if (!value) return "";

  let imageUrl = String(value).trim();

  const driveFileMatch = imageUrl.match(
    /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/,
  );

  const driveIdMatch = imageUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/);

  if (driveFileMatch) {
    imageUrl = `https://drive.google.com/thumbnail?id=${driveFileMatch[1]}&sz=w1200`;
  } else if (imageUrl.includes("drive.google.com/thumbnail") && driveIdMatch) {
    imageUrl = `https://drive.google.com/thumbnail?id=${driveIdMatch[1]}&sz=w1200`;
  }

  const isBase64 = /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(imageUrl);
  const isWebUrl = /^https?:\/\//i.test(imageUrl);

  if (!isBase64 && !isWebUrl) {
    console.warn("Format foto tidak valid:", imageUrl);
    return "";
  }

  return imageUrl;
}

function setImage(id, value) {
  const img = document.getElementById(id);

  if (!img || !value) return;

  const imageUrl = getImageUrl(value);

  if (!imageUrl) return;

  img.onload = function () {
    img.style.display = "block";
    console.log("Foto berhasil dimuat:", id);
  };

  img.onerror = function () {
    console.error("Foto gagal ditampilkan:", id, imageUrl);
  };

  img.referrerPolicy = "no-referrer";
  img.src = imageUrl;
}

/* =====================================================
   SAFE LINK
===================================================== */

function setSafeLink(id, url) {
  const element = document.getElementById(id);

  if (!element || !url) return;

  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
      element.href = parsedUrl.href;
    }
  } catch (error) {
    console.warn("URL tidak valid:", url);
  }
}

/* =====================================================
   DATE HELPER
   Mendukung DD-MM-YYYY dan YYYY-MM-DD
===================================================== */

function normalizeDate(dateString) {
  if (!dateString) return "";

  const value = String(dateString).trim();

  let day, month, year;
  let match;

  // Format YYYY-MM-DD
  match = value.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);

  if (match) {
    year = Number(match[1]);
    month = Number(match[2]);
    day = Number(match[3]);
  } else {
    // Format DD-MM-YYYY atau DD/MM/YYYY
    match = value.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);

    if (match) {
      day = Number(match[1]);
      month = Number(match[2]);
      year = Number(match[3]);
    } else {
      const parsed = new Date(value);

      if (isNaN(parsed.getTime())) return "";

      day = parsed.getDate();
      month = parsed.getMonth() + 1;
      year = parsed.getFullYear();
    }
  }

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return "";
  }

  return (
    `${year}-` +
    `${String(month).padStart(2, "0")}-` +
    `${String(day).padStart(2, "0")}`
  );
}

function getDateObject(dateString) {
  const normalized = normalizeDate(dateString);

  if (!normalized) return null;

  const [year, month, day] = normalized.split("-").map(Number);

  return new Date(year, month - 1, day);
}

function formatDate(dateString) {
  const date = getDateObject(dateString);

  if (!date) return "";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatHeroDate(dateString) {
  const date = getDateObject(dateString);

  if (!date) return "";

  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
    .format(date)
    .toUpperCase();
}

function formatShortDate(dateString) {
  const normalized = normalizeDate(dateString);

  if (!normalized) return "";

  const [year, month, day] = normalized.split("-");

  return `${day}.${month}.${year.slice(-2)}`;
}

function formatOpeningDate(dateString) {
  const normalized = normalizeDate(dateString);

  if (!normalized) return "";

  const [year, month, day] = normalized.split("-");

  return `${day} . ${month} . ${year}`;
}

function formatTime(value) {
  if (!value) return "";

  if (value instanceof Date) {
    return new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Jakarta",
    }).format(value);
  }

  const time = String(value).trim();

  const match = time.match(/^(\d{1,2}):(\d{2})/);

  if (match) {
    return `${match[1].padStart(2, "0")}:${match[2]}`;
  }

  if (time.includes("T")) {
    const date = new Date(time);

    if (!isNaN(date.getTime())) {
      return new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Jakarta",
      }).format(date);
    }
  }

  return time;
}

/* =====================================================
   APPLY GOOGLE SHEETS DATA
===================================================== */

function applyWeddingData() {
  const groom = weddingData.groomName || "";
  const bride = weddingData.brideName || "";

  // Nama panggilan
  const groomNickname = weddingData.groomNickname || groom;
  const brideNickname = weddingData.brideNickname || bride;

  const weddingDate = weddingData.weddingDate || "";

  // Judul halaman menggunakan nama panggilan
  if (groomNickname || brideNickname) {
    document.title = `Undangan Pernikahan ${groomNickname} & ${brideNickname}`;
  }

  // COVER
  setText("openingGroom", groomNickname);
  setText("openingBride", brideNickname);

  // HERO menggunakan nama panggilan
  setText("heroGroom", groomNickname);
  setText("heroBride", brideNickname);

  // FOOTER menggunakan nama panggilan
  setText("footerGroom", groomNickname);
  setText("footerBride", brideNickname);

  // NAVBAR menggunakan inisial nama panggilan
  setText("navGroom", groomNickname.charAt(0));
  setText("navBride", brideNickname.charAt(0));

  // Tanggal utama
  if (weddingDate) {
    setText("openingDate", formatOpeningDate(weddingDate));
    setText("heroDate", formatHeroDate(weddingDate));
   setText("introDate", formatIntroDate(weddingDate));
  }

  // Deskripsi
  setText("weddingDescription", weddingData.description);

  // Foto mempelai
  setImage("groomImage", weddingData.groomPhoto);
  setImage("brideImage", weddingData.bridePhoto);

  // Foto galeri
  if (typeof window.renderWeddingGallery === "function") {
    window.renderWeddingGallery(weddingData);
  } else {
    setImage("galleryImage1", weddingData.galleryPhoto1);
    setImage("galleryImage2", weddingData.galleryPhoto2);
    setImage("galleryImage3", weddingData.galleryPhoto3);
    setImage("galleryImage4", weddingData.galleryPhoto4);
  }

  // Nama lengkap hanya di bagian bawah foto
  setText("groomDisplay", groom);
  setText("brideDisplay", bride);

  // Orang tua
  if (weddingData.groomFather || weddingData.groomMother) {
    const father = weddingData.groomFather || "";
    const mother = weddingData.groomMother || "";

    setText("groomParents", `Putra dari Bapak ${father} & Ibu ${mother}`);
  }

  if (weddingData.brideFather || weddingData.brideMother) {
    const father = weddingData.brideFather || "";
    const mother = weddingData.brideMother || "";

    setText("brideParents", `Putri dari Bapak ${father} & Ibu ${mother}`);
  }

  // Instagram
  setText("groomSocial", weddingData.groomInstagram);
  setText("brideSocial", weddingData.brideInstagram);

  // AKAD
  setText("akadDisplayDate", formatDate(weddingData.akadDate));

  if (weddingData.akadTime) {
    setText("akadDisplayTime", formatTime(weddingData.akadTime) + " WIB");
  }

  setText("akadDisplayVenue", weddingData.akadVenue);
  setText("akadDisplayAddress", weddingData.akadAddress);

  setSafeLink("akadDisplayMaps", weddingData.akadMaps);

  // RESEPSI
  setText("receptionDisplayDate", formatDate(weddingData.receptionDate));

  if (weddingData.receptionTime) {
    setText(
      "receptionDisplayTime",
      formatTime(weddingData.receptionTime) + " WIB",
    );
  }

  setText("receptionDisplayVenue", weddingData.receptionVenue);
  setText("receptionDisplayAddress", weddingData.receptionAddress);

  setSafeLink("receptionDisplayMaps", weddingData.receptionMaps);

  // WEDDING GIFT
  setText("bankDisplayName", weddingData.bankName);
  setText("accountNumber", weddingData.accountNumber);
  setText("accountOwner", weddingData.accountOwner);

  // Countdown
  startCountdown();

  /* =====================================================
   TAMBAH KE KALENDER - GOOGLE CALENDAR
===================================================== */

  function addToCalendar() {
    const dateValue = weddingData.akadDate || weddingData.weddingDate;

    if (!dateValue) {
      alert(
        "Tanggal acara belum tersedia. Periksa pengaturan tanggal di Google Sheets.",
      );
      return;
    }

    const normalized = normalizeDate(dateValue);

    if (!normalized) {
      alert("Format tanggal acara tidak valid.");
      return;
    }

    const timeValue = String(weddingData.akadTime || "08:00");
    const timeMatch = timeValue.match(/^(\d{1,2}):(\d{2})/);

    const hour = timeMatch ? Number(timeMatch[1]) : 8;
    const minute = timeMatch ? Number(timeMatch[2]) : 0;

    const [year, month, day] = normalized.split("-").map(Number);

    // Waktu acara menggunakan zona waktu lokal Semarang (WIB).
    const start = new Date(year, month - 1, day, hour, minute);
    const end = new Date(start.getTime() + 60 * 60 * 1000);

    function formatCalendarDate(date) {
      const pad = (value) => String(value).padStart(2, "0");

      return (
        date.getFullYear() +
        pad(date.getMonth() + 1) +
        pad(date.getDate()) +
        "T" +
        pad(date.getHours()) +
        pad(date.getMinutes()) +
        "00"
      );
    }

    const groom =
      weddingData.groomNickname || weddingData.groomName || "Mempelai Pria";
    const bride =
      weddingData.brideNickname || weddingData.brideName || "Mempelai Wanita";

    const title = `Akad Nikah ${groom} & ${bride}`;

    const location = [
      weddingData.akadVenue || "",
      weddingData.akadAddress || "",
    ]
      .filter(Boolean)
      .join(", ");

    const details =
      "Menghadiri acara pernikahan " + groom + " & " + bride + ".";

    const calendarUrl =
      "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      "&text=" +
      encodeURIComponent(title) +
      "&dates=" +
      formatCalendarDate(start) +
      "/" +
      formatCalendarDate(end) +
      "&ctz=Asia%2FJakarta" +
      "&details=" +
      encodeURIComponent(details) +
      "&location=" +
      encodeURIComponent(location);

    // Membuka halaman pembuatan acara Google Calendar.
    window.open(calendarUrl, "_blank");
  }

  window.addToCalendar = addToCalendar;
}

/* =====================================================
   GUEST NAME
===================================================== */

function setGuestName() {
  const guest = params.get("to");

  if (!guest) return;

  const safeGuest = guest.trim().slice(0, 100);

  if (!safeGuest) return;

  setText("guest-name", safeGuest);

  const rsvpName = document.getElementById("rsvpName");

  if (rsvpName) {
    rsvpName.value = safeGuest;
  }
}

/* =====================================================
   WEDDING MUSIC
===================================================== */

let weddingAudio = null;
let musicButton = null;
let musicIcon = null;

function updateMusicButton() {
  if (!weddingAudio || !musicButton || !musicIcon) return;

  const isPlaying = !weddingAudio.paused;

  musicIcon.textContent = isPlaying ? "Ⅱ" : "♫";

  musicButton.classList.toggle("playing", isPlaying);

  musicButton.setAttribute(
    "aria-label",
    isPlaying ? "Jeda musik" : "Putar musik",
  );

  musicButton.setAttribute("title", isPlaying ? "Jeda musik" : "Putar musik");
}

async function playWeddingMusic() {
  if (!weddingAudio) {
    console.error("Audio belum diinisialisasi.");
    return;
  }

  try {
    await weddingAudio.play();
    updateMusicButton();
  } catch (error) {
    console.error("Musik gagal diputar:", error);
  }
}

function setupMusic() {
  weddingAudio = document.getElementById("weddingMusic");
  musicButton = document.getElementById("musicToggle");
  musicIcon = document.getElementById("musicIcon");

  if (!weddingAudio || !musicButton || !musicIcon) {
    console.warn("Elemen musik tidak ditemukan.");
    return;
  }

  let musicUrl = String(weddingData.musicUrl || "").trim();

  if (!musicUrl) {
    musicUrl = "assets/musik/lagu.mp3";
  }

  let parsedUrl;

  try {
    parsedUrl = new URL(musicUrl, window.location.href);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      throw new Error("Protokol URL tidak didukung.");
    }
  } catch (error) {
    parsedUrl = new URL("assets/musik/lagu.mp3", window.location.href);
  }

  weddingAudio.src = parsedUrl.href;
  weddingAudio.loop = true;
  weddingAudio.volume = 0.5;
  weddingAudio.preload = "auto";

  musicButton.hidden = false;
  musicButton.style.display = "flex";

  musicIcon.textContent = "♫";

  weddingAudio.addEventListener("play", updateMusicButton);
  weddingAudio.addEventListener("pause", updateMusicButton);
  weddingAudio.addEventListener("ended", updateMusicButton);

  musicButton.onclick = function () {
    if (weddingAudio.paused) {
      playWeddingMusic();
    } else {
      weddingAudio.pause();
    }
  };

  updateMusicButton();
}

/* =====================================================
   OPEN INVITATION
===================================================== */

function setupOpening() {
  const openButton = document.getElementById("openInvitation");
  const openingScreen = document.getElementById("openingScreen");

  if (!openButton || !openingScreen) return;

  openButton.addEventListener("click", function () {
    openingScreen.classList.add("hide");

    document.body.classList.remove("no-scroll");

    playWeddingMusic();
  });
}

/* =====================================================
   COUNTDOWN
===================================================== */

let countdownInterval = null;

function startCountdown() {
  if (countdownInterval) {
    clearInterval(countdownInterval);
  }

  const targetDate = normalizeDate(
    weddingData.akadDate || weddingData.weddingDate,
  );

  if (!targetDate) {
    console.warn("Tanggal countdown belum tersedia atau tidak valid.");
    return;
  }

  const targetTime = String(weddingData.akadTime || "08:00");
  const timeMatch = targetTime.match(/^(\d{1,2}):(\d{2})/);

  const hour = timeMatch ? Number(timeMatch[1]) : 8;
  const minute = timeMatch ? Number(timeMatch[2]) : 0;

  const target = new Date(
    `${targetDate}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00+07:00`,
  ).getTime();

  if (isNaN(target)) return;

  function updateCountdown() {
    const difference = target - Date.now();

    if (difference <= 0) {
      setText("days", "00");
      setText("hours", "00");
      setText("minutes", "00");
      setText("seconds", "00");

      clearInterval(countdownInterval);
      return;
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));

    const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);

    const minutes = Math.floor((difference / (1000 * 60)) % 60);

    const seconds = Math.floor((difference / 1000) % 60);

    setText("days", String(days).padStart(2, "0"));
    setText("hours", String(hours).padStart(2, "0"));
    setText("minutes", String(minutes).padStart(2, "0"));
    setText("seconds", String(seconds).padStart(2, "0"));
  }

  updateCountdown();

  countdownInterval = setInterval(updateCountdown, 1000);
}

/* =====================================================
   COPY BANK ACCOUNT
===================================================== */

async function copyAccount() {
  const accountElement = document.getElementById("accountNumber");

  if (!accountElement) return;

  const accountNumber = accountElement.textContent.trim();

  if (!accountNumber) {
    alert("Nomor rekening belum tersedia.");
    return;
  }

  try {
    await navigator.clipboard.writeText(accountNumber);
    alert("Nomor rekening berhasil disalin!");
  } catch (error) {
    const temporaryInput = document.createElement("textarea");

    temporaryInput.value = accountNumber;
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";

    document.body.appendChild(temporaryInput);
    temporaryInput.select();

    try {
      const success = document.execCommand("copy");

      alert(
        success
          ? "Nomor rekening berhasil disalin!"
          : "Tidak dapat menyalin nomor rekening.",
      );
    } catch (copyError) {
      alert("Tidak dapat menyalin nomor rekening.");
    }

    temporaryInput.remove();
  }
}

window.copyAccount = copyAccount;

/* =====================================================
   WISHES / UCAPAN
===================================================== */

// Membuat satu tampilan ucapan.
// Yang dimasukkan hanya isi ucapan, bukan nama pengirim.
function addWishToList(wish, prepend = true) {
  const list = document.getElementById("wishesList");

  if (!list || !wish) return;

  const cleanWish = String(wish).trim();

  if (!cleanWish) return;

  const emptyMessage = list.querySelector(".wishes-empty");

  if (emptyMessage) {
    emptyMessage.remove();
  }

  const item = document.createElement("div");
  item.className = "wish-item";

  const text = document.createElement("p");
  text.className = "wish-text";

  // textContent mencegah HTML/script dari input pengunjung dieksekusi.
  text.textContent = cleanWish;

  item.appendChild(text);

  if (prepend) {
    list.prepend(item);
  } else {
    list.appendChild(item);
  }
}

// Mengambil daftar ucapan dari Google Sheets.


function loadWishes() {
  const list = document.getElementById("wishesList");

  if (!list || !API_URL) return;

  list.innerHTML = '<p class="wishes-loading">Memuat ucapan...</p>';

  const callbackName = "wishesCallback_" + Date.now();
  const script = document.createElement("script");

  const timeout = setTimeout(() => {
    delete window[callbackName];
    script.remove();

    list.innerHTML = '<p class="wishes-empty">Ucapan belum dapat dimuat.</p>';
  }, 15000);

  function cleanup() {
    clearTimeout(timeout);
    delete window[callbackName];
    script.remove();
  }

  window[callbackName] = function (result) {
    cleanup();

    if (!result || !result.success || !Array.isArray(result.data)) {
      list.innerHTML = '<p class="wishes-empty">Ucapan belum dapat dimuat.</p>';
      return;
    }

    list.replaceChildren();

    if (result.data.length === 0) {
      list.innerHTML = '<p class="wishes-empty">Belum ada ucapan dan doa.</p>';
      return;
    }

    result.data.forEach(function (wish) {
      const text = document.createElement("p");
      text.className = "wish-text";

      // Mendukung data berupa teks biasa maupun objek
      text.textContent = typeof wish === "string" ? wish : wish.ucapan || "";

      if (text.textContent.trim() !== "") {
        const item = document.createElement("div");
        item.className = "wish-item";
        item.appendChild(text);
        list.appendChild(item);
      }
    });
  };

  script.onerror = function () {
    cleanup();
    list.innerHTML =
      '<p class="wishes-empty">Gagal menghubungi Google Sheets.</p>';
  };

  const separator = API_URL.includes("?") ? "&" : "?";

  script.src =
    API_URL +
    separator +
    "action=getWishes&callback=" +
    encodeURIComponent(callbackName) +
    "&t=" +
    Date.now();

  document.body.appendChild(script);
}


/* =====================================================
   RSVP GOOGLE SHEETS
===================================================== */

function setupRSVP() {
  const form = document.getElementById("rsvpForm");
  const message = document.getElementById("rsvpMessage");

  if (!form) return;

  // Mencegah event submit terpasang dua kali.
  if (form.dataset.rsvpInitialized === "true") return;
  form.dataset.rsvpInitialized = "true";

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = document.getElementById("rsvpName").value.trim();
    const attendance = document.getElementById("attendance").value;
    const guestCount = document.getElementById("guestCount").value;
    const note = document.getElementById("message").value.trim();

    if (!name || !attendance) {
      if (message) {
        message.textContent = "Mohon lengkapi nama dan kehadiran.";
      }

      return;
    }

    if (!API_URL) {
      if (message) {
        message.textContent = "URL API belum tersedia.";
      }

      return;
    }

    const submitButton = form.querySelector('[type="submit"]');

    if (submitButton) {
      submitButton.disabled = true;
    }

    if (message) {
      message.textContent = "Mengirim konfirmasi...";
    }

    try {
      const body = new URLSearchParams({
        nama: name,
        kehadiran: attendance,
        jumlah_tamu: guestCount || "1",
        ucapan: note,
      });

      // Kirim data RSVP ke Google Apps Script.
      await fetch(API_URL, {
        method: "POST",
        mode: "no-cors",
        body: body,
      });

      if (message) {
        message.textContent =
          "Permintaan RSVP telah dikirim. Terima kasih, " + name + "!";
      }

      // Muat ulang ucapan dari Google Sheets.
      setTimeout(function () {
        loadWishes();
      }, 1500);

      // Mengisi kembali nama tamu dari URL jika tersedia.
      setGuestName();
    } catch (error) {
      console.error("Gagal mengirim RSVP:", error);

      if (message) {
        message.textContent = "Gagal mengirim RSVP. Silakan coba kembali.";
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
      }
    }
  });
}

/* =====================================================
   INITIALIZATION
===================================================== */

document.addEventListener("DOMContentLoaded", async function () {
  document.body.classList.add("no-scroll");

  // Nama tamu
  setGuestName();

  // Interaksi awal
  setupOpening();
  setupRSVP();

  // Muat ucapan lama dari Google Sheets.
  loadWishes();

  try {
    // Ambil data Google Sheets.
    weddingData = await getWeddingData();

    console.log("Data Google Sheets berhasil dimuat:", weddingData);

    // Terapkan data ke undangan.
    applyWeddingData();
  } catch (error) {
    console.error("Gagal memuat data undangan:", error);

    alert("Data undangan gagal dimuat. Periksa URL API dan koneksi.");
  }

  // Musik
  setupMusic();
});

/* =========================================
   PROTEKSI GALERI
========================================= */

document.addEventListener("DOMContentLoaded", function () {
  const galleryImages = document.querySelectorAll(".gallery-grid img");

  galleryImages.forEach(function (img) {
    img.setAttribute("draggable", "false");

    img.addEventListener("contextmenu", function (event) {
      event.preventDefault();
    });

    img.addEventListener("dragstart", function (event) {
      event.preventDefault();
    });
  });
});

/* =====================================
   PERLINDUNGAN FOTO DARI AKSI KASUAL
===================================== */

document.addEventListener("contextmenu", function (event) {
  if (event.target.closest("img")) {
    event.preventDefault();
  }
});

document.addEventListener("dragstart", function (event) {
  if (event.target.closest("img")) {
    event.preventDefault();
  }
});

document.querySelectorAll("img").forEach(function (img) {
  img.setAttribute("draggable", "false");
});

function formatIntroDate(dateString) {
  const normalized = normalizeDate(dateString);
  if (!normalized) return "";

  const [year, month, day] = normalized.split("-");
  return `${day}.${month}.${year}`;
}