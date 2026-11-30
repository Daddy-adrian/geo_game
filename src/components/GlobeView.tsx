import { useEffect, useMemo, useRef, useState } from 'react';
import Globe, { type GlobeMethods } from 'react-globe.gl';
import * as THREE from 'three';
import type { CountryEntry, GeoFeature } from '../types/geo';

export interface CameraTarget {
  lat: number;
  lng: number;
  altitude: number;
  id?: number; // bump to force re-focus even with same coords
}

interface GlobeViewProps {
  features: GeoFeature[];
  scopeIds: Set<string>;
  completedIds: Set<string>;
  mysteryCountryId: string | null;
  revealedCountryId: string | null;
  wrongCountryId: string | null;
  cameraTarget: CameraTarget;
  interactive: boolean;
  onCountryTap: (country: CountryEntry | null, fallbackName?: string) => void;
}

export function GlobeView({
  features,
  scopeIds,
  completedIds,
  mysteryCountryId,
  revealedCountryId,
  wrongCountryId,
  cameraTarget,
  interactive,
  onCountryTap,
}: GlobeViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const [size, setSize] = useState({ width: 393, height: 852 });

  // Track pointer gestures so drags/pinches never accidentally fire a country tap
  const gestureRef = useRef({
    activePointers: new Set<number>(),
    startX: 0,
    startY: 0,
    moved: false,
    wasMultiTouch: false,
  });

  // Track container dimensions cleanly on iPhone 15 & resize/orientation
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      setSize({
        width: Math.max(320, Math.floor(el.clientWidth)),
        height: Math.max(320, Math.floor(el.clientHeight)),
      });
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Configure OrbitControls for iPhone 15 pinch-to-zoom & smooth rotation
  const configureControls = () => {
    const globe = globeRef.current;
    if (!globe) return;
    const controls = globe.controls();
    if (!controls) return;
    controls.enableZoom = true;
    controls.enableRotate = true;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.85;
    controls.minDistance = 122; // Close zoom for 5-7 country clusters
    controls.maxDistance = 420;
  };

  useEffect(() => {
    const timer = window.setTimeout(configureControls, 80);
    return () => window.clearTimeout(timer);
  }, []);

  // Smooth camera animation whenever cameraTarget updates
  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) return;
    globe.pointOfView(
      {
        lat: cameraTarget.lat,
        lng: cameraTarget.lng,
        altitude: cameraTarget.altitude,
      },
      850
    );
  }, [cameraTarget]);

  // Offline-ready rich deep ocean material (no external texture dependency)
  const globeMaterial = useMemo(() => {
    return new THREE.MeshPhongMaterial({
      color: new THREE.Color('#0c1e38'),
      emissive: new THREE.Color('#050d1a'),
      emissiveIntensity: 0.45,
      specular: new THREE.Color('#1e3a5f'),
      shininess: 14,
    });
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    g.activePointers.add(e.pointerId);
    if (g.activePointers.size === 1) {
      g.startX = e.clientX;
      g.startY = e.clientY;
      g.moved = false;
      g.wasMultiTouch = false;
    } else {
      g.wasMultiTouch = true;
      g.moved = true;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (g.activePointers.size > 1) {
      g.wasMultiTouch = true;
      g.moved = true;
      return;
    }
    const dist = Math.hypot(e.clientX - g.startX, e.clientY - g.startY);
    if (dist > 12) {
      g.moved = true;
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    g.activePointers.delete(e.pointerId);
  };

  const handlePolygonClick = (poly: object) => {
    if (!interactive) return;
    const g = gestureRef.current;
    if (g.moved || g.wasMultiTouch) return;

    const feature = poly as GeoFeature;
    onCountryTap(feature.properties.country ?? null, feature.properties.name);
  };

  const getCapColor = (poly: object) => {
    const f = poly as GeoFeature;
    const iso = f.properties.isoA3;

    if (iso && iso === revealedCountryId) {
      return 'rgba(16, 185, 129, 0.92)'; // Emerald reveal
    }
    if (iso && iso === wrongCountryId) {
      return 'rgba(244, 63, 94, 0.90)'; // Rose wrong tap
    }
    if (iso && iso === mysteryCountryId) {
      return 'rgba(245, 158, 11, 0.90)'; // Amber mystery highlight
    }
    if (iso && completedIds.has(iso)) {
      return 'rgba(16, 185, 129, 0.34)'; // Completed in this round
    }
    if (iso && scopeIds.has(iso)) {
      return 'rgba(56, 189, 248, 0.30)'; // Active cluster/continent country
    }
    return 'rgba(30, 41, 59, 0.62)'; // Background land
  };

  const getSideColor = (poly: object) => {
    const f = poly as GeoFeature;
    const iso = f.properties.isoA3;
    if (iso && iso === revealedCountryId) return 'rgba(5, 150, 105, 0.75)';
    if (iso && iso === wrongCountryId) return 'rgba(225, 29, 72, 0.75)';
    if (iso && iso === mysteryCountryId) return 'rgba(217, 119, 6, 0.75)';
    if (iso && scopeIds.has(iso)) return 'rgba(14, 116, 144, 0.38)';
    return 'rgba(15, 23, 42, 0.45)';
  };

  const getStrokeColor = (poly: object) => {
    const f = poly as GeoFeature;
    const iso = f.properties.isoA3;
    if (
      iso &&
      (iso === revealedCountryId ||
        iso === wrongCountryId ||
        iso === mysteryCountryId)
    ) {
      return 'rgba(248, 250, 252, 0.95)';
    }
    if (iso && scopeIds.has(iso)) {
      return 'rgba(186, 230, 253, 0.65)';
    }
    return 'rgba(100, 116, 139, 0.28)';
  };

  const getAltitude = (poly: object) => {
    const f = poly as GeoFeature;
    const iso = f.properties.isoA3;
    if (iso && iso === revealedCountryId) return 0.04;
    if (iso && iso === mysteryCountryId) return 0.035;
    if (iso && iso === wrongCountryId) return 0.026;
    if (iso && scopeIds.has(iso)) return 0.012;
    return 0.005;
  };

  return (
    <div
      ref={containerRef}
      className="globe-stage fixed inset-0 z-0 overflow-hidden bg-[#070b14]"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUpOrCancel}
      onPointerCancel={handlePointerUpOrCancel}
    >
      <Globe
        ref={globeRef}
        width={size.width}
        height={size.height}
        backgroundColor="#070b14"
        globeMaterial={globeMaterial}
        showAtmosphere={true}
        atmosphereColor="#38bdf8"
        atmosphereAltitude={0.16}
        showGraticules={true}
        polygonsData={features}
        polygonCapColor={getCapColor}
        polygonSideColor={getSideColor}
        polygonStrokeColor={getStrokeColor}
        polygonAltitude={getAltitude}
        polygonsTransitionDuration={240}
        polygonLabel={undefined}
        onPolygonClick={handlePolygonClick}
        onGlobeReady={configureControls}
      />
    </div>
  );
}
