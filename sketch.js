const HEART_FILES = [
  "assets/heart0.jpg",
  "assets/heart1.jpg",
  "assets/heart2.jpg",
  "assets/heart3.jpg",
];

const HEART_CROP = [500, 60, 1100, 1480];
const HEART_SCALE = 0.11;

let heartFrames = [];
let hearts = []; // each item: { x, y, frame, offset, alpha }

async function setup() {
  createCanvas(800, 500);

  const imagePromises = HEART_FILES.map((filePath) => loadImage(filePath));
  const scannedImages = await Promise.all(imagePromises);

  eraseBackground(scannedImages, 15);
  heartFrames = crop(scannedImages, ...HEART_CROP);
}

function draw() {
  background(255);

  if (heartFrames.length === 0) return;

  for (let i = hearts.length - 1; i >= 0; i--) {
    let h = hearts[i];
    let last = heartFrames.length - 1;
    let idx = floor(constrain(h.frame, 0, last));

    push();
    imageMode(CENTER);
    tint(255, h.alpha);
    image(
      heartFrames[idx],
      h.x,
      h.y,
      heartFrames[0].width * HEART_SCALE,
      heartFrames[0].height * HEART_SCALE
    );
    pop();

    if (h.frame < last) {
      h.frame += 0.12;
    } else {
      h.y -= 1;
      h.x += sin(frameCount * 0.05 + h.offset) * 0.6;
      h.alpha -= 1.5;
    }

    if (h.alpha <= 0) {
      hearts.splice(i, 1);
    }
  }
}

function mousePressed() {
  if (heartFrames.length === 0) return;
  hearts.push({
    x: mouseX,
    y: mouseY,
    frame: 0,
    offset: random(TWO_PI),
    alpha: 255,
  });
}

// Course template helper functions
function crop(images, x, y, width, height) {
  const croppedImages = [];

  for (let imageIndex = 0; imageIndex < images.length; imageIndex++) {
    croppedImages.push(images[imageIndex].get(x, y, width, height));
  }

  return croppedImages;
}

function eraseBackground(images, threshold = 10) {
  for (let imageIndex = 0; imageIndex < images.length; imageIndex++) {
    const currentImage = images[imageIndex];
    currentImage.loadPixels();

    for (let pixelIndex = 0; pixelIndex < currentImage.pixels.length; pixelIndex += 4) {
      let distanceFromWhite = 255 - currentImage.pixels[pixelIndex];
      distanceFromWhite += 255 - currentImage.pixels[pixelIndex + 1];
      distanceFromWhite += 255 - currentImage.pixels[pixelIndex + 2];

      if (distanceFromWhite < threshold) {
        currentImage.pixels[pixelIndex + 3] = 0;
      }
    }

    currentImage.updatePixels();
  }
}
