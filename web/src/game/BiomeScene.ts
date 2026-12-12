import Phaser from 'phaser';
import { BirdLoader } from '../core/services/birdLoader';

// Mirrors GodotClient/Scenes/Biome.tscn: same layer colors, bands, and camera bounds.
const WORLD_WIDTH = 1920;
const WORLD_HEIGHT = 1080;
const CAMERA_MIN_X = 0;
const CAMERA_MAX_X = 5000;
const CAMERA_START_X = 960;
const DRAG_SENSITIVITY = 1.0;

interface Layer {
  name: string;
  scrollFactor: number;
  color: number;
  top: number;
}

// Parallax layers, back to front. Sky has no scroll; foreground moves 1:1 with the camera.
const LAYERS: Layer[] = [
  { name: 'sky', scrollFactor: 0, color: 0x87ceeb, top: 0 },
  { name: 'distantTrees', scrollFactor: 0.2, color: 0x4c7f4c, top: 600 },
  { name: 'midground', scrollFactor: 0.5, color: 0x336633, top: 750 },
  { name: 'foreground', scrollFactor: 1.0, color: 0x222244, top: 900 },
];

export class BiomeScene extends Phaser.Scene {
  private dragLastX: number | null = null;

  constructor() {
    super('BiomeScene');
  }

  preload(): void {
    this.load.text('birds', 'data/birds.json');
  }

  create(): void {
    this.createLayers();
    this.createHud();
    this.loadBirdData();
    this.setupDragToScroll();

    // Camera centre is what the Godot camera used; Phaser scrollX is the left edge.
    this.cameras.main.setScroll(CAMERA_START_X - WORLD_WIDTH / 2, 0);
  }

  private createLayers(): void {
    // Each band is wide enough that it still covers the screen at the edge of the camera range.
    const bandX = -WORLD_WIDTH;
    const bandWidth = WORLD_WIDTH * 2 + CAMERA_MAX_X;

    LAYERS.forEach((layer, depth) => {
      this.add
        .rectangle(bandX, layer.top, bandWidth, WORLD_HEIGHT - layer.top, layer.color)
        .setOrigin(0, 0)
        .setScrollFactor(layer.scrollFactor)
        .setDepth(depth)
        .setName(layer.name);
    });
  }

  private createHud(): void {
    this.add
      .text(24, 24, 'Feather Quest', { fontFamily: 'sans-serif', fontSize: '36px', color: '#ffffff' })
      .setScrollFactor(0)
      .setDepth(100);

    this.add
      .text(24, 72, 'Drag to look around', { fontFamily: 'sans-serif', fontSize: '24px', color: '#ffffff' })
      .setScrollFactor(0)
      .setDepth(100)
      .setName('hint');
  }

  private loadBirdData(): void {
    const json = this.cache.text.get('birds') as string;
    const database = new BirdLoader().loadFromJson(json);

    this.add
      .text(24, 120, `Birds loaded: ${database.size}`, { fontFamily: 'sans-serif', fontSize: '20px', color: '#ffffff' })
      .setScrollFactor(0)
      .setDepth(100);
  }

  private setupDragToScroll(): void {
    // Phaser pointer events fire for both mouse and touch, so one handler covers both.
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.dragLastX = pointer.x;
    });

    this.input.on('pointerup', () => {
      this.dragLastX = null;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!pointer.isDown || this.dragLastX === null) return;

      const deltaX = pointer.x - this.dragLastX;
      this.dragLastX = pointer.x;

      // Drag right moves the view left, like the Godot camera's natural scrolling.
      const cam = this.cameras.main;
      const centerX = cam.scrollX + WORLD_WIDTH / 2 - deltaX * DRAG_SENSITIVITY;
      const clampedCenter = Phaser.Math.Clamp(centerX, CAMERA_MIN_X, CAMERA_MAX_X);
      cam.setScroll(clampedCenter - WORLD_WIDTH / 2, 0);
    });
  }
}
