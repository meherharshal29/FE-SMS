import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LivePackagesList } from './live-packages-list';

describe('LivePackagesList', () => {
  let component: LivePackagesList;
  let fixture: ComponentFixture<LivePackagesList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LivePackagesList],
    }).compileComponents();

    fixture = TestBed.createComponent(LivePackagesList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
