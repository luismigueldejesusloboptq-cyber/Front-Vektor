import {
  Component
} from '@angular/core';

import {
  CommonModule
} from '@angular/common';

import {
  FormsModule
} from '@angular/forms';

import {
  AiService
} from '../../services/ai.service';

@Component({
  selector: 'app-ai-chat',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './ai-chat.html',
  styleUrl: './ai-chat.css'
})
export class AiChat {

  aberto = false;

  carregando = false;

  mensagem = '';

  mensagens: any[] = [

    {
      autor: 'ia',
      texto: 'Olá 👋 Sou a Vektor AI. Como posso ajudar sua vida financeira hoje?'
    }

  ];

  constructor(
    private aiService: AiService
  ) {}

  toggleChat(): void {

    this.aberto = !this.aberto;

  }

  async enviarMensagem(): Promise<void> {

    if (!this.mensagem.trim()) return;

    const textoUsuario = this.mensagem;

    this.mensagens.push({
      autor: 'user',
      texto: textoUsuario
    });

    this.mensagem = '';

    this.carregando = true;

    const resposta =
      await this.aiService
      .enviarMensagem(textoUsuario);

    this.mensagens.push({
      autor: 'ia',
      texto: resposta
    });

    this.carregando = false;

  }

}