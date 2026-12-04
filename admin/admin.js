/* =========================================
   WEDDING ADMIN
   Dashboard + Photo Upload + Gallery + Preview
========================================= */

const STORAGE_KEY = "weddingInvitationData";

const form = document.getElementById("weddingForm");
const statusMessage = document.getElementById("statusMessage");
const previewFrame = document.getElementById("previewFrame");

let previewTimer = null;
let isLoadingData = false;

/* =========================================
   DEFAULT GALLERY PHOTOS
========================================= */

const defaultGalleryPhotos = {
  galleryPhoto1:
    "https://images.unsplash.com/photo-1519741497674-611481863552?w=900",
  galleryPhoto2:
    "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=900",
  galleryPhoto3:
    "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=900",
  galleryPhoto4:
    "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?w=900",
};

/* =========================================
   FIELD LIST
========================================= */

const fields = [
  "groomName",
  "brideName",
  "weddingDate",
  "tagline",
  "description",

  "groomFather",
  "groomMother",
  "brideFather",
  "brideMother",

  "groomPhoto",
  "bridePhoto",

  "groomInstagram",
  "brideInstagram",

  "galleryPhoto1",
  "galleryPhoto2",
  "galleryPhoto3",
  "galleryPhoto4",

  "akadDate",
  "akadTime",
  "akadVenue",
  "akadAddress",
  "akadMaps",

  "receptionDate",
  "receptionTime",
  "receptionVenue",
  "receptionAddress",
  "receptionMaps",

  "bankName",
  "accountNumber",
  "accountOwner",

  "musicUrl",
];

/* =========================================
   GET FORM DATA
========================================= */

function getFormData() {
  const data = {};

  fields.forEach(function (id) {
    const input = document.getElementById(id);

    if (input) {
      data[id] = input.value.trim();
    }
  });

  return data;
}

/* =========================================
   READ SAVED DATA
========================================= */

function getSavedData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return {};
    }

    return JSON.parse(saved) || {};
  } catch (error) {
    console.error("Gagal membaca data:", error);
    return {};
  }
}

/* =========================================
   SAVE DATA TO LOCAL STORAGE
========================================= */

function saveData(showMessage = true) {
  const data = getFormData();

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

    updateDashboardStats(data);

    if (showMessage) {
      showStatus("✓ Data undangan berhasil disimpan.", "success");
    }

    return true;
  } catch (error) {
    console.error("Gagal menyimpan data:", error);

    showStatus(
      "Gagal menyimpan. Ukuran foto mungkin terlalu besar. Coba gunakan foto yang lebih kecil.",
      "error",
    );

    return false;
  }
}

/* =========================================
   STATUS MESSAGE
========================================= */

function showStatus(message, type = "success") {
  if (!statusMessage) return;

  statusMessage.textContent = message;
  statusMessage.className = type;
}

/* =========================================
   DASHBOARD STATISTICS
========================================= */

function updateDashboardStats(data) {
  const groom = data.groomName || "";
  const bride = data.brideName || "";

  const couple = document.getElementById("statCouple");
  const date = document.getElementById("statDate");
  const status = document.getElementById("statStatus");

  if (couple) {
    couple.textContent =
      groom && bride ? `${groom} & ${bride}` : "Belum diatur";
  }

  if (date) {
    if (data.weddingDate) {
      const parsedDate = new Date(data.weddingDate + "T00:00:00");

      date.textContent = isNaN(parsedDate.getTime())
        ? "Tanggal tidak valid"
        : new Intl.DateTimeFormat("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }).format(parsedDate);
    } else {
      date.textContent = "Belum diatur";
    }
  }

  if (status) {
    status.textContent =
      groom && bride && data.weddingDate ? "Data tersedia" : "Belum lengkap";
  }
}

/* =========================================
   LOAD SAVED DATA INTO FORM
========================================= */

function loadFormData() {
  isLoadingData = true;

  const data = getSavedData();

  fields.forEach(function (id) {
    const input = document.getElementById(id);

    if (input && data[id] !== undefined) {
      input.value = data[id];
    }
  });

  // Foto mempelai
  updatePhotoPreview(
    "groomPhoto",
    "groomPhotoPreview",
    "groomPhotoUrl",
    "groomPhotoStatus",
  );

  updatePhotoPreview(
    "bridePhoto",
    "bridePhotoPreview",
    "bridePhotoUrl",
    "bridePhotoStatus",
  );

  // Foto galeri
  for (let i = 1; i <= 4; i++) {
    const fieldId = "galleryPhoto" + i;
    const previewId = "galleryPhoto" + i + "Preview";
    const statusId = "galleryPhoto" + i + "Status";

    const savedPhoto = data[fieldId];
    const preview = document.getElementById(previewId);
    const status = document.getElementById(statusId);

    if (preview) {
      preview.src = savedPhoto || defaultGalleryPhotos[fieldId];
    }

    if (status) {
      status.textContent = savedPhoto
        ? "Foto galeri berhasil dimuat."
        : "Menggunakan foto contoh.";
    }
  }

  updateDashboardStats(data);

  isLoadingData = false;
}

/* =========================================
   PHOTO PREVIEW
========================================= */

function updatePhotoPreview(hiddenId, previewId, urlId, statusId) {
  const hiddenInput = document.getElementById(hiddenId);
  const preview = document.getElementById(previewId);
  const urlInput = document.getElementById(urlId);
  const status = document.getElementById(statusId);

  if (!hiddenInput) return;

  const imageValue = hiddenInput.value;

  if (!imageValue) {
    if (status) {
      status.textContent = "Belum ada foto baru dipilih.";
    }

    return;
  }

  if (preview) {
    preview.src = imageValue;
  }

  if (urlInput && imageValue.startsWith("http")) {
    urlInput.value = imageValue;
  }

  if (status) {
    status.textContent = imageValue.startsWith("data:")
      ? "Foto berhasil dimuat dari perangkat."
      : "URL foto berhasil dimuat.";
  }
}

/* =========================================
   IMAGE COMPRESSION
========================================= */

function compressImage(file) {
  return new Promise(function (resolve, reject) {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("File bukan gambar."));
      return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {
      const image = new Image();

      image.onload = function () {
        const maxWidth = 1200;
        const maxHeight = 1200;

        let width = image.width;
        let height = image.height;

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);

          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement("canvas");

        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext("2d");

        if (!context) {
          reject(new Error("Tidak dapat memproses gambar."));
          return;
        }

        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, width, height);

        context.drawImage(image, 0, 0, width, height);

        const compressed = canvas.toDataURL("image/jpeg", 0.78);

        resolve(compressed);
      };

      image.onerror = function () {
        reject(new Error("Gambar tidak dapat dibaca."));
      };

      image.src = event.target.result;
    };

    reader.onerror = function () {
      reject(new Error("Gagal membaca file gambar."));
    };

    reader.readAsDataURL(file);
  });
}

/* =========================================
   HANDLE PHOTO UPLOAD
========================================= */

async function handlePhotoUpload(
  fileInputId,
  hiddenId,
  previewId,
  urlInputId,
  statusId,
) {
  const fileInput = document.getElementById(fileInputId);
  const hiddenInput = document.getElementById(hiddenId);
  const preview = document.getElementById(previewId);
  const urlInput = urlInputId ? document.getElementById(urlInputId) : null;
  const status = document.getElementById(statusId);

  if (!fileInput || !hiddenInput) return;

  const file = fileInput.files[0];

  if (!file) return;

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    showStatus("Gunakan file JPG, PNG, atau WEBP.", "error");
    fileInput.value = "";
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    showStatus("Ukuran foto maksimal 10 MB sebelum dikompres.", "error");
    fileInput.value = "";
    return;
  }

  if (status) {
    status.textContent = "Sedang memproses foto...";
  }

  try {
    const compressedImage = await compressImage(file);

    hiddenInput.value = compressedImage;

    if (preview) {
      preview.src = compressedImage;
    }

    if (urlInput) {
      urlInput.value = "";
    }

    if (status) {
      status.textContent = "Foto berhasil dipilih dan dikompres.";
    }

    const saved = saveData(false);

    if (saved) {
      schedulePreviewRefresh();

      showStatus(
        "Foto berhasil dimuat dan tersimpan sebagai draft.",
        "success",
      );
    }
  } catch (error) {
    console.error(error);

    showStatus("Gagal memproses foto. Coba gambar lain.", "error");

    if (status) {
      status.textContent = "Gagal memproses foto.";
    }
  } finally {
    fileInput.value = "";
  }
}

/* =========================================
   HANDLE PHOTO URL
========================================= */

function setupPhotoUrl(urlInputId, hiddenId, previewId, statusId) {
  const urlInput = document.getElementById(urlInputId);
  const hiddenInput = document.getElementById(hiddenId);
  const preview = document.getElementById(previewId);
  const status = document.getElementById(statusId);

  if (!urlInput || !hiddenInput) return;

  urlInput.addEventListener("input", function () {
    const url = urlInput.value.trim();

    if (!url) {
      hiddenInput.value = "";
      schedulePreviewRefresh();
      return;
    }

    try {
      const parsedUrl = new URL(url);

      if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
        throw new Error("URL tidak valid.");
      }

      hiddenInput.value = parsedUrl.href;

      if (preview) {
        preview.src = parsedUrl.href;
      }

      if (status) {
        status.textContent = "URL foto sedang digunakan.";
      }

      saveData(false);
      schedulePreviewRefresh();
    } catch (error) {
      if (status) {
        status.textContent = "Masukkan URL gambar yang valid.";
      }
    }
  });
}

/* =========================================
   LIVE PREVIEW
========================================= */

function refreshPreview() {
  if (!previewFrame) return;

  const saved = saveData(false);

  if (!saved) return;

  previewFrame.src = "../index.html?preview=" + Date.now();
}

function schedulePreviewRefresh() {
  if (isLoadingData) return;

  clearTimeout(previewTimer);

  previewTimer = setTimeout(function () {
    refreshPreview();
  }, 900);
}

/* =========================================
   AUTO SAVE DRAFT WHEN INPUT CHANGES
========================================= */

function setupAutoSave() {
  fields.forEach(function (id) {
    const input = document.getElementById(id);

    if (!input) return;

    input.addEventListener("input", function () {
      if (isLoadingData) return;

      saveData(false);
      schedulePreviewRefresh();
    });

    input.addEventListener("change", function () {
      if (isLoadingData) return;

      saveData(false);
      schedulePreviewRefresh();
    });
  });
}

/* =========================================
   MAIN FORM SUBMIT
========================================= */

if (form) {
  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const saved = saveData(true);

    if (saved) {
      refreshPreview();
    }
  });
}

/* =========================================
   RESET FORM
========================================= */

const resetButton = document.getElementById("resetButton");

if (resetButton) {
  resetButton.addEventListener("click", function () {
    const confirmation = confirm(
      "Apakah kamu yakin ingin menghapus seluruh data undangan yang tersimpan?",
    );

    if (!confirmation) return;

    clearTimeout(previewTimer);

    form.reset();

    localStorage.removeItem(STORAGE_KEY);

    // Reset foto mempelai
    document.getElementById("groomPhoto").value = "";
    document.getElementById("bridePhoto").value = "";

    document.getElementById("groomPhotoPreview").src =
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800";

    document.getElementById("bridePhotoPreview").src =
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800";

    document.getElementById("groomPhotoStatus").textContent =
      "Belum ada foto baru dipilih.";

    document.getElementById("bridePhotoStatus").textContent =
      "Belum ada foto baru dipilih.";

    // Reset galeri
    for (let i = 1; i <= 4; i++) {
      const fieldId = "galleryPhoto" + i;
      const previewId = "galleryPhoto" + i + "Preview";
      const statusId = "galleryPhoto" + i + "Status";

      const hiddenInput = document.getElementById(fieldId);
      const preview = document.getElementById(previewId);
      const status = document.getElementById(statusId);

      if (hiddenInput) {
        hiddenInput.value = "";
      }

      if (preview) {
        preview.src = defaultGalleryPhotos[fieldId];
      }

      if (status) {
        status.textContent = "Menggunakan foto contoh.";
      }
    }

    updateDashboardStats({});

    showStatus("Form berhasil dikosongkan.", "success");

    refreshPreview();
  });
}

/* =========================================
   MANUAL PREVIEW REFRESH
========================================= */

const refreshButton = document.getElementById("refreshPreview");

if (refreshButton) {
  refreshButton.addEventListener("click", function () {
    refreshPreview();

    showStatus("Preview berhasil diperbarui.", "success");
  });
}

/* =========================================
   SIDEBAR ACTIVE MENU
========================================= */

document.querySelectorAll(".sidebar-nav .menu").forEach(function (link) {
  link.addEventListener("click", function () {
    document.querySelectorAll(".sidebar-nav .menu").forEach(function (item) {
      item.classList.remove("active");
    });

    link.classList.add("active");
  });
});

/* =========================================
   INITIALIZE
========================================= */

document.addEventListener("DOMContentLoaded", function () {
  // Ambil data sebelumnya
  loadFormData();

  // Upload foto mempelai pria
  const groomFile = document.getElementById("groomPhotoFile");

  if (groomFile) {
    groomFile.addEventListener("change", function () {
      handlePhotoUpload(
        "groomPhotoFile",
        "groomPhoto",
        "groomPhotoPreview",
        "groomPhotoUrl",
        "groomPhotoStatus",
      );
    });
  }

  // Upload foto mempelai wanita
  const brideFile = document.getElementById("bridePhotoFile");

  if (brideFile) {
    brideFile.addEventListener("change", function () {
      handlePhotoUpload(
        "bridePhotoFile",
        "bridePhoto",
        "bridePhotoPreview",
        "bridePhotoUrl",
        "bridePhotoStatus",
      );
    });
  }

  // URL foto mempelai
  setupPhotoUrl(
    "groomPhotoUrl",
    "groomPhoto",
    "groomPhotoPreview",
    "groomPhotoStatus",
  );

  setupPhotoUrl(
    "bridePhotoUrl",
    "bridePhoto",
    "bridePhotoPreview",
    "bridePhotoStatus",
  );

  // Upload empat foto galeri
  for (let i = 1; i <= 4; i++) {
    const fileInputId = "galleryPhoto" + i + "File";
    const hiddenId = "galleryPhoto" + i;
    const previewId = "galleryPhoto" + i + "Preview";
    const statusId = "galleryPhoto" + i + "Status";

    const fileInput = document.getElementById(fileInputId);

    if (fileInput) {
      fileInput.addEventListener("change", function () {
        handlePhotoUpload(fileInputId, hiddenId, previewId, null, statusId);
      });
    }
  }

  // Auto save dan live preview
  setupAutoSave();

  // Preview awal
  setTimeout(function () {
    refreshPreview();
  }, 500);
});
