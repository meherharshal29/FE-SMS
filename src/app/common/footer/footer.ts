import { Component } from '@angular/core';
import { AdminRoutingModule } from "../../admin/admin-routing-module";

@Component({
  selector: 'app-footer',
  imports: [AdminRoutingModule],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  currentYear = new Date().getFullYear();

}
