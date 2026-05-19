import { ComponentFixture, TestBed } from '@angular/core/testing';

import { YachtGame } from './yacht-game';

describe('YachtGame', () => {
  let component: YachtGame;
  let fixture: ComponentFixture<YachtGame>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [YachtGame],
    }).compileComponents();

    fixture = TestBed.createComponent(YachtGame);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
