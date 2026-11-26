"use client";

import { useEffect, useRef } from "react";
// import { Canvas } from "@react-three/fiber";
import * as THREE from "three";

export default function Home() {
  const ref = useRef<HTMLDivElement | null>(null);

  // useEffect(() => {
  //   const scene = new THREE.Scene();

  //   const camera = new THREE.PerspectiveCamera(
  //     75,
  //     window.innerWidth / window.innerHeight,
  //     0.1,
  //     1000,
  //   );

  //   const textureLoader = new THREE.TextureLoader();

  //   //cube
  //   const geometry = new THREE.BoxGeometry(1, 1, 1);

  //   const texture = textureLoader.load("/textures/cube.jpg");

  //   const material = new THREE.MeshStandardMaterial({
  //     map: texture,
  //   });

  //   const cube = new THREE.Mesh(geometry, material);

  //   scene.add(cube);

  //   camera.position.z = 5;

  //   const light = new THREE.AmbientLight(0xf0b30e, 1);
  //   scene.add(light);

  //   const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
  //   directionalLight.position.set(5, 10, 7);
  //   scene.add(directionalLight);

  //   const topLight = new THREE.PointLight(0xffffff, 0.8);
  //   topLight.position.set(0, 5, 0);
  //   scene.add(topLight);

  //   //floor
  //   const floorTexture = textureLoader.load("/textures/floor.jpg");
  //   floorTexture.wrapS = floorTexture.wrapT = THREE.RepeatWrapping;
  //   floorTexture.repeat.set(10, 10);

  //   const floorMaterial = new THREE.MeshStandardMaterial({
  //     map: floorTexture,
  //   });

  //   const floorGeometry = new THREE.PlaneGeometry(100, 100);

  //   const floor = new THREE.Mesh(floorGeometry, floorMaterial);

  //   floor.rotation.x = -Math.PI / 2;
  //   floor.position.y = -3;

  //   scene.add(floor);

  //   //ceiling
  //   // const ceilingMaterial = new THREE.MeshStandardMaterial({
  //   //   color: 0xffffff,
  //   //   side: THREE.BackSide,
  //   // });

  //   // const ceilingGeometry = new THREE.PlaneGeometry(100, 100);
  //   // const ceiling = new THREE.Mesh(ceilingGeometry, ceilingMaterial);

  //   // ceiling.rotation.x = Math.PI / 2;
  //   // ceiling.position.y = 5;

  //   // scene.add(ceiling);

  //   //final
  //   const renderer = new THREE.WebGLRenderer();

  //   renderer.setSize(
  //     ref.current?.clientWidth || 0,
  //     ref.current?.clientHeight || 0,
  //   );

  //   const animate = () => {
  //     cube.rotation.x += 0.01;
  //     cube.rotation.y += 0.01;

  //     renderer.render(scene, camera);
  //   };

  //   renderer.render(scene, camera);

  //   ref.current?.appendChild(renderer.domElement);
  //   renderer.setAnimationLoop(animate);
  // }, []);

  const createCube = () => {};

  return <div ref={ref} className="w-screen h-screen" />;
}
