import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OwnerCarousel } from './owner-carousel';

describe('OwnerCarousel', () => {
  let component: OwnerCarousel;
  let fixture: ComponentFixture<OwnerCarousel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OwnerCarousel],
    }).compileComponents();

    fixture = TestBed.createComponent(OwnerCarousel);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
