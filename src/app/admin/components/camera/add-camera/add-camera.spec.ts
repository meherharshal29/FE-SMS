import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddCamera } from './add-camera';

describe('AddCamera', () => {
  let component: AddCamera;
  let fixture: ComponentFixture<AddCamera>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddCamera],
    }).compileComponents();

    fixture = TestBed.createComponent(AddCamera);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
