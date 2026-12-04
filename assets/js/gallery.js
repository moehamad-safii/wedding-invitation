// ==============================
// KONFIGURASI FOTO GALERI
// ==============================

const galleryPhotos = [
  {
    image: "assets/images/gallery/photo-1.jpg",
    title: "Our Beginning",
  },

  {
    image: "assets/images/gallery/photo-2.jpg",
    title: "Beautiful Moment",
  },

  {
    image: "assets/images/gallery/photo-3.jpg",
    title: "Together Forever",
  },

  {
    image: "assets/images/gallery/photo-4.jpg",
    title: "Our Memories",
  },

  {
    image: "assets/images/gallery/photo-5.jpg",
    title: "Love Story",
  },

  {
    image: "assets/images/gallery/photo-6.jpg",
    title: "Our Journey",
  },
];

// ==============================
// MENAMPILKAN FOTO
// ==============================

const galleryGrid = document.getElementById("galleryGrid");

galleryPhotos.forEach(function (photo) {
  const item = document.createElement("div");

  item.className = "gallery-item";

  const image = document.createElement("img");

  image.src = photo.image;

  image.alt = photo.title;

  image.loading = "lazy";

  image.onerror = function () {
    this.style.display = "none";
  };

  item.appendChild(image);

  galleryGrid.appendChild(item);
});
