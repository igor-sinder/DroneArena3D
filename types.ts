export enum ObstacleType {
  HOOP = 'HOOP', // Argola para passar por dentro
  GATE = 'GATE', // Trave/Portal
  PILLAR = 'PILLAR', // Coluna para slalom
  LANDING_PAD = 'LANDING_PAD', // Base de pouso
  TUNNEL = 'TUNNEL' // Túnel
}

export interface ObstacleData {
  id: string;
  type: ObstacleType;
  position: [number, number, number]; // [x, y, z]
  rotation: [number, number, number]; // [x, y, z] in radians
  description?: string;
}

export interface ArenaConfig {
  obstacles: ObstacleData[];
}
