import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useTheme } from '../context/ThemeContext';

/**
 * Lightweight Three.js WebGL backdrop rendering subtle sci-fi orbital polyhedra
 * and horizon geometry tuned separately for Dark (Deep Space) and Light (Command Center).
 */
export default function ThreeEnvironment() {
  const containerRef = useRef(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  const paletteTargetsRef = useRef(null);

  useEffect(() => {
    themeRef.current = theme;
    if (paletteTargetsRef.current) {
      const isDark = theme === 'dark';
      const { wireMat, ringMat, innerRingMat, dustMat } = paletteTargetsRef.current;
      wireMat.color.set(isDark ? '#38bdf8' : '#1d4ed8');
      wireMat.opacity = isDark ? 0.17 : 0.12;
      ringMat.color.set(isDark ? '#818cf8' : '#0284c7');
      ringMat.opacity = isDark ? 0.22 : 0.14;
      innerRingMat.color.set(isDark ? '#38bdf8' : '#3b82f6');
      innerRingMat.opacity = isDark ? 0.25 : 0.15;
      dustMat.color.set(isDark ? '#7dd3fc' : '#2563eb');
      dustMat.opacity = isDark ? 0.42 : 0.22;
    }
  }, [theme]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      return undefined;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 12);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const isDarkInit = themeRef.current === 'dark';

    // Orbital group positioned subtly to the upper-right
    const orbitalGroup = new THREE.Group();
    orbitalGroup.position.set(window.innerWidth < 768 ? 1.5 : 4.2, 0.6, -2.5);
    scene.add(orbitalGroup);

    const icoGeo = new THREE.IcosahedronGeometry(2.6, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: isDarkInit ? '#38bdf8' : '#1d4ed8',
      wireframe: true,
      transparent: true,
      opacity: isDarkInit ? 0.17 : 0.12,
    });
    const coreMesh = new THREE.Mesh(icoGeo, wireMat);
    orbitalGroup.add(coreMesh);

    const outerRingGeo = new THREE.TorusGeometry(3.6, 0.025, 10, 88);
    const ringMat = new THREE.MeshBasicMaterial({
      color: isDarkInit ? '#818cf8' : '#0284c7',
      transparent: true,
      opacity: isDarkInit ? 0.22 : 0.14,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, ringMat);
    outerRing.rotation.x = Math.PI / 2.6;
    outerRing.rotation.y = Math.PI / 6;
    orbitalGroup.add(outerRing);

    const innerRingGeo = new THREE.TorusGeometry(3.0, 0.02, 8, 72);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: isDarkInit ? '#38bdf8' : '#3b82f6',
      transparent: true,
      opacity: isDarkInit ? 0.25 : 0.15,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = -Math.PI / 3.2;
    innerRing.rotation.z = Math.PI / 5;
    orbitalGroup.add(innerRing);

    // Subtle 3D star/telemetry dust field
    const count = window.innerWidth < 768 ? 45 : 95;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 26;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: isDarkInit ? '#7dd3fc' : '#2563eb',
      size: 0.065,
      transparent: true,
      opacity: isDarkInit ? 0.42 : 0.22,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    paletteTargetsRef.current = { wireMat, ringMat, innerRingMat, dustMat };

    const pointer = { x: 0, y: 0 };
    const handlePointerMove = (e) => {
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      orbitalGroup.position.x = window.innerWidth < 768 ? 1.5 : 4.2;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const elapsed = clock.getElapsedTime();
      const scrollFactor = Math.min(window.scrollY / 1800, 1.5);

      coreMesh.rotation.y = elapsed * 0.14 + scrollFactor * 0.8;
      coreMesh.rotation.x = elapsed * 0.08;
      outerRing.rotation.z = elapsed * 0.16;
      innerRing.rotation.z = -elapsed * 0.2;

      orbitalGroup.position.y = 0.6 - scrollFactor * 1.4 + (-pointer.y * 0.35);
      orbitalGroup.rotation.y += (pointer.x * 0.25 - orbitalGroup.rotation.y) * 0.03;

      dustPoints.rotation.y = elapsed * 0.025 + pointer.x * 0.05;
      dustPoints.rotation.x = -pointer.y * 0.04;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      paletteTargetsRef.current = null;
      icoGeo.dispose();
      wireMat.dispose();
      outerRingGeo.dispose();
      ringMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}
