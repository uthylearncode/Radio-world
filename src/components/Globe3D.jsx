import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Html } from '@react-three/drei';
import * as THREE from 'three';

// Convert lat/long to 3D coordinates on a sphere
const latLongToVector3 = (lat, lon, radius = 5) => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  
  return new THREE.Vector3(x, y, z);
};

// Individual station marker component
const StationMarker = ({ station, onClick, isActive }) => {
  const meshRef = useRef();
  const position = useMemo(() => 
    latLongToVector3(station.geo_lat, station.geo_long), 
    [station.geo_lat, station.geo_long]
  );

  useFrame((state) => {
    if (meshRef.current && isActive) {
      meshRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 3) * 0.2);
    }
  });

  return (
    <group position={position}>
      <mesh 
        ref={meshRef}
        onClick={() => onClick(station)}
        scale={isActive ? 1.5 : 1}
      >
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial 
          color={isActive ? '#00ffff' : '#ff6b6b'}
          emissive={isActive ? '#00ffff' : '#ff6b6b'}
          emissiveIntensity={isActive ? 0.8 : 0.5}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
      {isActive && (
        <Html distanceFactor={10}>
          <div className="bg-black/80 text-white px-3 py-2 rounded-lg text-xs whitespace-nowrap backdrop-blur-sm border border-cyan-500/50">
            <div className="font-bold">{station.name}</div>
            <div className="text-cyan-400">{station.country}</div>
          </div>
        </Html>
      )}
    </group>
  );
};

// Rotating globe component
const RotatingGlobe = ({ stations, onStationClick, activeStation }) => {
  const globeRef = useRef();
  const groupRef = useRef();

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.001;
    }
  });

  return (
    <group ref={groupRef}>
      <Sphere ref={globeRef} args={[5, 64, 64]}>
        <meshStandardMaterial
          color="#1a1a2e"
          metalness={0.4}
          roughness={0.7}
          wireframe={true}
          transparent={true}
          opacity={0.3}
        />
      </Sphere>
      
      {stations.map((station, index) => (
        <StationMarker
          key={station.stationuuid || index}
          station={station}
          onClick={onStationClick}
          isActive={activeStation?.stationuuid === station.stationuuid}
        />
      ))}
    </group>
  );
};

// Main Globe3D component
export const Globe3D = ({ stations, onStationClick, activeStation }) => {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 0, 15], fov: 60 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#00ffff" />
        
        <RotatingGlobe 
          stations={stations} 
          onStationClick={onStationClick}
          activeStation={activeStation}
        />
        
        <OrbitControls
          enableZoom={true}
          enablePan={true}
          enableRotate={true}
          minDistance={8}
          maxDistance={25}
          autoRotate={false}
        />
      </Canvas>
    </div>
  );
};

