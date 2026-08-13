import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardEstuComponent } from './dashboard-estu.component';

describe('DashboardEstuComponent', () => {
  let component: DashboardEstuComponent;
  let fixture: ComponentFixture<DashboardEstuComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DashboardEstuComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardEstuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
