import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface PromoItem {
  title: string;
  subtitle: string;
  desc: string;
  saveAmount: string;
  image: string;
  link: string;
}

@Component({
  selector: 'app-promo',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './promo.html',
  styleUrl: './promo.scss'
})
export class PromoComponent {
  promoList = signal<PromoItem[]>([
    {
      title: 'Sony Alpha Series',
      subtitle: 'Body & Lens Kit',
      desc: 'High-speed autofocus and incredible low-light performance for creators.',
      saveAmount: 'Save 4000/- Day',
      image: 'https://images.unsplash.com/photo-1581591524425-c7e0978865fc?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      link: '/rental-all-item'
    },
    {
      title: 'Live Streaming',
      subtitle: 'Live Production',
      desc: 'High-quality 4K live streaming with multi-camera setup for weddings, events, conferences, concerts, and social media platforms.',
      saveAmount: 'Save up to ₹5,000/Day',
      image: 'assets/images/004.JPG',
      link: '/live'
    },
    {
      title: 'Lighting & Studio',
      subtitle: 'Flash & Constant',
      desc: 'Complete control over your light for portraits and commercial shoots.',
      saveAmount: 'Save 10,000/- Day',
      image: 'https://edu.huntsphoto.com/wp-content/uploads/Lighting-Class-Coverage.jpg',
      link: '/rental-all-item'
    }
  ]);
}