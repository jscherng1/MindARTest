import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { MindARThree } from 'https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-three.prod.js';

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

async function startAR() {
  startButton.disabled = true;
  status.textContent = '正在啟動相機…';
  try {
    mindar = new MindARThree({ container: document.querySelector('#ar-container'), imageTargetSrc: './assets/card.mind' });
    const { renderer, scene, camera } = mindar;
    scene.add(new THREE.HemisphereLight(0xffffff, 0x334466, 2));
    const anchor = mindar.addAnchor(0);
    const object = createObject();
    anchor.group.add(object);
    anchor.onTargetFound = () => { hint.textContent = '已辨識！3D 物件會跟著圖片移動'; };
    anchor.onTargetLost = () => { hint.textContent = '將鏡頭對準測試圖片'; };
    await mindar.start();
    document.body.classList.add('ar-active');
    status.textContent = 'AR 已啟動';
    renderer.setAnimationLoop((time) => {
      object.userData.animate(time);
      renderer.render(scene, camera);
    });
  } catch (error) {
    console.error(error);
    status.textContent = '無法啟動：請確認使用 HTTPS、允許相機權限，並使用手機瀏覽器。';
    startButton.disabled = false;
  }
}

startButton.addEventListener('click', startAR);
