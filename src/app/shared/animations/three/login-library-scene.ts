import {
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  Color,
  Fog,
  Float32BufferAttribute,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  Scene,
  WebGLRenderer,
} from 'three';

export class LoginLibraryScene {
  private renderer?: WebGLRenderer;
  private scene?: Scene;
  private camera?: PerspectiveCamera;
  private dust?: Points;
  private animationId = 0;
  private camZ = 12;
  private targetCam = { x: 0, y: 1.6 };

  private readonly mouseMoveHandler = (event: MouseEvent): void => {
    const nx = (event.clientX / window.innerWidth - 0.5) * 0.6;
    const ny = (event.clientY / window.innerHeight - 0.5) * 0.35;
    this.targetCam.x = Math.max(-0.3, Math.min(0.3, nx));
    this.targetCam.y = 1.55 + Math.max(-0.15, Math.min(0.15, -ny));
  };

  private readonly resizeHandler = (): void => {
    if (!this.renderer || !this.camera) {
      return;
    }
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  constructor(private readonly host: HTMLDivElement) {}

  init(): void {
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.scene = new Scene();
    this.scene.background = new Color(0x0a0a0f);
    this.scene.fog = new Fog(0x0a0a0f, 5, 28);

    this.camera = new PerspectiveCamera(58, width / height, 0.1, 120);
    this.camera.position.set(0, 1.55, this.camZ);

    this.renderer = new WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.host.appendChild(this.renderer.domElement);

    const ambient = new AmbientLight(0xfff5e4, 0.55);
    this.scene.add(ambient);

    const purple = new PointLight(0x7b5ea7, 2.2, 40);
    purple.position.set(0, 6, 4);
    this.scene.add(purple);

    const floor = new Mesh(
      new PlaneGeometry(24, 140),
      new MeshStandardMaterial({
        color: 0x151018,
        roughness: 0.95,
        metalness: 0.05,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);

    const shelfMaterial = new MeshStandardMaterial({
      color: 0x4a382f,
      roughness: 0.85,
    });
    const bookColors = [0xc45c38, 0x8b2942, 0x7a4a30, 0xb87333, 0xa84858];

    for (let z = -55; z < 55; z += 4.2) {
      for (const side of [-1, 1] as const) {
        const shelf = new Mesh(new BoxGeometry(0.2, 2.8, 2.6), shelfMaterial);
        shelf.position.set(side * 3.6, 1.4, z);
        this.scene.add(shelf);

        for (let index = 0; index < 9; index++) {
          const bookHeight = 0.18 + Math.random() * 0.28;
          const book = new Mesh(
            new BoxGeometry(0.24, bookHeight, 0.38),
            new MeshStandardMaterial({
              color: bookColors[index % bookColors.length],
              roughness: 0.55,
              metalness: 0.1,
            }),
          );
          book.position.set(
            side * 3.42,
            0.35 + bookHeight / 2 + (index % 3) * 0.42,
            z + ((index % 3) - 1) * 0.55,
          );
          this.scene.add(book);
        }
      }
    }

    const dustPositions = new Float32Array(150 * 3);
    for (let index = 0; index < 150; index++) {
      dustPositions[index * 3] = (Math.random() - 0.5) * 10;
      dustPositions[index * 3 + 1] = Math.random() * 4;
      dustPositions[index * 3 + 2] = -30 + Math.random() * 60;
    }

    const dustGeometry = new BufferGeometry();
    dustGeometry.setAttribute(
      'position',
      new Float32BufferAttribute(dustPositions, 3),
    );
    this.dust = new Points(
      dustGeometry,
      new PointsMaterial({
        color: 0xfff5e4,
        size: 0.045,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    );
    this.scene.add(this.dust);

    window.addEventListener('mousemove', this.mouseMoveHandler);
    window.addEventListener('resize', this.resizeHandler);

    this.animate();
  }

  destroy(): void {
    window.removeEventListener('mousemove', this.mouseMoveHandler);
    window.removeEventListener('resize', this.resizeHandler);

    cancelAnimationFrame(this.animationId);

    this.scene?.traverse((object) => {
      if (!(object instanceof Mesh)) {
        return;
      }
      object.geometry.dispose();
      const material = object.material;
      if (Array.isArray(material)) {
        material.forEach((entry) => entry.dispose());
      } else {
        material.dispose();
      }
    });

    this.dust?.geometry.dispose();
    (this.dust?.material as PointsMaterial | undefined)?.dispose?.();

    if (this.renderer) {
      this.renderer.dispose();
      const loseContext = this.renderer
        .getContext()
        .getExtension('WEBGL_lose_context') as {
        loseContext: () => void;
      } | null;
      loseContext?.loseContext();
    }
  }

  private animate(): void {
    let time = 0;

    const frame = (): void => {
      this.animationId = requestAnimationFrame(frame);
      time += 0.016;
      this.camZ -= 0.028;
      if (this.camZ < -28) {
        this.camZ += 52;
      }

      if (this.camera) {
        this.camera.position.z = this.camZ;
        this.camera.position.x +=
          (this.targetCam.x - this.camera.position.x) * 0.06;
        this.camera.position.y +=
          (this.targetCam.y - this.camera.position.y) * 0.06;
        this.camera.lookAt(0, 1.55, this.camZ - 24);
      }

      if (this.dust) {
        const positions = this.dust.geometry.attributes['position']
          .array as Float32Array;
        for (let index = 0; index < 150; index++) {
          positions[index * 3 + 1] += 0.004;
          if (positions[index * 3 + 1] > 5) {
            positions[index * 3 + 1] = 0;
          }
        }
        this.dust.geometry.attributes['position'].needsUpdate = true;
      }

      if (this.renderer && this.scene && this.camera) {
        this.renderer.render(this.scene, this.camera);
      }
    };

    frame();
  }
}
