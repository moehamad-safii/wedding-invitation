/* =========================================
   GOOGLE SHEETS API
========================================= */

// URL API diambil dari parameter ?api=
// URL API Google Apps Script
const API_URL = "https://script.google.com/macros/s/AKfycbwNzU35B1q2CqiL3LerZj-g4Wk0_vYYYu1d9ugrlt815Y6rscz5sJQRS-NZlnJDlLQB/exec";

// Mengambil parameter nama tamu
const params = new URLSearchParams(window.location.search);
let weddingData = {};

// Mengambil data menggunakan JSONP
function getWeddingData() {
  return new Promise((resolve, reject) => {
    if (!API_URL) {
      reject(new Error("URL API belum dimasukkan ke alamat website."));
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

/* =========================================
   HELPER FUNCTIONS
========================================= */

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

function setImage(id, value) {
  const img = document.getElementById(id);

  if (!img || !value) return;

  let imageUrl = String(value).trim();

  // Ubah link Google Drive menjadi URL thumbnail gambar.
  // File Google Drive harus disetel:
  // Anyone with the link - Viewer.
  const driveFileMatch = imageUrl.match(
    /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/,
  );

  const driveThumbnailMatch = imageUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/);

  if (driveFileMatch) {
    imageUrl = `https://drive.google.com/thumbnail?id=${driveFileMatch[1]}&sz=w1200`;
  } else if (
    imageUrl.includes("drive.google.com/thumbnail") &&
    driveThumbnailMatch
  ) {
    imageUrl = `https://drive.google.com/thumbnail?id=${driveThumbnailMatch[1]}&sz=w1200`;
  }

  const isBase64Image = /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(
    imageUrl,
  );

  const isWebUrl = /^https?:\/\//i.test(imageUrl);

  if (!isBase64Image && !isWebUrl) {
    console.warn("Format foto tidak valid:", id, imageUrl);
    return;
  }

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

function setSafeLink(id, url) {
  const element = document.getElementById(id);

  if (!element || !url) {
    return;
  }

  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
      element.href = parsedUrl.href;
    }
  } catch (error) {
    console.warn("URL lokasi tidak valid:", url);
  }
}

function formatDate(dateString) {
  if (!dateString) {
    return "";
  }

  const date = new Date(dateString + "T00:00:00");

  if (isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatHeroDate(dateString) {
  if (!dateString) {
    return "";
  }

  const date = new Date(dateString + "T00:00:00");

  if (isNaN(date.getTime())) {
    return "";
  }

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
  if (!dateString) {
    return "";
  }

  const date = new Date(dateString + "T00:00:00");

  if (isNaN(date.getTime())) {
    return "";
  }

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = String(date.getFullYear()).slice(-2);

  return `${day}.${month}.${year}`;
}

function formatOpeningDate(dateString) {
  if (!dateString) {
    return "";
  }

  const date = new Date(dateString + "T00:00:00");

  if (isNaN(date.getTime())) {
    return "";
  }

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day} . ${month} . ${year}`;
}

function formatTime(timeString) {
  if (!timeString) {
    return "";
  }

  return String(timeString)
    .replace(/:/g, ".")
    .replace(/\s*-\s*/g, " - ");
}

/* =========================================
   APPLY GOOGLE SHEETS DATA TO INVITATION
========================================= */

function applyWeddingData() {
  const groom = weddingData.groomName || "Alex";
  const bride = weddingData.brideName || "Amanda";

  const weddingDate = weddingData.weddingDate || "";

  // Judul halaman
  document.title = `Undangan Pernikahan ${groom} & ${bride}`;

  // Nama mempelai
  setText("openingGroom", groom);
  setText("openingBride", bride);

  setText("heroGroom", groom);
  setText("heroBride", bride);

  setText("footerGroom", groom);
  setText("footerBride", bride);

  setText("navGroom", groom.charAt(0));
  setText("navBride", bride.charAt(0));

  // Tanggal utama
  if (weddingDate) {
    setText("openingDate", formatOpeningDate(weddingDate));
    setText("heroDate", formatHeroDate(weddingDate));
    setText("introDate", formatShortDate(weddingDate));
  }

  // Deskripsi undangan
  setText("weddingDescription", weddingData.description);

  // Foto mempelai
  setImage("groomImage", weddingData.groomPhoto);
  setImage("brideImage", weddingData.bridePhoto);

  // Foto galeri
  setImage("galleryImage1", weddingData.galleryPhoto1);
  setImage("galleryImage2", weddingData.galleryPhoto2);
  setImage("galleryImage3", weddingData.galleryPhoto3);
  setImage("galleryImage4", weddingData.galleryPhoto4);

  // Nama lengkap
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
}

/* =========================================
   GUEST NAME FROM WHATSAPP LINK
========================================= */

function setGuestName() {
  const params = new URLSearchParams(window.location.search);
  const guest = params.get("to");

  if (!guest) {
    return;
  }

  const safeGuest = guest.trim().slice(0, 100);

  if (!safeGuest) {
    return;
  }

  setText("guest-name", safeGuest);

  const rsvpName = document.getElementById("rsvpName");

  if (rsvpName) {
    rsvpName.value = safeGuest;
  }
}

/* =========================================
   WEDDING MUSIC PLAYER
========================================= */

let weddingAudio = null;
let musicButton = null;
let musicIcon = null;

// Memperbarui tampilan tombol musik
function updateMusicButton() {
  if (!weddingAudio || !musicButton || !musicIcon) {
    return;
  }

  const isPlaying = !weddingAudio.paused;

  musicIcon.textContent = isPlaying ? "Ⅱ" : "♫";

  musicButton.classList.toggle("playing", isPlaying);

  musicButton.setAttribute(
    "aria-label",
    isPlaying ? "Jeda musik" : "Putar musik",
  );

  musicButton.setAttribute("title", isPlaying ? "Jeda musik" : "Putar musik");
}

// Memutar musik
async function playWeddingMusic() {
  if (!weddingAudio) {
    console.error("Audio belum diinisialisasi.");
    return;
  }

  try {
    await weddingAudio.play();
    updateMusicButton();
    console.log("Musik berhasil diputar.");
  } catch (error) {
    console.error("Musik gagal diputar:", error.name, error.message);
  }
}

// Mengatur pemutar musik
function setupMusic() {
  weddingAudio = document.getElementById("weddingMusic");
  musicButton = document.getElementById("musicToggle");
  musicIcon = document.getElementById("musicIcon");

  if (!weddingAudio || !musicButton || !musicIcon) {
    console.error("Elemen musik tidak ditemukan di HTML.");
    return;
  }

  // Ambil alamat musik dari Google Sheets
  let musicUrl = String(weddingData.musicUrl || "").trim();

  // Gunakan file lokal jika URL belum diisi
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
    console.warn(
      "URL musik tidak valid. Menggunakan file lokal assets/musik/lagu.mp3.",
    );

    parsedUrl = new URL("assets/musik/lagu.mp3", window.location.href);
  }

  weddingAudio.src = parsedUrl.href;
  weddingAudio.loop = true;
  weddingAudio.volume = 0.5;
  weddingAudio.preload = "auto";

  musicButton.hidden = false;
  musicButton.style.display = "flex";

  console.log("Alamat musik:", weddingAudio.src);

  musicIcon.textContent = "♫";

  weddingAudio.addEventListener("play", updateMusicButton);
  weddingAudio.addEventListener("pause", updateMusicButton);
  weddingAudio.addEventListener("ended", updateMusicButton);

  // Tombol play/pause
  musicButton.onclick = function () {
    if (weddingAudio.paused) {
      playWeddingMusic();
    } else {
      weddingAudio.pause();
    }
  };

  updateMusicButton();

  console.log("Pemutar musik berhasil diinisialisasi.");
  console.log("Sumber musik:", weddingAudio.src);
}

/* =========================================
   OPEN INVITATION
========================================= */

function setupOpening() {
  const openButton = document.getElementById("openInvitation");
  const openingScreen = document.getElementById("openingScreen");

  if (!openButton || !openingScreen) {
    return;
  }

  openButton.addEventListener("click", function () {
    openingScreen.classList.add("hide");

    document.body.classList.remove("no-scroll");

    // Musik dimulai setelah tamu membuka undangan
    playWeddingMusic();
  });
}

/* =========================================
   COUNTDOWN
========================================= */

let countdownInterval = null;

function startCountdown() {
  if (countdownInterval) {
    clearInterval(countdownInterval);
  }

  const targetDate = weddingData.akadDate || weddingData.weddingDate;

  if (!targetDate) {
    return;
  }

  const targetTime = weddingData.akadTime || "08:00";
  const timeParts = targetTime.split(":");

  const hour = parseInt(timeParts[0], 10) || 0;
  const minute = parseInt(timeParts[1], 10) || 0;

  const target = new Date(
    `${targetDate}T${String(hour).padStart(2, "0")}:${String(minute).padStart(
      2,
      "0",
    )}:00+07:00`,
  ).getTime();

  if (isNaN(target)) {
    return;
  }

  function updateCountdown() {
    const now = Date.now();
    const difference = target - now;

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

/* =========================================
   COPY BANK ACCOUNT
========================================= */

async function copyAccount() {
  const accountElement = document.getElementById("accountNumber");

  if (!accountElement) {
    return;
  }

  const accountNumber = accountElement.textContent.trim();

  if (!accountNumber) {
    alert("Nomor rekening belum tersedia.");
    return;
  }

  try {
    await navigator.clipboard.writeText(accountNumber);
    alert("Nomor rekening berhasil disalin!");
  } catch (error) {
    // Fallback untuk browser yang tidak mendukung Clipboard API
    const temporaryInput = document.createElement("textarea");

    temporaryInput.value = accountNumber;
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";

    document.body.appendChild(temporaryInput);

    temporaryInput.select();

    try {
      const success = document.execCommand("copy");

      if (success) {
        alert("Nomor rekening berhasil disalin!");
      } else {
        alert("Tidak dapat menyalin nomor rekening.");
      }
    } catch (copyError) {
      alert("Tidak dapat menyalin nomor rekening.");
    }

    temporaryInput.remove();
  }
}

// Agar tombol onclick di HTML dapat memanggil fungsi ini
window.copyAccount = copyAccount;

/* =========================================
   RSVP GOOGLE SHEETS
========================================= */

function setupRSVP() {
  const form = document.getElementById("rsvpForm");
  const message = document.getElementById("rsvpMessage");

  if (!form) return;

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

      // Mengirim data ke Google Apps Script.
      // no-cors berarti respons tidak dapat dibaca browser.
      await fetch(API_URL, {
        method: "POST",
        mode: "no-cors",
        body: body,
      });

      if (message) {
        message.textContent =
          "Permintaan RSVP telah dikirim. Terima kasih, " + name + "!";
      }

      form.reset();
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

/* =========================================
   INITIALIZATION
========================================= */

document.addEventListener("DOMContentLoaded", async function () {
  document.body.classList.add("no-scroll");

  try {
    // Ambil data dari Google Sheets
    weddingData = await getWeddingData();

    console.log("Data Google Sheets berhasil dimuat:", weddingData);

    // Terapkan data ke website
    applyWeddingData();
  } catch (error) {
    console.error("Gagal memuat data undangan:", error);

    alert("Data undangan gagal dimuat. Periksa URL API dan koneksi.");
  }

  // Nama tamu
  setGuestName();

  // Musik
  setupMusic();

  // Tombol buka undangan
  setupOpening();

  // RSVP
  setupRSVP();
});
