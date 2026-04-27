import { Component } from '@angular/core';

import { RouterOutlet } from '@angular/router';
import { MaterialModule } from 'src/app/material.module';
import type { CoreService } from 'src/app/services/core.service';

@Component({
  selector: 'app-blank',
  templateUrl: './blank.component.html',
  styleUrls: [],
  imports: [RouterOutlet, MaterialModule],
})
export class BlankComponent {
  private htmlElement!: HTMLHtmlElement;

  options = this.settings.getOptions();

  constructor(private settings: CoreService) {
    this.htmlElement = document.querySelector('html')!;
  }
}
