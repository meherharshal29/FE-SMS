import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewLivePackage } from './view-live-package';

describe('ViewLivePackage', () => {
  let component: ViewLivePackage;
  let fixture: ComponentFixture<ViewLivePackage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewLivePackage],
    }).compileComponents();

    fixture = TestBed.createComponent(ViewLivePackage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
