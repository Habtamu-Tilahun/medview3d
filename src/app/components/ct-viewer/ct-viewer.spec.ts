import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CtViewer } from './ct-viewer';

describe('CtViewer', () => {
  let component: CtViewer;
  let fixture: ComponentFixture<CtViewer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CtViewer],
    }).compileComponents();

    fixture = TestBed.createComponent(CtViewer);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
