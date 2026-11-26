"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export default function Room() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    gsap.registerPlugin(ScrollTrigger);

    const scene = new THREE.Scene();

    scene.background = new THREE.Color(0x05070c);

    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      100,
    );

    camera.position.set(-2, 3.3, -1);
    camera.lookAt(-0.5, 1.5, -6);

    const cameraTarget = new THREE.Vector3(-0.8, 1.7, -6);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
    });

    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const resize = new ResizeObserver(() => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    });
    resize.observe(container);

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Мягкий заполняющий свет
    const ambientLight = new THREE.AmbientLight(0x31739b, 0.03);
    scene.add(ambientLight);

    // Основной источник
    const moonLight = new THREE.DirectionalLight(0x82baff, 1.2);

    moonLight.position.set(0, 10, 6);
    moonLight.target.position.set(0, -2, 0);

    scene.add(moonLight);
    scene.add(moonLight.target);

    const spotLight = new THREE.SpotLight(0xffffff, 4, 6, Math.PI / 3, 0.4, 1);

    spotLight.position.set(-0.5, 4, -6);
    spotLight.target.position.set(-0.5, 0.5, -6);

    spotLight.castShadow = true;
    spotLight.shadow.mapSize.set(1024, 1024);
    spotLight.shadow.bias = -0.0005;

    scene.add(spotLight);
    scene.add(spotLight.target);

    const loader = new GLTFLoader();
    let active = true;

    const loadModel = (name: string, place: (model: THREE.Group) => void) => {
      loader.load(
        `/models/${name}.glb`,
        ({ scene: model }) => {
          if (!active) {
            disposeMeshes(model);
            return;
          }

          model.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.castShadow = true;
              child.receiveShadow = true;
            }
          });
          place(model);
        },
        undefined,
        (error) => console.error(`Failed to load ${name}.glb`, error),
      );
    };

    const floorHeight = 0.1;
    const tableHeight = 1.62;
    const tabletop = floorHeight + tableHeight;
    const cupOpening = new THREE.Vector3(-0.35, tabletop + 0.29, -5.65);
    const kettle = new THREE.Group();
    const spout = new THREE.Object3D();
    kettle.add(spout);
    scene.add(kettle);

    loadModel("room", (model) => scene.add(model));
    loadModel("table", (model) => {
      scene.add(placeModel(model, tableHeight, -0.5, floorHeight, -6.2));
    });
    loadModel("chair", (model) => {
      scene.add(placeModel(model, 1.9, 2.03, floorHeight, -6.65, -Math.PI / 2));
    });
    loadModel("potted-plant", (model) => {
      scene.add(placeModel(model, 0.74, 0.83, tabletop, -6.85, 0.4));
    });
    loadModel("cup", (model) => {
      // The handle projects along local -Z, so keep the opening at the origin.
      model.scale.setScalar(1.5);
      model.rotation.y = -Math.PI / 2;
      model.position.set(cupOpening.x, tabletop, cupOpening.z);
      scene.add(model);
    });

    let kettleReady = false;
    loadModel("kettle", (model) => {
      const scale = 0.13;
      const bottom = new THREE.Box3().setFromObject(model).min.y;
      model.scale.setScalar(scale);
      model.position.y = -bottom * scale;
      // Centre of the nozzle opening in the downloaded model's coordinates.
      spout.position.set(3.43 * scale, (1.12 - bottom) * scale, 0);
      kettle.add(model);
      kettleReady = true;
      updatePour(pourTrigger.progress);
    });

    const waterCurve = new THREE.QuadraticBezierCurve3();
    const waterStream = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshStandardMaterial({
        color: 0x66ccff,
        transparent: true,
        opacity: 0.7,
        roughness: 0.1,
      }),
    );
    waterStream.visible = false;
    scene.add(waterStream);

    renderer.setAnimationLoop(() => renderer.render(scene, camera));

    const cameraAnimation = gsap.to(camera.position, {
      x: -0.6,
      y: 3,
      z: -4,
      scrollTrigger: {
        trigger: document.body,
        start: "top top",
        end: "+=1000",
        scrub: true,
      },
      onUpdate: () => {
        camera.lookAt(cameraTarget);
      },
    });

    function updatePour(progress: number) {
      kettle.position.set(
        THREE.MathUtils.lerp(-1.2, -1.52, progress),
        tabletop + 0.52 * progress,
        cupOpening.z,
      );
      kettle.rotation.z = -0.83 * progress;
      waterStream.visible = kettleReady && progress > 0.35;
      if (!waterStream.visible) return;

      const streamProgress = THREE.MathUtils.clamp(
        (progress - 0.35) / 0.4,
        0,
        1,
      );
      spout.getWorldPosition(waterCurve.v0);
      waterCurve.v1.copy(waterCurve.v0).lerp(cupOpening, 0.55);
      waterCurve.v1.y = waterCurve.v0.y - 0.08;
      waterCurve.v2.copy(cupOpening);

      const visibleCurve = new THREE.QuadraticBezierCurve3(
        waterCurve.v0,
        waterCurve.v0.clone().lerp(waterCurve.v1, streamProgress),
        waterCurve.getPoint(streamProgress),
      );
      waterStream.geometry.dispose();
      waterStream.geometry = new THREE.TubeGeometry(visibleCurve, 24, 0.017, 8);
    }

    const pourTrigger = ScrollTrigger.create({
      trigger: document.body,
      start: "1200 top",
      end: "1800 top",
      onUpdate: ({ progress }) => updatePour(progress),
    });

    return () => {
      active = false;
      resize.disconnect();
      cameraAnimation.scrollTrigger?.kill();
      cameraAnimation.kill();
      pourTrigger.kill();
      renderer.setAnimationLoop(null);
      disposeMeshes(scene);
      spotLight.shadow.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div style={{ height: "calc(100vh + 1800px)" }}>
      <div ref={ref} className="w-screen h-screen sticky top-0" />
    </div>
  );
}

function placeModel(
  model: THREE.Group,
  height: number,
  x: number,
  y: number,
  z: number,
  rotation = 0,
) {
  model.rotation.y = rotation;
  const bounds = new THREE.Box3().setFromObject(model, true);
  const center = bounds.getCenter(new THREE.Vector3());
  const scale = height / (bounds.max.y - bounds.min.y);
  model.scale.setScalar(scale);
  model.position.set(
    x - center.x * scale,
    y - bounds.min.y * scale,
    z - center.z * scale,
  );
  return model;
}

function disposeMeshes(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    geometries.add(object.geometry);
    for (const material of [object.material].flat()) {
      materials.add(material);
      for (const value of Object.values(material)) {
        if (value instanceof THREE.Texture) textures.add(value);
      }
    }
  });

  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
  for (const texture of textures) texture.dispose();
}
