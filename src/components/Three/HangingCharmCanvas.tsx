import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RopePhysicsEngine } from './RopePhysicsEngine';
import { RopeMeshGenerator } from './RopeMeshGenerator';
import { createCharmModelById, CharmModelId } from './Charm3DModels';
import { RopeType } from '../Physics/HangingCharmPhysics';
import { sound } from '../../utils/sound';

export interface HangingItemConfig {
  id: CharmModelId;
  ropeType?: RopeType;
  ropeLength?: number;
  anchorOffset?: number;
  initialAngle?: number;
  upsideDown?: boolean;
  scale?: number;
}

interface HangingCharmCanvasProps {
  items: HangingItemConfig[];
  className?: string;
  interactive?: boolean;
  onNudge?: () => void;
  cameraDistance?: number;
}

export const HangingCharmCanvas: React.FC<HangingCharmCanvasProps> = ({
  items,
  className = '',
  interactive = true,
  onNudge,
  cameraDistance = 4.8,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let width = container.clientWidth || 300;
    let height = container.clientHeight || 300;

    // 1. Three.js Scene, Camera & Renderer
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0, cameraDistance);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    // 2. Studio Lighting Rig
    const ambientLight = new THREE.AmbientLight(0xfff1e6, 0.9);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xff9b3d, 2.8);
    keyLight.position.set(3.5, 4.0, 3.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xa5f3fc, 1.4);
    fillLight.position.set(-3.5, 2.5, 2.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xff7817, 3.8);
    rimLight.position.set(0, 3.5, -3.5);
    scene.add(rimLight);

    // Warm specular point light
    const pointLight = new THREE.PointLight(0xffd54f, 1.5, 8);
    pointLight.position.set(0, 0.5, 2.0);
    scene.add(pointLight);

    // 3. Initialize Physics Engines, Ropes, and Charms
    const rigs = items.map((item) => {
      const anchorOffset = item.anchorOffset || 0;
      const ropeLength = item.ropeLength || 2.4;
      const ropeType = item.ropeType || 'thread';

      const engine = new RopePhysicsEngine({
        segments: 14,
        length: ropeLength,
        gravity: 0.007,
        damping: 0.985,
        stiffness: 12,
        anchor: new THREE.Vector3(anchorOffset, 1.8, 0),
        initialAngle: item.initialAngle !== undefined ? item.initialAngle : 0.25,
      });

      const ropeGenerator = new RopeMeshGenerator(ropeType);
      scene.add(ropeGenerator.group);

      const charmModel = createCharmModelById(item.id, item.upsideDown);
      if (item.scale) {
        charmModel.scale.multiplyScalar(item.scale);
      }
      scene.add(charmModel);

      return {
        config: item,
        engine,
        ropeGenerator,
        charmModel,
      };
    });

    // 4. Pointer Raycasting Plane & Drag State
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let activeRigIndex: number | null = null;
    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerTime = performance.now();

    const getIntersectionPoint = (e: PointerEvent): THREE.Vector3 | null => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const target = new THREE.Vector3();
      return raycaster.ray.intersectPlane(plane, target);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!interactive) return;
      const hit = getIntersectionPoint(e);
      if (!hit) return;

      // Find closest charm tip
      let closestIdx = -1;
      let minDist = 1.0;

      rigs.forEach((rig, idx) => {
        const tip = rig.engine.points[rig.engine.segments];
        const dist = tip.distanceTo(hit);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });

      if (closestIdx !== -1) {
        isDragging = true;
        activeRigIndex = closestIdx;
        rigs[closestIdx].engine.startDrag(hit);
        canvas.setPointerCapture(e.pointerId);
        sound.playClick();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const hit = getIntersectionPoint(e);
      if (!hit) return;

      const now = performance.now();
      const dt = now - lastPointerTime;
      const vx = (e.clientX - lastPointerX) / (dt || 1);
      lastPointerX = e.clientX;
      lastPointerTime = now;

      if (isDragging && activeRigIndex !== null) {
        rigs[activeRigIndex].engine.updateDrag(hit);
      } else if (interactive) {
        // Nudge on hover if cursor moves across charm
        rigs.forEach((rig) => {
          const tip = rig.engine.points[rig.engine.segments];
          if (Math.abs(tip.x - hit.x) < 0.4 && Math.abs(tip.y - hit.y) < 0.5) {
            rig.engine.applyImpulse(new THREE.Vector3(vx * 0.05, 0, 0));
            if (Math.abs(vx) > 0.8) {
              sound.playNudge();
              if (onNudge) onNudge();
            }
          }
        });
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (isDragging && activeRigIndex !== null) {
        rigs[activeRigIndex].engine.endDrag();
        isDragging = false;
        activeRigIndex = null;
        try {
          canvas.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
        sound.playSwoosh();
      }
    };

    if (interactive) {
      canvas.addEventListener('pointerdown', onPointerDown);
      canvas.addEventListener('pointermove', onPointerMove);
      canvas.addEventListener('pointerup', onPointerUp);
      canvas.addEventListener('pointercancel', onPointerUp);
    }

    // 5. Visibility / Intersection Observer for performance
    let isVisible = true;
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
    });
    observer.observe(container);

    // 6. Resize Handler
    const onResize = () => {
      if (!container) return;
      width = container.clientWidth;
      height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', onResize);

    // 7. Animation & Physics Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const elapsedTime = clock.getElapsedTime();

      // Update each rig
      rigs.forEach((rig) => {
        rig.engine.update(elapsedTime);
        rig.ropeGenerator.updateGeometry(rig.engine.curve);

        const attach = rig.engine.getCharmAttachment();
        rig.charmModel.position.copy(attach.position);
        rig.charmModel.rotation.copy(attach.rotation);
        // Add gentle rotational drift
        rig.charmModel.rotation.y = Math.sin(elapsedTime * 0.8 + rig.config.anchorOffset! * 2) * 0.15;
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      if (interactive) {
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', onPointerUp);
        canvas.removeEventListener('pointercancel', onPointerUp);
      }
      rigs.forEach((rig) => {
        rig.ropeGenerator.dispose();
      });
      renderer.dispose();
    };
  }, [items, interactive, cameraDistance, onNudge]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full select-none overflow-hidden ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block cursor-grab active:cursor-grabbing outline-none"
      />
    </div>
  );
};
