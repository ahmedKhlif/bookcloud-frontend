import * as THREE from 'three';

export interface GridBackdropSceneOptions {
  minWidth: number;
  minHeight: number;
  fallbackHeight: number;
  cameraFov: number;
  cameraPosition: [number, number, number];
  lookAt: [number, number, number];
  gridSize: number;
  gridDivisions: number;
  gridMajorColor: number;
  gridMinorColor: number;
  gridY: number;
  gridRotationX: number;
  ambientColor: number;
  ambientIntensity: number;
  rotationStep: number;
}

export class GridBackdropScene {
  private renderer?: THREE.WebGLRenderer;
  private scene?: THREE.Scene;
  private camera?: THREE.PerspectiveCamera;
  private grid?: THREE.GridHelper;
  private resizeListener?: () => void;
  private frameId = 0;

  constructor(
    private readonly root: HTMLElement,
    private readonly canvas: HTMLCanvasElement,
    private readonly options: GridBackdropSceneOptions,
  ) {}

  init(): void {
    const width = Math.max(
      this.options.minWidth,
      this.canvas.clientWidth || this.root.clientWidth,
    );
    const height = Math.max(
      this.options.minHeight,
      this.canvas.clientHeight || this.options.fallbackHeight,
    );

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      this.options.cameraFov,
      width / height,
      0.1,
      50,
    );
    this.camera.position.set(...this.options.cameraPosition);
    this.camera.lookAt(...this.options.lookAt);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.setSize(width, height, false);
    this.renderer.setClearColor(0x000000, 0);

    this.grid = new THREE.GridHelper(
      this.options.gridSize,
      this.options.gridDivisions,
      this.options.gridMajorColor,
      this.options.gridMinorColor,
    );
    this.grid.position.y = this.options.gridY;
    this.grid.rotation.x = this.options.gridRotationX;
    this.scene.add(this.grid);
    this.scene.add(
      new THREE.AmbientLight(
        this.options.ambientColor,
        this.options.ambientIntensity,
      ),
    );

    this.frameId = requestAnimationFrame(() => this.renderLoop());
    this.resizeListener = () => this.resize();
    window.addEventListener('resize', this.resizeListener);
  }

  destroy(): void {
    cancelAnimationFrame(this.frameId);
    if (this.resizeListener) {
      window.removeEventListener('resize', this.resizeListener);
    }
    this.renderer?.dispose();
    this.scene?.clear();
  }

  private renderLoop(): void {
    if (this.grid) {
      this.grid.rotation.z += this.options.rotationStep;
    }
    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
    this.frameId = requestAnimationFrame(() => this.renderLoop());
  }

  private resize(): void {
    if (!this.camera || !this.renderer) {
      return;
    }

    const width = Math.max(
      this.options.minWidth,
      this.canvas.clientWidth || this.root.clientWidth,
    );
    const height = Math.max(
      this.options.minHeight,
      this.canvas.clientHeight || this.options.fallbackHeight,
    );

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }
}
