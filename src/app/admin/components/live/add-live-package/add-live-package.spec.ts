import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddLivePackage } from './add-live-package';

describe('AddLivePackage', () => {
  let component: AddLivePackage;
  let fixture: ComponentFixture<AddLivePackage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddLivePackage],
    }).compileComponents();

    fixture = TestBed.createComponent(AddLivePackage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
