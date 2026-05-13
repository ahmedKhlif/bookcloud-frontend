import {
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  Scene,
  SpotLight,
  WebGLRenderer,
} from 'three';

export class RegisterReadingRoomScene {
  private renderer?: WebGLRenderer;
  private scene?: Scene;
  private camera?: PerspectiveCamera;
  private worldGroup = new Group();
  private bookGroups: Group[] = [];
  private particles?: Points;
  private animationId = 0;
  private tilt = { x: 0, y: 0 };

  private readonly mouseMoveHandler = (event: MouseEvent): void => {
    const nx = (event.clientX / window.innerWidth - 0.5) * 2;
    const ny = (event.clientY / window.innerHeight - 0.5) * 2;
    this.tilt.y = nx * 0.09;
    this.tilt.x = -ny * 0.09;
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

    this.camera = new PerspectiveCamera(48, width / height, 0.5, 200);
    this.camera.position.set(0, 14, 14);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.host.appendChild(this.renderer.domElement);

    const warm = new SpotLight(0xfff8e7, 2.4, 80, Math.PI / 5, 0.35, 1);
    warm.position.set(0, 22, 4);
    warm.target.position.set(0, 0, 0);
    this.scene.add(warm);
    this.scene.add(warm.target);

    const rim = new PointLight(0x7b5ea7, 1.4, 60);
    rim.position.set(-14, 10, 6);
    this.scene.add(rim);
    this.scene.add(new AmbientLight(0xffffff, 0.35));

    const floor = new Mesh(
      new PlaneGeometry(80, 80),
      new MeshStandardMaterial({ color: 0x141018, roughness: 0.95 }),
    );
    floor.rotation.x = -Math.PI / 2;
    this.worldGroup.add(floor);

    const coverMaterial = new MeshStandardMaterial({
      color: 0x5a3d7a,
      roughness: 0.45,
    });
    const pageMaterial = new MeshStandardMaterial({
      color: 0xf5f1ff,
      roughness: 0.35,
      transparent: true,
      opacity: 0.92,
    });

    for (let index = 0; index < 8; index++) {
      const bookGroup = new Group();
      const angle = (index / 8) * Math.PI * 2;
      const radius = 7 + (index % 3) * 0.4;
      bookGroup.position.set(
        Math.cos(angle) * radius,
        2 + (index % 4) * 0.4,
        Math.sin(angle) * radius,
      );
      bookGroup.rotation.y = angle + Math.PI / 2;

      const cover = new Mesh(new BoxGeometry(2.2, 0.35, 3), coverMaterial);
      const pages = new Mesh(new PlaneGeometry(2.1, 2.9), pageMaterial);
      pages.rotation.x = -Math.PI / 2;
      pages.position.y = 0.05;

      bookGroup.add(cover);
      bookGroup.add(pages);

      this.bookGroups.push(bookGroup);
      this.worldGroup.add(bookGroup);
    }

    const particlePositions = new Float32Array(100 * 3);
    for (let index = 0; index < 100; index++) {
      particlePositions[index * 3] = (Math.random() - 0.5) * 24;
      particlePositions[index * 3 + 1] = 2 + Math.random() * 10;
      particlePositions[index * 3 + 2] = (Math.random() - 0.5) * 24;
    }

    const particleGeometry = new BufferGeometry();
    particleGeometry.setAttribute(
      'position',
      new Float32BufferAttribute(particlePositions, 3),
    );
    this.particles = new Points(
      particleGeometry,
      new PointsMaterial({
        color: 0x00d4ff,
        size: 0.09,
        transparent: true,
        opacity: 0.85,
      }),
    );
    this.worldGroup.add(this.particles);
    this.scene.add(this.worldGroup);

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

    this.particles?.geometry.dispose();
    (this.particles?.material as PointsMaterial | undefined)?.dispose?.();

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
      this.worldGroup.rotation.x = this.tilt.x;
      this.worldGroup.rotation.y = this.tilt.y;

      this.bookGroups.forEach((group, index) => {
        group.position.y =
          2 + (index % 4) * 0.4 + Math.sin(time * 1.2 + index) * 0.25;
        group.rotation.y += 0.004;
      });

      if (this.particles) {
        const positions = this.particles.geometry.attributes['position']
          .array as Float32Array;
        for (let index = 0; index < 100; index++) {
          positions[index * 3 + 1] += 0.006 * Math.sin(time + index);
        }
        this.particles.geometry.attributes['position'].needsUpdate = true;
      }

      if (this.renderer && this.scene && this.camera) {
        this.renderer.render(this.scene, this.camera);
      }
    };

    frame();
  }
}
