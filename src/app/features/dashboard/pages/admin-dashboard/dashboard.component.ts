import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ButtonComponent } from '../../../../shared/components/button/button.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, ButtonComponent],
  templateUrl:'./dashboard.html',
  // styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  constructor() {}

  ngOnInit(): void {
    // TODO: Load admin dashboard data
  }
}
