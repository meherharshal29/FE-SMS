import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookShoot } from './book-shoot';

describe('BookShoot', () => {
  let component: BookShoot;
  let fixture: ComponentFixture<BookShoot>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookShoot],
    }).compileComponents();

    fixture = TestBed.createComponent(BookShoot);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
