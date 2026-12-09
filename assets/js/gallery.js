/* =====================================================
   WEDDING GALLERY
   Mengambil 4 foto dari Google Sheets
===================================================== */

(function () {
  const galleryConfig = [
    {
      id: "galleryImage1",
      key: "galleryPhoto1",
      title: "Our Beginning",
    },
    {
      id: "galleryImage2",
      key: "galleryPhoto2",
      title: "Beautiful Moment",
    },
    {
      id: "galleryImage3",
      key: "galleryPhoto3",
      title: "Together Forever",
    },
    {
      id: "galleryImage4",
      key: "galleryPhoto4",
      title: "Our Memories",
    },
  ];

  // Mengubah link Google Drive menjadi thumbnail
  function convertImageUrl(value) {
    if (!value) return "";

    let imageUrl = String(value).trim();

    const driveFileMatch = imageUrl.match(
      /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/,
    );

    const driveIdMatch = imageUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/);

    if (driveFileMatch) {
      imageUrl = `https://drive.google.com/thumbnail?id=${driveFileMatch[1]}&sz=w1200`;
    } else if (
      imageUrl.includes("drive.google.com/thumbnail") &&
      driveIdMatch
    ) {
      imageUrl = `https://drive.google.com/thumbnail?id=${driveIdMatch[1]}&sz=w1200`;
    }

    return imageUrl;
  }

  // Menampilkan foto ke HTML
  function renderWeddingGallery(data) {
    if (!data) {
      console.warn("Data galeri belum tersedia.");
      return;
    }

    galleryConfig.forEach(function (photo) {
      const image = document.getElementById(photo.id);

      if (!image) {
        console.warn("Elemen galeri tidak ditemukan:", photo.id);
        return;
      }

      const photoUrl = data[photo.key];

      if (!photoUrl || !String(photoUrl).trim()) {
        console.warn("URL foto belum diisi:", photo.key);
        return;
      }

      const imageUrl = convertImageUrl(photoUrl);

      image.alt = photo.title;
      image.loading = "lazy";
      image.referrerPolicy = "no-referrer";

      image.onload = function () {
        image.style.display = "block";

        console.log("Galeri berhasil dimuat:", photo.id);
      };

      image.onerror = function () {
        console.error("Galeri gagal dimuat:", photo.id, imageUrl);
      };

      image.src = imageUrl;
    });
  }

  // Supaya bisa dipanggil dari script.js
  window.renderWeddingGallery = renderWeddingGallery;
})();
