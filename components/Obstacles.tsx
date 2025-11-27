import React from 'react';
import { Text } from '@react-three/drei';
import { ObstacleType } from '../types';

interface ObstacleProps {
  position: [number, number, number];
  rotation: [number, number, number];
  id: string;
}

const Hoop: React.FC<ObstacleProps> = ({ position, rotation }) => (
  <group position={position} rotation={rotation}>
    {/* Outer Ring */}
    <mesh castShadow receiveShadow>
      <torusGeometry args={[0.5, 0.05, 16, 50]} />
      <meshStandardMaterial color="#ffcc00" emissive="#ffaa00" emissiveIntensity={0.2} />
    </mesh>
    {/* String/Support if needed, for now floating */}
  </group>
);

const Gate: React.FC<ObstacleProps> = ({ position, rotation }) => (
  <group position={position} rotation={rotation}>
    {/* Left Post */}
    <mesh position={[-0.6, 0.75, 0]} castShadow>
      <cylinderGeometry args={[0.05, 0.05, 1.5]} />
      <meshStandardMaterial color="#eeeeee" />
    </mesh>
    {/* Right Post */}
    <mesh position={[0.6, 0.75, 0]} castShadow>
      <cylinderGeometry args={[0.05, 0.05, 1.5]} />
      <meshStandardMaterial color="#eeeeee" />
    </mesh>
    {/* Top Bar */}
    <mesh position={[0, 1.5, 0]} castShadow>
      <boxGeometry args={[1.3, 0.1, 0.1]} />
      <meshStandardMaterial color="#ff4444" />
    </mesh>
    {/* Fabric/Banner inside */}
    <mesh position={[0, 0.75, 0]}>
        <planeGeometry args={[1.1, 1.4]} />
        <meshBasicMaterial color="#ff0000" transparent opacity={0.2} side={2} />
    </mesh>
  </group>
);

const Pillar: React.FC<ObstacleProps> = ({ position, rotation }) => (
  <group position={position} rotation={rotation}>
    <mesh position={[0, 1.5, 0]} castShadow>
      <cylinderGeometry args={[0.2, 0.2, 3, 32]} />
      <meshStandardMaterial color="#0088ff" />
    </mesh>
    <mesh position={[0, 3.2, 0]}>
        <sphereGeometry args={[0.25]} />
        <meshStandardMaterial color="white" emissive="white" emissiveIntensity={0.5} />
    </mesh>
  </group>
);

const LandingPad: React.FC<ObstacleProps> = ({ position, rotation }) => (
  <group position={position} rotation={rotation}>
    <mesh receiveShadow>
      <cylinderGeometry args={[0.6, 0.7, 0.1, 32]} />
      <meshStandardMaterial color="#333" />
    </mesh>
    <mesh position={[0, 0.06, 0]} rotation={[-Math.PI/2, 0, 0]}>
      <circleGeometry args={[0.4, 32]} />
      <meshBasicMaterial color="#00ff00" />
    </mesh>
    <Text 
      position={[0, 0.07, 0]} 
      rotation={[-Math.PI/2, 0, 0]} 
      fontSize={0.3} 
      color="black"
      anchorX="center"
      anchorY="middle"
    >
      H
    </Text>
  </group>
);

const Tunnel: React.FC<ObstacleProps> = ({ position, rotation }) => (
  <group position={position} rotation={rotation}>
    <mesh castShadow receiveShadow rotation={[0, 0, Math.PI/2]}>
      <cylinderGeometry args={[0.6, 0.6, 2, 32, 1, true]} />
      <meshStandardMaterial color="#5500aa" side={2} />
    </mesh>
    {/* Ribs for visual */}
    <mesh position={[0.9, 0, 0]} rotation={[0, 0, Math.PI/2]}>
         <torusGeometry args={[0.62, 0.05, 16, 32]} />
         <meshStandardMaterial color="white" />
    </mesh>
    <mesh position={[-0.9, 0, 0]} rotation={[0, 0, Math.PI/2]}>
         <torusGeometry args={[0.62, 0.05, 16, 32]} />
         <meshStandardMaterial color="white" />
    </mesh>
  </group>
);

export const ObstacleRenderer: React.FC<{ type: ObstacleType } & ObstacleProps> = (props) => {
  switch (props.type) {
    case ObstacleType.HOOP: return <Hoop {...props} />;
    case ObstacleType.GATE: return <Gate {...props} />;
    case ObstacleType.PILLAR: return <Pillar {...props} />;
    case ObstacleType.LANDING_PAD: return <LandingPad {...props} />;
    case ObstacleType.TUNNEL: return <Tunnel {...props} />;
    default: return null;
  }
};
