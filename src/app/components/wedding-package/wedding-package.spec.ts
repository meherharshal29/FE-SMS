import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WeddingPackage } from './wedding-package';

describe('WeddingPackage', () => {
  let component: WeddingPackage;
  let fixture: ComponentFixture<WeddingPackage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WeddingPackage],
    }).compileComponents();

    fixture = TestBed.createComponent(WeddingPackage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
