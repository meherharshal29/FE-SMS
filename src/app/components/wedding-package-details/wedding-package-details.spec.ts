import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WeddingPackageDetails } from './wedding-package-details';

describe('WeddingPackageDetails', () => {
  let component: WeddingPackageDetails;
  let fixture: ComponentFixture<WeddingPackageDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WeddingPackageDetails],
    }).compileComponents();

    fixture = TestBed.createComponent(WeddingPackageDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
