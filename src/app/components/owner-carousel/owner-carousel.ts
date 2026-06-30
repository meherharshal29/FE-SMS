import { Component, OnInit, OnDestroy, PLATFORM_ID, inject, signal, HostListener } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

export interface OwnerProfile {
  id: number;
  name: string;
  designation: string;
  experience: string;
  imageUrl: string;
}

@Component({
  selector: 'app-owner-carousel',
  standalone: true, // FIXED: Explicitly set standalone true so it imports cleanly anywhere
  imports: [CommonModule],
  templateUrl: './owner-carousel.html',
  styleUrl: './owner-carousel.scss',
})
export class OwnerCarouselComponent implements OnInit, OnDestroy { // FIXED: Changed name to match home.ts import rule
  private platformId = inject(PLATFORM_ID);

  // Dynamic screen width responsive signal tracking matrix layout width states
  private screenWidth = signal<number>(typeof window !== 'undefined' ? window.innerWidth : 1200);

  // Offset index tracking framework
  currentIndex = signal<number>(0);

  private slideInterval: any;

  profiles: OwnerProfile[] = [
    { id: 1, name: 'Aarav Sharma', designation: 'Founder & Chief Director', experience: '12+ Years Exp', imageUrl: 'https://media.istockphoto.com/id/165906976/vector/squirrel-sign.jpg?s=612x612&w=0&k=20&c=8zeXUT7q90AboPyUI6-ECr5HqAmFWoBz_nRA_OpGMqk=' },
    { id: 2, name: 'Ananya Goel', designation: 'Lead Creative Strategist', experience: '8+ Years Exp', imageUrl: 'https://media.istockphoto.com/id/165906976/vector/squirrel-sign.jpg?s=612x612&w=0&k=20&c=8zeXUT7q90AboPyUI6-ECr5HqAmFWoBz_nRA_OpGMqk=' },
    { id: 3, name: 'Vikram Malhotra', designation: 'Principal Production Architect', experience: '10+ Years Exp', imageUrl: 'https://media.istockphoto.com/id/165906976/vector/squirrel-sign.jpg?s=612x612&w=0&k=20&c=8zeXUT7q90AboPyUI6-ECr5HqAmFWoBz_nRA_OpGMqk=' },
    { id: 4, name: 'Rohan Mehta', designation: 'Head Visual Editor', experience: '7+ Years Exp', imageUrl: 'https://media.istockphoto.com/id/165906976/vector/squirrel-sign.jpg?s=612x612&w=0&k=20&c=8zeXUT7q90AboPyUI6-ECr5HqAmFWoBz_nRA_OpGMqk=' },
    { id: 5, name: 'Meera Nair', designation: 'Senior Cinematographer', experience: '9+ Years Exp', imageUrl: 'https://media.istockphoto.com/id/165906976/vector/squirrel-sign.jpg?s=612x612&w=0&k=20&c=8zeXUT7q90AboPyUI6-ECr5HqAmFWoBz_nRA_OpGMqk=' },
    { id: 6, name: 'Kabir Verma', designation: 'Studio Technical Lead', experience: '6+ Years Exp', imageUrl: 'https://media.istockphoto.com/id/165906976/vector/squirrel-sign.jpg?s=612x612&w=0&k=20&c=8zeXUT7q90AboPyUI6-ECr5HqAmFWoBz_nRA_OpGMqk=' },
    { id: 7, name: 'Sneha Reddy', designation: 'Operations Management', experience: '5+ Years Exp', imageUrl: 'https://media.istockphoto.com/id/165906976/vector/squirrel-sign.jpg?s=612x612&w=0&k=20&c=8zeXUT7q90AboPyUI6-ECr5HqAmFWoBz_nRA_OpGMqk=' }
  ];

  @HostListener('window:resize', [])
  onResize(): void {
    if (typeof window !== 'undefined') {
      this.screenWidth.set(window.innerWidth);
      // Boundary check protection context to safeguard track offsets after sharp screen resizing
      const maxIdx = this.getMaxSlideIndex();
      if (this.currentIndex() > maxIdx) {
        this.currentIndex.set(maxIdx);
      }
    }
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.startAutoSlide();
    }
  }

  // FIXED: Added public helper method expected directly by template layout track logic
  getVisibleItemsCount(): number {
    const width = this.screenWidth();
    if (width >= 1200) return 5;
    if (width >= 768) return 3;
    return 2; // Exactly 2 profile elements displayed simultaneously on mobile
  }

  startAutoSlide(): void {
    this.stopAutoSlide();
    this.slideInterval = setInterval(() => {
      this.nextSlide();
    }, 4000);
  }

  stopAutoSlide(): void {
    if (this.slideInterval) {
      clearInterval(this.slideInterval);
    }
  }

  prevSlide(): void {
    this.startAutoSlide();
    const maxIndex = this.getMaxSlideIndex();

    if (this.currentIndex() === 0) {
      this.currentIndex.set(maxIndex);
    } else {
      this.currentIndex.update(idx => idx - 1);
    }
  }

  nextSlide(): void {
    this.startAutoSlide();
    const maxIndex = this.getMaxSlideIndex();

    if (this.currentIndex() >= maxIndex) {
      this.currentIndex.set(0);
    } else {
      this.currentIndex.update(idx => idx + 1);
    }
  }

  private getMaxSlideIndex(): number {
    const count = this.getVisibleItemsCount();
    const max = this.profiles.length - count;
    return max > 0 ? max : 0;
  }

  ngOnDestroy(): void {
    this.stopAutoSlide();
  }
}