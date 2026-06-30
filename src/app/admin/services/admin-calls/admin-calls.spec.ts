import { TestBed } from '@angular/core/testing';

import { AdminCalls } from './admin-calls';

describe('AdminCalls', () => {
  let service: AdminCalls;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AdminCalls);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
