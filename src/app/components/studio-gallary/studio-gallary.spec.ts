import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StudioGallary } from './studio-gallary';

describe('StudioGallary', () => {
  let component: StudioGallary;
  let fixture: ComponentFixture<StudioGallary>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudioGallary],
    }).compileComponents();

    fixture = TestBed.createComponent(StudioGallary);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
