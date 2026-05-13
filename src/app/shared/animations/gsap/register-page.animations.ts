import gsap from 'gsap';

export class RegisterPageAnimations {
  private entrance?: gsap.core.Timeline;

  init(): void {
    this.entrance = gsap.timeline();
    const canvasLayer = document.querySelector('.register-canvas-layer');
    if (canvasLayer) {
      this.entrance.from(canvasLayer, { opacity: 0, duration: 1 }, 0);
    }
    this.entrance.from(
      '.register-card',
      { y: 50, opacity: 0, duration: 0.75, ease: 'power3.out' },
      0.12,
    );
    this.entrance.from(
      '.step-pill',
      { opacity: 0, y: -12, stagger: 0.08, duration: 0.4 },
      0.25,
    );
  }

  animateStrength(score: number): void {
    const segments = document.querySelectorAll('.str-seg');
    const colors = ['#e74c3c', '#f39c12', '#f1c40f', '#2ecc71'];

    segments.forEach((segment, index) => {
      const active = index < score;
      gsap.to(segment, {
        scaleY: active ? 1 : 0.35,
        opacity: active ? 1 : 0.35,
        duration: 0.35,
        ease: 'power2.out',
      });
      if (active) {
        gsap.to(segment, {
          backgroundColor: colors[Math.min(score - 1, 3)],
          duration: 0.25,
        });
      }
    });
  }

  animateAvatarPreview(preview: Element | null): void {
    if (!preview) {
      return;
    }
    gsap.fromTo(
      preview,
      { scale: 0.85 },
      { scale: 1, duration: 0.45, ease: 'back.out(1.6)' },
    );
  }

  transitionToProfile(
    currentPanel: Element | null,
    nextPanel: Element | null,
    onSwitched: () => void,
    onReady: () => void,
  ): void {
    const timeline = gsap.timeline();
    if (currentPanel) {
      timeline.to(currentPanel, {
        x: -80,
        opacity: 0,
        duration: 0.35,
        ease: 'power2.in',
      });
    }
    timeline.add(onSwitched);
    if (nextPanel) {
      timeline.fromTo(
        nextPanel,
        { x: 80, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.4, ease: 'power2.out' },
        '-=0.05',
      );
    }
    timeline.add(onReady);
  }

  flipPreviewCard(card: Element | null): void {
    if (!card) {
      return;
    }
    gsap.set(card, { transformPerspective: 900 });
    gsap.fromTo(
      card,
      { rotationY: 90, opacity: 0 },
      { rotationY: 360, opacity: 1, duration: 1.1, ease: 'power3.out' },
    );
  }

  transitionToSuccess(
    currentPanel: Element | null,
    nextPanel: Element | null,
    onSwitched: () => void,
    onComplete: () => void,
  ): void {
    const timeline = gsap.timeline();
    if (currentPanel) {
      timeline.to(currentPanel, { x: -80, opacity: 0, duration: 0.35 });
    }
    timeline.add(onSwitched);
    if (nextPanel) {
      timeline.fromTo(
        nextPanel,
        { x: 80, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.45 },
        '-=0.1',
      );
    }
    timeline.add(onComplete);
  }

  playSuccess(checkPath: SVGPathElement | null): void {
    if (checkPath) {
      const length = checkPath.getTotalLength();
      checkPath.style.strokeDasharray = `${length}`;
      checkPath.style.strokeDashoffset = `${length}`;
      gsap.to(checkPath, {
        strokeDashoffset: 0,
        duration: 1.1,
        ease: 'power2.inOut',
      });
    }
    gsap.from('.success-title', {
      y: 40,
      opacity: 0,
      duration: 0.55,
      ease: 'bounce.out',
      delay: 0.2,
    });
    gsap.from('.success-sub', { opacity: 0, duration: 0.6, delay: 0.5 });
    gsap.from('.rain-book', {
      y: -120,
      opacity: 0,
      stagger: 0.06,
      duration: 0.55,
      ease: 'power2.out',
      delay: 0.35,
    });
    gsap.from('.success-cta', {
      y: 24,
      opacity: 0,
      duration: 0.45,
      delay: 0.75,
    });
  }

  shake(target: Element | null): void {
    if (!target) {
      return;
    }
    gsap.fromTo(
      target,
      { x: 0 },
      { x: 12, duration: 0.06, repeat: 5, yoyo: true },
    );
  }

  destroy(): void {
    this.entrance?.kill();
  }
}
