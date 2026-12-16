// LIVING SKETCHES - heart that draws itself
// Click to spawn a heart: it draws itself (4 hand-drawn frames), then floats up and fades.

const HEART_FILES = [
  "assets/heart0.jpg",
  "assets/heart1.jpg",
  "assets/heart2.jpg",
  "assets/heart3.jpg",
];
// one crop box used for ALL frames, so the position never jumps (x, y, w, h in scan pixels)
const HEART_CROP = [500, 60, 1100, 1480];
const HEART_SCALE = 0.11;

// SECOND OBJECT (required by the rubric): draw 3+ frames of something else,
// save them as assets/second0.jpg, second1.jpg, ... and list them here.
const SECOND_FILES = [];
const SECOND_CROP = [0, 0, 600, 450]; // adjust to where your drawing sits
const SECOND_SCALE = 0.25;
// ======================

let heartFrames = [];
let secondFrames = [];
let hearts = []; // each: {x, y, t, offset, alpha}
let second = { x: 200, y: 250, frame: 0 };

async function setup() {
  createCanvas(800, 500);

  // load everything at once
  const heartPromises = HEART_FILES.map((f) => loadImage(f));
  const secondPromises = SECOND_FILES.map((f) => loadImage(f));
  const heartScans = await Promise.all(heartPromises);
  const secondScans = await Promise.all(secondPromises);

  eraseBackground(heartScans, 20);
  heartFrames = crop(heartScans, ...HEART_CROP);

  if (secondScans.length > 0) {
    eraseBackground(secondScans, 20);
    secondFrames = crop(secondScans, ...SECOND_CROP);
  }

  imageMode(CENTER);
}

function draw() {
  background(255);
  if (heartFrames.length === 0) return; // still loading

  // ---- second object: follows the mouse, loops its frames ----
  if (secondFrames.length > 0) {
    second.x = lerp(second.x, mouseX, 0.04);
    second.y = lerp(second.y, mouseY, 0.04);
    let si = floor(frameCount / 10) % secondFrames.length;
    image(
      secondFrames[si],
      second.x,
      second.y,
      secondFrames[0].width * SECOND_SCALE,
      secondFrames[0].height * SECOND_SCALE
    );
  }

  // ---- hearts: array of instances, each with its own properties ----
  for (let i = hearts.length - 1; i >= 0; i--) {
    let h = hearts[i];
    let last = heartFrames.length - 1;

    if (h.t < last) {
      // phase 1: the heart draws itself, frame by frame
      h.t += 0.08;
    } else {
      // phase 2: it floats up with a sin() wobble and fades out
      h.y -= 1;
      h.x += sin(frameCount * 0.05 + h.offset) * 0.6;
      h.alpha -= 1.5;
    }

    let idx = constrain(floor(h.t), 0, last);
    push();
    tint(255, h.alpha);
    image(
      heartFrames[idx],
      h.x,
      h.y,
      heartFrames[0].width * HEART_SCALE,
      heartFrames[0].height * HEART_SCALE
    );
    pop();

    if (h.alpha <= 0) hearts.splice(i, 1);
  }

  fill(120);
  noStroke();
  textSize(12);
  text("click to draw a heart", 10, height - 10);
}

function mousePressed() {
  if (heartFrames.length === 0) return;
  hearts.push({ x: mouseX, y: mouseY, t: 0, offset: random(TWO_PI), alpha: 255 });
}

// IMAGE PROCESSING FUNCTIONS (from the course template - don't modify)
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