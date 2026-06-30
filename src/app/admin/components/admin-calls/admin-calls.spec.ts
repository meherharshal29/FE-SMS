import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminCalls } from './admin-calls';

describe('AdminCalls', () => {
  let component: AdminCalls;
  let fixture: ComponentFixture<AdminCalls>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminCalls],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminCalls);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
