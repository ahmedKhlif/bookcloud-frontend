import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface SectionRevealOptions {
  titleSelector: string;
  cardSelector: string;
  titleStart?: string;
  cardsStart?: string;
  titleOffsetY?: number;
  cardOffsetY?: number;
  titleDuration?: number;
  cardDuration?: number;
  cardStagger?: number;
}

export class SectionScrollRevealAnimations {
  init(root: HTMLElement, options: SectionRevealOptions): void {
    const title = root.querySelector(options.titleSelector);
    const cards = root.querySelectorAll(options.cardSelector);

    if (title) {
      gsap.from(title, {
        scrollTrigger: {
          trigger: root,
          start: options.titleStart ?? 'top 85%',
          toggleActions: 'play none none none',
        },
        y: options.titleOffsetY ?? 24,
        opacity: 0,
        duration: options.titleDuration ?? 0.55,
        ease: 'power2.out',
      });
    }

    if (cards.length > 0) {
      gsap.from(cards, {
        scrollTrigger: {
          trigger: root,
          start: options.cardsStart ?? 'top 78%',
          toggleActions: 'play none none none',
        },
        y: options.cardOffsetY ?? 28,
        opacity: 0,
        duration: options.cardDuration ?? 0.5,
        stagger: options.cardStagger ?? 0.05,
        ease: 'power2.out',
      });
    }
  }

  destroy(root: HTMLElement): void {
    ScrollTrigger.getAll().forEach((trigger) => {
      if (trigger.trigger === root) {
        trigger.kill();
      }
    });
  }
}
