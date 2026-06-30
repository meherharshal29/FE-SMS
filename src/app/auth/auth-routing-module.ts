import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { authGuard } from '../guard/auth-guard';
import { RegisterComponent } from './components/register/register';
import { ProfileComponent } from './components/profile/profile';
import { LoginComponent } from './components/login/login';
import { OrderHistory } from './components/order-history/order-history';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'profile', component: ProfileComponent },
  { path: 'order-history', component: OrderHistory },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AuthRoutingModule {

}
