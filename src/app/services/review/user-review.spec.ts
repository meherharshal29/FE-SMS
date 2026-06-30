import { TestBed } from '@angular/core/testing';

import { UserReview } from './user-review';

describe('UserReview', () => {
  let service: UserReview;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserReview);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
