import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TareasEstuComponent } from './tareas-estu.component';

describe('TareasEstuComponent', () => {
  let component: TareasEstuComponent;
  let fixture: ComponentFixture<TareasEstuComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TareasEstuComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TareasEstuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
