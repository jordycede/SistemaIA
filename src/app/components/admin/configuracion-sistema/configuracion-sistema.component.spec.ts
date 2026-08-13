import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OnfiguracionSistemaComponent } from './configuracion-sistema.component';

describe('OnfiguracionSistemaComponent', () => {
  let component: OnfiguracionSistemaComponent;
  let fixture: ComponentFixture<OnfiguracionSistemaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OnfiguracionSistemaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OnfiguracionSistemaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
