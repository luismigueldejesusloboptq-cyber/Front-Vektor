import { Component, inject } from '@angular/core';

import { FormsModule } from '@angular/forms';

import { Router } from '@angular/router';

import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class RegisterComponent {

  nome = '';

  email = '';

  senha = '';

  confirmSenha = '';

  loading = false;

  erro = '';

  private authService = inject(AuthService);

  private router = inject(Router);

  onRegister(){

    this.erro = '';

    if(this.senha !== this.confirmSenha){

      this.erro = 'As senhas não coincidem';

      return;

    }

    this.loading = true;

    const payload = {

      nome: this.nome,

      email: this.email,

      senha: this.senha

    };

    this.authService.register(payload)
      .subscribe({

        next: ()=>{

          this.loading = false;

          this.router.navigate(['/login']);

        },

        error: (err)=>{

          this.loading = false;

          console.log(err);

          this.erro = 'Erro ao criar conta';

        }

      });

  }

}