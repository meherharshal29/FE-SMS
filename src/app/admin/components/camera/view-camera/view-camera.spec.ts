import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewCamera } from './view-camera';

describe('ViewCamera', () => {
  let component: ViewCamera;
  let fixture: ComponentFixture<ViewCamera>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewCamera],
    }).compileComponents();

    fixture = TestBed.createComponent(ViewCamera);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
