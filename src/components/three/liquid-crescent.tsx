"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type * as ThreeTypes from "three";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/**
 * Hero centrepiece — a physical glass crescent sculpture (Three.js,
 * MeshPhysicalMaterial transmission + iridescence) with orbiting glass
 * orbs and a gold orbit ring, lit in brand colours.
 *
 * Deliberately gated for performance:
 * - the `three` module is dynamically imported (out of the initial bundle);
 * - it mounts only on wide, pointer-fine screens without reduced-motion;
 * - rendering pauses when off-screen or the tab is hidden;
 * - the brand crescent artwork underneath is the graceful fallback
 *   (mobile, no WebGL, import failure) — the scene fades in over it.
 */
export function LiquidCrescent({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const wide = window.matchMedia("(min-width: 1024px)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || !wide || reduced) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      try {
        const probe = document.createElement("canvas");
        if (!probe.getContext("webgl2")) return;

        const THREE = await import("three");
        const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");
        if (disposed || !hostRef.current) return;

        const width = host.clientWidth || 800;
        const height = host.clientHeight || 800;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
        renderer.setSize(width, height);
        renderer.setClearColor(0x000000, 0);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;
        host.appendChild(renderer.domElement);
        renderer.domElement.style.position = "absolute";
        renderer.domElement.style.inset = "0";
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        renderer.domElement.style.opacity = "0";
        renderer.domElement.style.transition = "opacity 1600ms ease";

        const scene = new THREE.Scene();
        const pmrem = new THREE.PMREMGenerator(renderer);
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environmentIntensity = 0.85;

        const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
        camera.position.set(0, 0.2, 7.4);

        // Luminous backdrop (inside the scene so the glass refracts it).
        const glowCanvas = document.createElement("canvas");
        glowCanvas.width = glowCanvas.height = 512;
        const g = glowCanvas.getContext("2d")!;
        const grad = g.createRadialGradient(256, 256, 20, 256, 256, 256);
        grad.addColorStop(0, "rgba(247,236,210,0.95)");
        grad.addColorStop(0.35, "rgba(190,18,60,0.55)");
        grad.addColorStop(0.62, "rgba(124,58,237,0.5)");
        grad.addColorStop(0.85, "rgba(37,99,235,0.28)");
        grad.addColorStop(1, "rgba(3,2,6,0)");
        g.fillStyle = grad;
        g.fillRect(0, 0, 512, 512);
        const glowTex = new THREE.CanvasTexture(glowCanvas);
        const backdrop = new THREE.Mesh(
          new THREE.PlaneGeometry(11, 11),
          new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false }),
        );
        backdrop.position.set(0.4, 0.2, -3.4);
        scene.add(backdrop);

        // Brand-colour lighting.
        scene.add(new THREE.AmbientLight(0x37304a, 1.4));
        const goldKey = new THREE.PointLight(0xd4af37, 60, 0, 2);
        goldKey.position.set(4.5, 3, 4.5);
        scene.add(goldKey);
        const electricRim = new THREE.DirectionalLight(0x5b8cff, 2.2);
        electricRim.position.set(-5, 2, -3);
        scene.add(electricRim);
        const crimsonFill = new THREE.PointLight(0xbe123c, 26, 0, 2);
        crimsonFill.position.set(-3.5, -3, 3.5);
        scene.add(crimsonFill);

        const group = new THREE.Group();
        scene.add(group);

        // Crescent outline: outer circle minus offset inner circle.
        const R = 1.9;
        const r = 1.62;
        const d = 0.8;
        const a = (R * R - r * r + d * d) / (2 * d);
        const h = Math.sqrt(Math.max(R * R - a * a, 0));
        const outerStart = Math.atan2(h, a); // upper intersection angle
        const innerDx = a - d;
        const innerStart = Math.atan2(h, innerDx);
        const shape = new THREE.Shape();
        shape.absarc(0, 0, R, outerStart, Math.PI * 2 - outerStart, false);
        shape.absarc(d, 0, r, -innerStart, innerStart, true);
        shape.closePath();

        const crescentGeo = new THREE.ExtrudeGeometry(shape, {
          depth: 0.5,
          bevelEnabled: true,
          bevelThickness: 0.34,
          bevelSize: 0.28,
          bevelSegments: 6,
          curveSegments: 96,
        });
        crescentGeo.center();

        const glassMat = new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          metalness: 0,
          roughness: 0.07,
          transmission: 1,
          thickness: 1.5,
          ior: 1.45,
          clearcoat: 1,
          clearcoatRoughness: 0.08,
          iridescence: 0.85,
          iridescenceIOR: 1.32,
          attenuationColor: new THREE.Color("#e9ddc3"),
          attenuationDistance: 2.6,
          envMapIntensity: 1.25,
          specularIntensity: 1,
        });

        const crescent = new THREE.Mesh(crescentGeo, glassMat);
        crescent.rotation.z = -0.18;
        group.add(crescent);

        // Orbiting glass orbs.
        const orbs: ThreeTypes.Mesh[] = [];
        const orbDefs = [
          { rad: 0.3, dist: 2.9, speed: 0.32, phase: 0.6, tilt: 0.5 },
          { rad: 0.2, dist: 3.3, speed: -0.22, phase: 2.4, tilt: -0.3 },
          { rad: 0.15, dist: 2.6, speed: 0.45, phase: 4.1, tilt: 0.9 },
          { rad: 0.11, dist: 3.6, speed: -0.3, phase: 5.3, tilt: -0.7 },
        ];
        for (const def of orbDefs) {
          const orb = new THREE.Mesh(new THREE.SphereGeometry(def.rad, 48, 48), glassMat);
          orb.userData = def;
          orbs.push(orb);
          group.add(orb);
        }

        // Thin gold orbit ring.
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(3.05, 0.022, 12, 180),
          new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 1, roughness: 0.24, envMapIntensity: 1.4 }),
        );
        ring.rotation.set(1.25, 0.25, 0.15);
        group.add(ring);

        group.position.set(0.7, 0.1, 0);

        // Pointer parallax (lerped).
        let targetRX = 0;
        let targetRY = 0;
        const onPointer = (e: PointerEvent) => {
          targetRY = (e.clientX / window.innerWidth - 0.5) * 0.5;
          targetRX = (e.clientY / window.innerHeight - 0.5) * 0.3;
        };
        window.addEventListener("pointermove", onPointer, { passive: true });

        // Visibility gating.
        let visible = true;
        const io = new IntersectionObserver(
          (entries) => { visible = entries[0]?.isIntersecting ?? true; },
          { threshold: 0.02 },
        );
        io.observe(host);
        const onVis = () => { tabHidden = document.hidden; };
        let tabHidden = document.hidden;
        document.addEventListener("visibilitychange", onVis);

        const resize = () => {
          const w = host.clientWidth;
          const hgt = host.clientHeight;
          if (!w || !hgt) return;
          camera.aspect = w / hgt;
          camera.updateProjectionMatrix();
          renderer.setSize(w, hgt);
        };
        const ro = new ResizeObserver(resize);
        ro.observe(host);

        const clock = new THREE.Clock();
        let raf = 0;
        let firstFrame = true;
        const tick = () => {
          raf = requestAnimationFrame(tick);
          if (!visible || tabHidden) return;
          const t = clock.getElapsedTime();

          group.rotation.y += (targetRY + Math.sin(t * 0.18) * 0.16 - group.rotation.y) * 0.045;
          group.rotation.x += (targetRX - group.rotation.x) * 0.045;
          group.position.y = 0.1 + Math.sin(t * 0.55) * 0.09;
          crescent.rotation.y = Math.sin(t * 0.3) * 0.22;

          for (const orb of orbs) {
            const def = orb.userData as (typeof orbDefs)[number];
            const ang = t * def.speed + def.phase;
            orb.position.set(
              Math.cos(ang) * def.dist,
              Math.sin(ang) * def.dist * Math.sin(def.tilt),
              Math.sin(ang) * def.dist * Math.cos(def.tilt) * 0.55,
            );
          }
          ring.rotation.z = t * 0.05;

          renderer.render(scene, camera);
          if (firstFrame) {
            firstFrame = false;
            renderer.domElement.style.opacity = "1";
            setReady(true);
          }
        };
        tick();

        cleanup = () => {
          cancelAnimationFrame(raf);
          window.removeEventListener("pointermove", onPointer);
          document.removeEventListener("visibilitychange", onVis);
          io.disconnect();
          ro.disconnect();
          crescentGeo.dispose();
          glassMat.dispose();
          glowTex.dispose();
          (backdrop.material as ThreeTypes.Material).dispose();
          (backdrop.geometry as ThreeTypes.BufferGeometry).dispose();
          for (const orb of orbs) (orb.geometry as ThreeTypes.BufferGeometry).dispose();
          (ring.material as ThreeTypes.Material).dispose();
          (ring.geometry as ThreeTypes.BufferGeometry).dispose();
          pmrem.dispose();
          renderer.dispose();
          renderer.domElement.remove();
        };
      } catch {
        return; // fallback artwork remains — never a broken hero
      }
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return (
    <div ref={hostRef} aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {/* Brand artwork fallback — fades under the WebGL sculpture when ready */}
      <Image
        src={siteConfig.crescentArtwork}
        alt=""
        width={900}
        height={1350}
        priority
        className={cn(
          "absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-[1600ms]",
          ready ? "opacity-35" : "opacity-80",
          "[mask-image:linear-gradient(90deg,transparent,#000_38%),radial-gradient(closest-side,#000_72%,transparent)] [mask-composite:intersect]",
        )}
      />
    </div>
  );
}
