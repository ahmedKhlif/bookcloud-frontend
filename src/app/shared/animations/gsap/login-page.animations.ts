import gsap from 'gsap';

export class LoginPageAnimations {
  private entrance?: gsap.core.Timeline;
  private hoverTweens: gsap.core.Tween[] = [];
  private forgotEnvelopeFloat?: gsap.core.Tween;
  private cleanups: Array<() => void> = [];

  init(options: {
    submitButton?: HTMLButtonElement | null;
    googleButton?: HTMLElement | null;
  }): void {
    this.runEntrance();
    this.setupHoverTween(options.googleButton);
    this.setupHoverTween(options.submitButton, {
      scale: 1.03,
      filter: 'brightness(1.1)',
    });
  }

  togglePassword(eye: Element | null, visible: boolean): void {
    if (!eye) {
      return;
    }
    gsap.to(eye, {
      rotation: visible ? 180 : 0,
      duration: 0.35,
      ease: 'power2.out',
    });
  }

  async closeForgotModal(
    backdrop: Element | null,
    sheet: HTMLElement | null,
    envelope?: HTMLElement | null,
  ): Promise<void> {
    this.forgotEnvelopeFloat?.kill();
    this.forgotEnvelopeFloat = undefined;
    if (envelope) {
      gsap.killTweensOf(envelope);
    }
    if (!backdrop || !sheet) {
      return;
    }

    await Promise.all([
      gsap.to(backdrop, { opacity: 0, duration: 0.3, ease: 'power2.in' }),
      gsap.to(sheet, { y: '100%', duration: 0.45, ease: 'power3.in' }),
    ]);
  }

  openForgotModal(backdrop: Element | null, sheet: HTMLElement | null): void {
    if (!backdrop || !sheet) {
      return;
    }

    gsap.set(sheet, { y: '100%' });
    gsap.set(backdrop, { opacity: 0 });
    gsap.to(backdrop, { opacity: 1, duration: 0.38, ease: 'power2.out' });
    gsap.to(sheet, { y: 0, duration: 0.58, ease: 'power3.out', delay: 0.04 });
  }

  playForgotSuccess(envelope: HTMLElement | null): void {
    if (!envelope) {
      return;
    }

    this.forgotEnvelopeFloat?.kill();
    gsap.killTweensOf(envelope);
    gsap.fromTo(
      envelope,
      { scale: 0.45, opacity: 0, rotateX: -22, transformPerspective: 520 },
      {
        scale: 1,
        opacity: 1,
        rotateX: 0,
        duration: 0.75,
        ease: 'elastic.out(1, 0.62)',
      },
    );
    this.forgotEnvelopeFloat = gsap.to(envelope, {
      y: -12,
      duration: 1.45,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
    });
  }

  async successTransition(card: Element | null): Promise<void> {
    if (!card) {
      return;
    }
    await gsap.to(card, { scale: 1.06, duration: 0.22, ease: 'power2.out' });
    card.classList.add('login-success-flash');
    await gsap.to(card, { scale: 1, duration: 0.35, ease: 'power2.out' });
    card.classList.remove('login-success-flash');
  }

  shakeCard(card: Element | null): void {
    if (!card) {
      return;
    }
    gsap.fromTo(
      card,
      { x: 0 },
      { x: 10, duration: 0.06, repeat: 5, yoyo: true, ease: 'power1.inOut' },
    );
  }

  ripple(button: HTMLElement, event: MouseEvent): void {
    const dot = document.createElement('span');
    dot.className = 'ripple-dot';
    const rect = button.getBoundingClientRect();
    dot.style.left = `${event.clientX - rect.left}px`;
    dot.style.top = `${event.clientY - rect.top}px`;
    button.appendChild(dot);
    gsap.fromTo(
      dot,
      { scale: 0, opacity: 0.6 },
      { scale: 4, opacity: 0, duration: 0.55, onComplete: () => dot.remove() },
    );
  }

  destroy(): void {
    this.forgotEnvelopeFloat?.kill();
    this.entrance?.kill();
    this.hoverTweens.forEach((tween) => tween.kill());
    this.cleanups.forEach((cleanup) => cleanup());
  }

  private runEntrance(): void {
    this.entrance = gsap.timeline({ defaults: { ease: 'power3.out' } });
    const canvasLayer = document.querySelector('.login-canvas-layer');
    if (canvasLayer) {
      this.entrance.from(canvasLayer, { opacity: 0, duration: 1 }, 0);
    }
    this.entrance.from(
      '.login-card',
      { y: 40, opacity: 0, duration: 0.7 },
      0.15,
    );
    this.entrance.from(
      '.login-book-icon',
      { scale: 0, duration: 0.65, ease: 'elastic.out(1, 0.6)' },
      0.55,
    );
    this.entrance.from(
      '.login-title-block .t1',
      { y: 24, opacity: 0, duration: 0.35 },
      0.65,
    );
    this.entrance.from(
      '.login-title-block .t2',
      { y: 24, opacity: 0, duration: 0.35 },
      0.78,
    );
    this.entrance.from(
      '.btn-google',
      { x: -24, opacity: 0, duration: 0.35 },
      0.85,
    );
    this.entrance.from(
      '.divider',
      { scaleX: 0, opacity: 0, duration: 0.3 },
      0.92,
    );
    this.entrance.from(
      '.field-email',
      { x: -28, opacity: 0, duration: 0.35 },
      1,
    );
    this.entrance.from(
      '.field-password',
      { x: -28, opacity: 0, duration: 0.35 },
      1.12,
    );
    this.entrance.from('.login-meta-row', { opacity: 0, duration: 0.3 }, 1.2);
    this.entrance.from(
      '.btn-submit',
      { y: 20, opacity: 0, duration: 0.4 },
      1.28,
    );
    this.entrance.from(
      '.login-footer-link',
      { opacity: 0, duration: 0.35 },
      1.38,
    );
  }

  private setupHoverTween(
    element: HTMLElement | HTMLButtonElement | null | undefined,
    vars: gsap.TweenVars = { scale: 1.02, duration: 0.25, ease: 'power2.out' },
  ): void {
    if (!element) {
      return;
    }

    const tween = gsap.to(element, { ...vars, paused: true });
    const onEnter = (): void => {
      tween.play();
    };
    const onLeave = (): void => {
      tween.reverse();
    };

    element.addEventListener('mouseenter', onEnter);
    element.addEventListener('mouseleave', onLeave);

    this.hoverTweens.push(tween);
    this.cleanups.push(() => {
      element.removeEventListener('mouseenter', onEnter);
      element.removeEventListener('mouseleave', onLeave);
    });
  }
}
