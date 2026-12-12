import Phaser from 'phaser';
import { BiomeScene } from './game/BiomeScene';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#87ceeb',
  // Design resolution matches the Godot project. FIT letterboxes to any screen,
  // so the whole biome stays visible on phones and laptops.
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1920,
    height: 1080,
  },
  input: {
    // Allow multi-touch input on phones; pointer events cover both mouse and touch.
    activePointers: 2,
  },
  scene: [BiomeScene],
});

export default game;
