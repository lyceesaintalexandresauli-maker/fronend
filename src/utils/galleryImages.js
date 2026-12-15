const bundledPhotoAssets = import.meta.glob("../assets/trade-gallery/*.jpg", {
  eager: true,
  import: "default",
  query: "?url",
});

export const bundledPhotos = Object.entries(bundledPhotoAssets)
  .sort(([pathA], [pathB]) => pathA.localeCompare(pathB, undefined, { numeric: true }))
  .map(([path, mediaPath], index) => ({
    id: `bundled-photo-${path.split("/").pop()}`,
    title: `School photo ${String(index + 1).padStart(2, "0")}`,
    description: "A photograph from the Lycée Saint Alexandre Sauli school community.",
    media_path: mediaPath,
    media_type: "image",
    isBundled: true,
  }));

export const mergeGalleryItems = (backendItems) => {
  const imageFileNames = new Set(
    backendItems
      .filter((item) => item?.media_type === "image" && item.media_path)
      .map((item) => String(item.media_path).split(/[\\/]/).pop().toLocaleLowerCase())
  );

  return [
    ...backendItems,
    ...bundledPhotos.filter((photo) => {
      const fileName = photo.id.slice("bundled-photo-".length).toLocaleLowerCase();
      return !imageFileNames.has(fileName);
    }),
  ];
};
