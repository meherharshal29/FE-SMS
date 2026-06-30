import { Component, OnInit, AfterViewInit, HostListener, Inject, PLATFORM_ID, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { gsap } from 'gsap';
import { RouterModule } from '@angular/router';

interface ImageItem {
  url: string;
  alt: string;
}

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './hero.html',
  styleUrl: './hero.scss'
})
export class HeroComponent implements OnInit, AfterViewInit {
  constructor(@Inject(PLATFORM_ID) private platformId: Object) { }

  // Original Image Data
  imageUrls: ImageItem[] = [
    { url: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', alt: 'Model 1' },
    { url: 'https://images.unsplash.com/photo-1615892139607-dc2d47e0926e?q=80&w=1176&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', alt: 'Model 2' },
    { url: 'https://images.unsplash.com/photo-1624913503273-5f9c4e980dba?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', alt: 'Model 3' },
    { url: 'https://www.ec-mall.com/media/catalog/product/cache/9e060b1b3b357cb140b27d2b51b02644/s/_/s_o_sony-fe-50mm-f1.4-gm-3.webp', alt: 'Model 4' },
    { url: 'https://x.imastudent.com/content/0036223_dji-rs-3-gimbal-stabilizer-combo-dji-rs3-combo_500.jpeg', alt: 'Model 5' },
    { url: 'https://2.img-dpreview.com/files/p/TS2400x2400~sample_galleries/7292124126/9388098368.jpg', alt: 'Model 6' },
    { url: 'https://martcom.eu/assets/media/brands/canon/Canon-RF-70-200mm-F2.8-L-IS-USM-Z-04.jpg', alt: 'Model 10' },
    { url: 'assets/images/a.jpeg', alt: 'Model 11' },
    { url: 'https://i.ytimg.com/vi/DR7y-Bbflh0/maxresdefault.jpg', alt: 'Model 12' },

  ];

  columnOneImages = signal<ImageItem[]>([]);
  columnTwoImages = signal<ImageItem[]>([]);
  private minDesktopWidth = 900;

  ngOnInit(): void {
    const half = Math.ceil(this.imageUrls.length / 1);
    const col1 = this.imageUrls.slice(3, half);
    const col2 = this.imageUrls.slice(1, half);

    // Duplicate arrays to allow seamless resetting of the scroll
    this.columnOneImages.set([...col1, ...col2]);
    this.columnTwoImages.set([...col2, ...col1]);
  }

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      // Small delay to ensure browser layout calculation
      setTimeout(() => this.initHeroAnimation(), 100);
    }
  }

  @HostListener('window:resize')
  onResize(): void {
    if (isPlatformBrowser(this.platformId)) {
      gsap.killTweensOf('.image-column');
      this.initHeroAnimation();
    }
  }

  private initHeroAnimation(): void {
    const col1 = document.querySelector('.column-one') as HTMLElement;
    const col2 = document.querySelector('.column-two') as HTMLElement;

    if (!col1 || !col2) return;

    // Reset properties before recalculating
    gsap.set([col1, col2], { clearProps: 'all' });

    if (window.innerWidth >= this.minDesktopWidth) {
      // DESKTOP: Vertical Opposite Scrolling
      this.animate(col1, { yPercent: -50 }, { yPercent: 0 }, 10);
      this.animate(col2, { yPercent: 0 }, { yPercent: -50 }, 10);
    } else {
      // MOBILE: Horizontal Single Track Scrolling
      this.animate(col1, { x: 0 }, { x: -col1.scrollWidth / 2 }, 15);
      this.animate(col2, { x: 0 }, { x: -col2.scrollWidth / 2 }, 15);
    }
  }

  private animate(target: HTMLElement, from: object, to: object, duration: number) {
    gsap.fromTo(target, from, {
      ...to,
      ease: 'none',
      duration: duration,
      repeat: -1,
    });
  }

  scrollToStudio() {
    const element = document.querySelector('.studio-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }
}