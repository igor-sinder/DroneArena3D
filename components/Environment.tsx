import React from 'react';
import { Grid, useHelper } from '@react-three/drei';
import * as THREE from 'three';

export const ArenaStructure: React.FC = () => {
  // Dimensions 8x8m area, let's say 4m height
  const width = 8;
  const depth = 8;
  const height = 4;

  return (
    <group>
      {/* Floor Grid - Represents the 8x8 area */}
      <Grid 
        args={[8, 8]} 
        cellSize={1} 
        cellThickness={1} 
        cellColor="#444444" 
        sectionSize={2} 
        sectionThickness={1.5}
        sectionColor="#00cc88"
        fadeDistance={20}
        infiniteGrid={false}
      />
      
      {/* Concrete-ish floor base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#222" roughness={0.8} metalness={0.2} />
      </mesh>

      {/* The Metal Structure Frame */}
      <group position={[0, height / 2, 0]}>
        {/* Top Frame */}
        <mesh position={[0, height / 2, 0]}>
           <boxGeometry args={[width, 0.1, depth]} />
           <meshBasicMaterial wireframe color="#555" />
        </mesh>
        
        {/* Corner Pillars */}
        <mesh position={[-width/2, 0, -depth/2]}>
          <boxGeometry args={[0.1, height, 0.1]} />
          <meshStandardMaterial color="#888" />
        </mesh>
        <mesh position={[width/2, 0, -depth/2]}>
          <boxGeometry args={[0.1, height, 0.1]} />
          <meshStandardMaterial color="#888" />
        </mesh>
        <mesh position={[-width/2, 0, depth/2]}>
          <boxGeometry args={[0.1, height, 0.1]} />
          <meshStandardMaterial color="#888" />
        </mesh>
        <mesh position={[width/2, 0, depth/2]}>
          <boxGeometry args={[0.1, height, 0.1]} />
          <meshStandardMaterial color="#888" />
        </mesh>

        {/* The Nylon Net Simulation */}
        {/* We use a box with a custom texture or wireframe to simulate mesh */}
        <mesh>
          <boxGeometry args={[width, height, depth]} />
          <meshBasicMaterial 
            color="#aaa" 
            wireframe 
            transparent 
            opacity={0.15} 
          />
        </mesh>
        
        {/* Fine mesh simulation using high segment count wireframe box (optional visual flair) */}
        {/* Using a secondary slightly larger box to create the "net" density visual */}
        <mesh scale={[1.01, 1.01, 1.01]}>
          <boxGeometry args={[width, height, depth]} />
          {/* To simulate 10cm mesh on 8m, we'd need 80 segments. That's heavy. 
              Let's approximate with a lower density for performance but suggest the look. */}
          <meshBasicMaterial 
            color="#0066cc" 
            wireframe 
            transparent 
            opacity={0.05}
          />
        </mesh>
      </group>
    </group>
  );
};
