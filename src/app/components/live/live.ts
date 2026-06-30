import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Footer } from "../../common/footer/footer";
import { FloatingActionsComponent } from "../floating-actions/floating-actions";

interface ServiceCard {
  id: string;
  tag: string;
  title: string;
  description: string;
  image: string;
  icon: string; // svg path id, rendered inline in template
}

interface ClientLogo {
  name: string;
  initials: string;
}

@Component({
  selector: 'app-live',
  standalone: true,
  imports: [CommonModule, Footer, FloatingActionsComponent],
  templateUrl: './live.html',
  styleUrls: ['./live.scss']
})
export class LiveComponent {

  isOnAir = true;

  services: ServiceCard[] = [
    {
      id: 'streaming',
      tag: '01 — Broadcast',
      title: 'Live Streaming',
      description: 'Multi-camera live production for concerts, conferences, launches and sport. Switched, captioned and pushed to every platform that matters, in real time.',
      image: 'assets/images/004.JPG',
      icon: 'signal'
    },
    {
      id: 'photoshoot',
      tag: '02 — Stills',
      title: 'Photoshoot',
      description: 'Editorial, product and portrait photography shot on location or in studio. Lit, art-directed and retouched to a publication-ready standard.',
      image: 'assets/images/001.JPG',
      icon: 'aperture'
    },
    {
      id: 'videography',
      tag: '03 — Motion',
      title: 'Videography',
      description: 'Cinematic brand films, documentaries and event recaps. Full pipeline from storyboard through colour grade and sound design.',
      image: 'assets/images/002.JPG',
      icon: 'film'
    },
    {
      id: 'music',
      tag: '04 — Sound',
      title: 'Music & Live Acts',
      description: 'Booking, stage sound and live mixing for bands, DJs and showcases. From a 50-seat club night to a festival main stage.',
      image: 'assets/images/003.JPG',
      icon: 'waveform'
    }
  ];

  clients: ClientLogo[] = [
    { name: 'Nimbus Studios', initials: 'NS' },
    { name: 'Aperture Co.', initials: 'AC' },
    { name: 'Reel House', initials: 'RH' },
    { name: 'Loudwire', initials: 'LW' },
    { name: 'Frame & Co', initials: 'F&' },
    { name: 'Pulse Media', initials: 'PM' }
  ];

  stats = [
    { value: '480+', label: 'Live broadcasts' },
    { value: '120K', label: 'Frames retouched' },
    { value: '36', label: 'Cities covered' },
    { value: '24/7', label: 'On-call crew' }
  ];

  scrollToServices(): void {
    document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
  }
}