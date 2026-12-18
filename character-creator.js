import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const view = document.getElementById("character-view");
const loading = document.getElementById("loading");

const state = {
  gender: "male",
  skin: "#e7b98f",
  hairStyle: "short",
  hairColor: "#332018",
  beardStyle: "none"
};

const scene = new THREE.Scene();
scene.background = new THREE.Color("#28201d");
scene.fog = new THREE.Fog("#28201d", 8, 18);

const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
camera.position.set(0, 2.2, 7.8);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
view.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.55, 0);
controls.enableDamping = true;
controls.minDistance = 5;
controls.maxDistance = 10;
controls.minPolarAngle = Math.PI * 0.25;
controls.maxPolarAngle = Math.PI * 0.58;

scene.add(new THREE.HemisphereLight(0xffe6c4, 0x33232a, 2.0));
const keyLight = new THREE.DirectionalLight(0xffdfb0, 3.2);
keyLight.position.set(-3, 7, 5);
keyLight.castShadow = true;
scene.add(keyLight);
const rimLight = new THREE.DirectionalLight(0x9dabc9, 2.0);
rimLight.position.set(4, 4, -4);
scene.add(rimLight);

const floor = new THREE.Mesh(
  new THREE.CircleGeometry(5, 64),
  new THREE.MeshStandardMaterial({ color: 0x40352b, roughness: 1 })
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.04;
floor.receiveShadow = true;
scene.add(floor);

const platform = new THREE.Mesh(
  new THREE.CylinderGeometry(1.05, 1.18, 0.16, 48),
  new THREE.MeshStandardMaterial({ color: 0x51402f, roughness: 0.82, metalness: 0.12 })
);
platform.position.y = 0.04;
platform.castShadow = true;
platform.receiveShadow = true;
scene.add(platform);

const avatar = new THREE.Group();
scene.add(avatar);

function material(color, roughness = 0.82, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}
function ellipsoid(parent, color, position, scale, segments = 24) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, segments, segments), material(color));
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function limb(parent, color, start, end, radiusTop, radiusBottom) {
  const a = new THREE.Vector3(...start), b = new THREE.Vector3(...end);
  const direction = new THREE.Vector3().subVectors(b, a);
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop, radiusBottom, direction.length(), 16),
    material(color)
  );
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function buildAvatar() {
  avatar.clear();
  const skin = state.skin;
  const hair = state.hairColor;
  const cloth = state.gender === "female" ? "#604044" : "#67513a";
  const darkCloth = "#29252a";
  const boots = "#211b1a";

  // Ноги и сапоги
  limb(avatar, darkCloth, [-0.19, 0.88, 0], [-0.22, 0.22, 0], 0.105, 0.14);
  limb(avatar, darkCloth, [0.19, 0.88, 0], [0.22, 0.22, 0], 0.105, 0.14);
  ellipsoid(avatar, boots, [-0.22, 0.14, 0.08], [0.14, 0.13, 0.25]);
  ellipsoid(avatar, boots, [0.22, 0.14, 0.08], [0.14, 0.13, 0.25]);

  // Тело, пояс и простая туника
  ellipsoid(avatar, cloth, [0, 1.38, 0], state.gender === "female" ? [0.39, 0.57, 0.24] : [0.43, 0.55, 0.25]);
  ellipsoid(avatar, darkCloth, [0, 1.02, 0], [0.34, 0.12, 0.22]);
  ellipsoid(avatar, "#49372b", [0, 1.04, 0.02], [0.37, 0.055, 0.24]);

  // Руки и кисти
  limb(avatar, cloth, [-0.39, 1.72, 0], [-0.58, 1.12, 0.02], 0.12, 0.085);
  limb(avatar, cloth, [0.39, 1.72, 0], [0.58, 1.12, 0.02], 0.12, 0.085);
  ellipsoid(avatar, skin, [-0.58, 1.08, 0.03], [0.085, 0.12, 0.08]);
  ellipsoid(avatar, skin, [0.58, 1.08, 0.03], [0.085, 0.12, 0.08]);

  // Шея, голова и уши
  limb(avatar, skin, [0, 1.78, 0], [0, 1.98, 0], 0.105, 0.105);
  ellipsoid(avatar, skin, [0, 2.18, 0], [0.235, 0.30, 0.22], 32);
  ellipsoid(avatar, skin, [-0.235, 2.18, 0], [0.055, 0.09, 0.055]);
  ellipsoid(avatar, skin, [0.235, 2.18, 0], [0.055, 0.09, 0.055]);

  // Глаза, брови и нос (лицо направлено к +Z)
  ellipsoid(avatar, "#eee1ca", [-0.085, 2.22, 0.195], [0.038, 0.023, 0.018]);
  ellipsoid(avatar, "#eee1ca", [0.085, 2.22, 0.195], [0.038, 0.023, 0.018]);
  ellipsoid(avatar, "#39251e", [-0.085, 2.22, 0.211], [0.014, 0.019, 0.009]);
  ellipsoid(avatar, "#39251e", [0.085, 2.22, 0.211], [0.014, 0.019, 0.009]);
  ellipsoid(avatar, skin, [0, 2.13, 0.218], [0.035, 0.07, 0.045]);
  ellipsoid(avatar, "#70433b", [0, 2.055, 0.205], [0.055, 0.012, 0.012]);

  // Волосы: пока процедурные формы, позже заменим полноценной моделью с ригом
  if (state.hairStyle !== "bald") {
    ellipsoid(avatar, hair, [0, 2.39, -0.005], [0.245, 0.13, 0.23]);
    if (state.hairStyle === "short") {
      ellipsoid(avatar, hair, [0, 2.34, -0.16], [0.22, 0.16, 0.09]);
    } else if (state.hairStyle === "long") {
      ellipsoid(avatar, hair, [-0.19, 2.16, -0.07], [0.075, 0.32, 0.12]);
      ellipsoid(avatar, hair, [0.19, 2.16, -0.07], [0.075, 0.32, 0.12]);
      ellipsoid(avatar, hair, [0, 2.04, -0.13], [0.19, 0.12, 0.10]);
    } else if (state.hairStyle === "mohawk") {
      ellipsoid(avatar, hair, [0, 2.48, 0], [0.075, 0.22, 0.12]);
    }
  }

  // Борода
  if (state.gender === "male" && state.beardStyle !== "none") {
    ellipsoid(avatar, hair, [0, 2.015, 0.12],
      state.beardStyle === "full" ? [0.17, 0.16, 0.12] : [0.14, 0.085, 0.10]);
  }

  // Наплечники и детали одежды
  ellipsoid(avatar, "#78603d", [-0.39, 1.69, 0], [0.16, 0.12, 0.17]);
  ellipsoid(avatar, "#78603d", [0.39, 1.69, 0], [0.16, 0.12, 0.17]);
  ellipsoid(avatar, "#b18a4d", [0, 1.43, 0.235], [0.035, 0.32, 0.018]);
}

buildAvatar();
loading.style.display = "none";

function resize() {
  const width = view.clientWidth;
  const height = view.clientHeight;
  if (!width || !height) return;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}
new ResizeObserver(resize).observe(view);
resize();

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();

// UI: переключатели пола
document.querySelectorAll("[data-gender]").forEach(button => {
  button.addEventListener("click", () => {
    state.gender = button.dataset.gender;
    document.querySelectorAll("[data-gender]").forEach(item => item.classList.toggle("active", item === button));
    document.getElementById("beard-style").disabled = state.gender === "female";
    if (state.gender === "female") state.beardStyle = "none";
    buildAvatar();
  });
});

// UI: цветовые палитры
function bindSwatches(containerId, stateKey) {
  document.querySelectorAll(`#${containerId} .swatch`).forEach(button => {
    button.addEventListener("click", () => {
      state[stateKey] = button.dataset.color;
      document.querySelectorAll(`#${containerId} .swatch`).forEach(item => item.classList.toggle("selected", item === button));
      buildAvatar();
    });
  });
}
bindSwatches("skin-swatches", "skin");
bindSwatches("hair-swatches", "hairColor");

document.getElementById("hair-style").addEventListener("change", event => {
  state.hairStyle = event.target.value;
  buildAvatar();
});
document.getElementById("beard-style").addEventListener("change", event => {
  state.beardStyle = event.target.value;
  buildAvatar();
});

const nameInput = document.getElementById("character-name");
const nameCount = document.getElementById("name-count");
nameInput.addEventListener("input", () => nameCount.textContent = nameInput.value.length);

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2800);
}

document.getElementById("create-character").addEventListener("click", () => {
  const name = nameInput.value.trim();
  if (name.length < 3) {
    showToast("Имя должно содержать минимум 3 символа.");
    nameInput.focus();
    return;
  }
  const character = { name, ...state, createdAt: new Date().toISOString() };
  localStorage.setItem("legendsCharacter", JSON.stringify(character));
  document.getElementById("save-status").textContent = `Персонаж «${name}» сохранён на этом устройстве.`;
  showToast(`Герой «${name}» создан!`);
});
