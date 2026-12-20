
import { Component } from '@angular/core';
import { CtViewer } from './components/ct-viewer/ct-viewer';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CtViewer],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {}