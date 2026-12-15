import { useEffect, useState } from "react";
import { galleryAPI } from "../api/services";
import { mediaUrl } from "../api/client";
import { bundledPhotos, mergeGalleryItems } from "../utils/galleryImages";

const bundledImageUrls = bundledPhotos.map((photo) => photo.media_path);

export default function useGalleryHeroImage() {
  const [images, setImages] = useState(bundledImageUrls);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let active = true;
    galleryAPI.getAll()
      .then(({ data }) => {
        const backendItems = Array.isArray(data) ? data : data?.items;
        if (!Array.isArray(backendItems)) {
          throw new Error("The gallery service returned an invalid response.");
        }

        const galleryImages = mergeGalleryItems(backendItems)
          .filter((item) => item?.media_type === "image" && item.media_path)
          .map((item) => item.isBundled ? item.media_path : mediaUrl(item.media_path))
          .filter(Boolean);

        if (active && galleryImages.length) setImages(galleryImages);
      })
      .catch((error) => {
        console.error("Error loading gallery for hero slideshow:", error);
        if (active) setImages(bundledImageUrls);
      });

    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (images.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % images.length);
    }, 6000);

    return () => window.clearInterval(intervalId);
  }, [images.length]);

  return images[activeIndex] || bundledImageUrls[0];
}
