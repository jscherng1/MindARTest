import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { MindARThree } from 'https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-three.prod.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';

const startButton = document.querySelector('#startButton');
const status = document.querySelector('#status');
const hint = document.querySelector('#hint');
let mindar;

function createObject() {
  const group = new THREE.Group();
  // MeshNormalMaterial 不依賴燈光，能在不同手機上穩定顯示高對比 3D 物件。
  const mesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(.48, 1),
    new THREE.MeshNormalMaterial()
  );
  mesh.position.y = .16;
  group.add(mesh);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.62, .045, 16, 64), new THREE.MeshBasicMaterial({ color: 0xffd166 }));
  ring.rotation.x = Math.PI / 2;
  group.add(ring);
  group.userData.animate = (time) => {
    mesh.rotation.x = time * .001;
    mesh.rotation.y = time * .0014;
    ring.rotation.z = time * .001;
  };
  return group;
}

function createDebugObject() {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(.7, .7, .7),
    new THREE.MeshBasicMaterial({ color: 0xff1744, wireframe: false })
  );
  mesh.position.set(0, 0, .15);
  return mesh;
}

async function startAR() {
  startButton.disabled = true;
  status.textContent = '正在啟動相機…';
  try {
    mindar = new MindARThree({ container: document.querySelector('#ar-container'), imageTargetSrc: './assets/rose.mind' });
    const { renderer, scene, camera } = mindar;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.zIndex = '2';
    scene.add(new THREE.HemisphereLight(0xffffff, 0x334466, 2));
    const anchor = mindar.addAnchor(0);
    const object = createObject();
    const debugObject = createDebugObject();
    anchor.group.add(object);
    anchor.group.add(debugObject);
    object.visible = false;
    debugObject.visible = false;
    const model = await new FBXLoader().loadAsync('./assets/Northern%20Soul%20Spin.fbx');
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    model.position.sub(center);
    model.scale.setScalar(1.1 / Math.max(size.x, size.y, size.z));
    model.position.y = .15;
    anchor.group.add(model);
    anchor.onTargetFound = () => {
      anchor.group.visible = true;
      object.visible = true;
      debugObject.visible = true;
      model.visible = true;
      hint.textContent = '已辨識！紅色方塊與 3D 物件應該出現在圖片上';
    };
    anchor.onTargetLost = () => { hint.textContent = '將鏡頭對準測試圖片'; };
    await mindar.start();
    document.body.classList.add('ar-active');
    status.textContent = 'AR 已啟動';
    renderer.setAnimationLoop((time) => {
      object.userData.animate(time);
      model.rotation.y = time * .0006;
      renderer.render(scene, camera);
    });
  } catch (error) {
    console.error(error);
    status.textContent = '無法啟動：請確認使用 HTTPS、允許相機權限，並使用手機瀏覽器。';
    startButton.disabled = false;
  }
}

startButton.addEventListener('click', startAR);
