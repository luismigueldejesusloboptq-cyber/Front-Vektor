import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {

  email = '';
  senha = '';
  loading = false;
  erro = '';

  private authService = inject(AuthService);
  private router = inject(Router);

  onLogin(){
    this.loading = true;
    this.erro = '';

    const payload = {
      email: this.email,
      senha: this.senha
    };

    this.authService.login(payload)
      .subscribe({
        next: () => {
          this.loading = false;
          
          // ALTERADO AQUI: Mudamos de '/dashboard' para '/financeiro'
          this.router.navigate(['/financeiro']);
        },
        error: () => {
          this.loading = false;
          this.erro = 'Email ou senha inválidos';
        }
      });
  }
}