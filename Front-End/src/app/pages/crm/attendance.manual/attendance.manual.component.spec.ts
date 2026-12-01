import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttendanceManualComponent } from './attendance.manual.component';

describe('AttendanceManualComponent', () => {
  let component: AttendanceManualComponent;
  let fixture: ComponentFixture<AttendanceManualComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AttendanceManualComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AttendanceManualComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
