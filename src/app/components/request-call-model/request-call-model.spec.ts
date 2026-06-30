import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequestCallModel } from './request-call-model';

describe('RequestCallModel', () => {
  let component: RequestCallModel;
  let fixture: ComponentFixture<RequestCallModel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RequestCallModel],
    }).compileComponents();

    fixture = TestBed.createComponent(RequestCallModel);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
