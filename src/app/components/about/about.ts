import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Footer } from "../../common/footer/footer";
import { FloatingActionsComponent } from "../floating-actions/floating-actions";

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterLink, Footer, FloatingActionsComponent],
  templateUrl: './about.html',
  styleUrl: './about.scss'
})
export class AboutComponent {
  // Stats Section Data
  stats = signal([
    { value: '2000+', label: 'Events Captured' },
    { value: '500+', label: 'Premium Gear Assets' },
    { value: '99%', label: 'Satisfied Clients' },
    { value: '10+', label: 'Years Experience' }
  ]);

  // Founder's Milestone Journey Timeline
  journeyMilestones = signal([
    {
      year: '2021',
      title: 'The Spark',
      description: 'Started as a freelance photography venture in Nagpur with just a single mirrorless camera body and an absolute passion for capturing authentic visual stories.'
    },
    {
      year: '2023',
      title: 'Identifying The Gap',
      description: 'Realized how difficult it was for upcoming creators to get access to high-end cinema equipment locally. Transitioned into gear scaling and established a physical equipment collective.'
    },
    {
      year: '2025',
      title: 'Smart Media Solution Launch',
      description: 'Unified full-stack web development capabilities with media operations to build an interactive, all-in-one dynamic streaming, rental portal, and studio framework.'
    }
  ]);

  // Badges and Production Certifications
  certifications = signal([
    { title: 'Authorized Gear Rental Partner', authority: 'Smart Media Network' },
    { title: 'Masterclass Certification in Cinematography', authority: 'Production Academy' },
    { title: 'Advanced Color Grading & Post-Production', authority: 'Studio Labs' }
  ]);

  // Premium Studio Gear Inventory Highlights (Jary Details)
  gearInventory = signal([
    { category: 'Cinema Rigs', model: 'Sony Alpha FX Series', spec: '4K Full-Frame High Speed' },
    { category: 'Optics', model: 'G-Master Prime Lenses', spec: 'f/1.2 & f/1.4 Maximum Aperture' },
    { category: 'Stabilizers', model: 'DJI Ronin Ecosystem', spec: '3-Axis Pro Gimbal Tracking' },
    { category: 'Lighting', model: 'Aputure LED Panel Kits', spec: 'Studio-Grade High CRI Output' }
  ]);

  // Core Operations Framework
  pillars = signal([
    {
      icon: 'bi-camera-video',
      title: 'Capture',
      description: 'Using high-end cinema equipment and expert eyes to record pristine frame details.'
    },
    {
      icon: 'bi-layers',
      title: 'Create',
      description: 'Transforming foundational footage into custom compositions, studio artwork, and designs.'
    },
    {
      icon: 'bi-sliders',
      title: 'Craft',
      description: 'Polishing content down to micro-details via precise color grading, mastering, and editing.'
    },
    {
      icon: 'bi-box-seam',
      title: 'Rental',
      description: 'Providing direct community access to specialized camera kits, lenses, lighting, and stabilizing gear.'
    }
  ]);
}