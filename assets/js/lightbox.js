import PhotoSwipeLightbox from 'https://cdn.jsdelivr.net/npm/photoswipe@5.4.4/dist/photoswipe-lightbox.esm.min.js';

const imageElements = Array.from(document.querySelectorAll('#articleContent img'));

if (imageElements.length > 0) {
  const readPositiveInteger = (value) => {
    const number = Number.parseInt(value, 10);
    return Number.isFinite(number) && number > 0 ? number : 0;
  };

  const getImageData = (image) => ({
    src: image.currentSrc || image.src,
    msrc: image.currentSrc || image.src,
    width: readPositiveInteger(image.dataset.pswpWidth)
      || image.naturalWidth,
    height: readPositiveInteger(image.dataset.pswpHeight)
      || image.naturalHeight,
    alt: image.alt || '',
    element: image
  });

  const waitForImageDimensions = (image) => {
    const imageData = getImageData(image);
    if (imageData.width > 0 && imageData.height > 0) {
      return Promise.resolve(true);
    }

    if (image.complete) {
      return Promise.resolve(false);
    }

    return new Promise((resolve) => {
      const finish = () => {
        image.removeEventListener('load', finish);
        image.removeEventListener('error', finish);

        const loadedImageData = getImageData(image);
        resolve(loadedImageData.width > 0 && loadedImageData.height > 0);
      };

      image.addEventListener('load', finish);
      image.addEventListener('error', finish);
    });
  };

  const imageItems = imageElements.map(getImageData);

  const lightbox = new PhotoSwipeLightbox({
    dataSource: imageItems,
    pswpModule: () => import(
      'https://cdn.jsdelivr.net/npm/photoswipe@5.4.4/dist/photoswipe.esm.min.js'
    )
  });

  lightbox.addFilter('itemData', (itemData, index) => {
    Object.assign(itemData, getImageData(imageElements[index]));
    return itemData;
  });

  lightbox.addFilter('thumbEl', (thumbElement, itemData) => (
    itemData.element || thumbElement
  ));

  lightbox.addFilter('placeholderSrc', (placeholderSrc, content) => (
    content.data.msrc || placeholderSrc
  ));

  lightbox.on('uiRegister', () => {
    lightbox.pswp.ui.registerElement({
      name: 'custom-caption',
      order: 9,
      isButton: false,
      appendTo: 'root',
      onInit: (captionElement, photoSwipe) => {
        const updateCaption = () => {
          const caption = imageItems[photoSwipe.currIndex]?.alt || '';
          captionElement.textContent = caption;
          captionElement.hidden = caption.length === 0;
        };

        photoSwipe.on('change', updateCaption);
        updateCaption();
      }
    });
  });

  lightbox.init();

  imageElements.forEach((image, index) => {
    image.addEventListener('load', () => {
      Object.assign(imageItems[index], getImageData(image));
    });

    image.addEventListener('click', async (event) => {
      event.preventDefault();

      if (!await waitForImageDimensions(image)) {
        return;
      }

      Object.assign(imageItems[index], getImageData(image));
      lightbox.loadAndOpen(index);
    });
  });
}
