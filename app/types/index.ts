// Core types for the Spaces app

export interface User {
  id: string;
  username: string;
  email: string;
  character: Character | null;
  createdAt: Date;
}

export interface Character {
  id: string;
  userId: string;
  imageData: string; // Base64 encoded PNG
  width: number;
  height: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Space {
  id: string;
  name: string;
  ownerId: string;
  gridWidth: number;
  gridHeight: number;
  cellSize: number; // Size of each grid cell in pixels
  grid: SpaceCell[][]; // 2D array of cells
  backgroundColor: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SpaceCell {
  color: string;
  isWalkable: boolean;
  isInteractive: boolean;
  interactionType?: InteractionType;
  interactionData?: Record<string, unknown>;
}

export type InteractionType = 'portal' | 'chat_zone' | 'sign' | 'trigger';

export interface Position {
  x: number;
  y: number;
}

export interface SpaceParticipant {
  user: User;
  character: Character;
  position: Position;
  isOnline: boolean;
  lastSeen: Date;
}

export interface Message {
  id: string;
  spaceId: string;
  userId: string;
  content: string;
  timestamp: Date;
}

// Drawing tool types
export type DrawingTool = 'brush' | 'eraser' | 'fill';

export interface DrawingState {
  tool: DrawingTool;
  color: string;
  brushSize: number;
  isDrawing: boolean;
}
