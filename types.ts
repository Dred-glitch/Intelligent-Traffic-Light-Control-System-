
export enum TrafficLightColor {
  RED = 'RED',
  YELLOW = 'YELLOW',
  GREEN = 'GREEN'
}

export enum Direction {
  NORTH = 'NORTH',
  SOUTH = 'SOUTH',
  EAST = 'EAST',
  WEST = 'WEST'
}

export interface LaneState {
  direction: Direction;
  light: TrafficLightColor;
  vehicleCount: number;
  waitingTime: number;
  greenDuration: number;
}

export interface TrafficStats {
  throughput: number;
  averageWaitTime: number;
  totalVehiclesProcessed: number;
  congestionLevel: number;
}

export interface AIAnalysisResponse {
  recommendedDurations: Record<Direction, number>;
  optimizationReasoning: string;
  congestionReport: string;
}
