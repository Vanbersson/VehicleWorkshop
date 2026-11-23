import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportNewAttendanceComponent } from './report.new.attendance.component';

describe('ReportNewAttendanceComponent', () => {
  let component: ReportNewAttendanceComponent;
  let fixture: ComponentFixture<ReportNewAttendanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportNewAttendanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReportNewAttendanceComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
