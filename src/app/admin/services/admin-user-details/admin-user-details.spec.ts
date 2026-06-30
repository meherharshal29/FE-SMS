import { TestBed } from '@angular/core/testing';

import { AdminUserDetails } from './admin-user-details';

describe('AdminUserDetails', () => {
  let service: AdminUserDetails;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AdminUserDetails);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
