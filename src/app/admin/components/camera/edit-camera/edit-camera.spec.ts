import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditCamera } from './edit-camera';

describe('EditCamera', () => {
  let component: EditCamera;
  let fixture: ComponentFixture<EditCamera>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditCamera],
    }).compileComponents();

    fixture = TestBed.createComponent(EditCamera);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
