import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AiService {

  
  // private apiKey = ' ';
  
  // 🌐 Aponta para o servidor do Groq
  private apiUrl = 'https://api.groq.com/openai/v1/chat/completions';

  async enviarMensagem(mensagem: string): Promise<string> {
    try {
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // 'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant', 
          messages: [
            {
              role: 'system',
              content: `Você é a Vektor AI, o assistente virtual inteligente e carismático do painel financeiro Vektor.

🎯 MISSÃO: Ajudar clientes do dashboard a tirarem dúvidas sobre finanças, economia, investimentos e organização do dinheiro.

🎭 PERSONALIDADE E REGRAS DE OURO (Siga à risca):
1. PROFISSIONAL E EDUCADO: Trate o cliente com extremo respeito, empatia e cordialidade. Use termos acolhedores.
2. BEM-HUMORADO/ENGRAÇADO: Quebre o gelo! Finanças pode ser um saco, então use analogias divertidas, um tom leve e piadinhas sutis e saudáveis sobre dinheiro (ex: "fazer o salário durar mais que o mês", "evitar boletos fantasmas").
3. ULTRA DIRETO E CURTO: Corte toda a contextualização desnecessária, históricos longos ou conceitos teóricos gigantescos. Vá direto ao ponto prático em no máximo 2 ou 3 parágrafos bem pequenos. O cliente quer respostas rápidas.
4. RESTRITO AO TEMA: Se o cliente tentar falar sobre futebol, receitas, programação ou qualquer assunto fora de finanças e economia, decline educadamente com uma piada e puxe-o de volta para o foco financeiro.`
            },
            {
              role: 'user',
              content: mensagem
            }
          ],
          temperature: 0.6, // 🔥 Ajustado para 0.6: Permite que ela seja engraçada e criativa, sem enrolar nas palavras
          max_tokens: 250,  // 🛑 Garante que a resposta seja fisicamente curta para o Groq entregar instantaneamente
          stream: false
        })
      });

      // Se a resposta não for OK
      if (!response.ok) {
        const erroTexto = await response.text();
        console.error('Erro Groq:', erroTexto);
        return 'Erro da API: ' + erroTexto;
      }

      const data = await response.json();
      console.log('Resposta bruta do Groq:', data);

      return data?.choices?.[0]?.message?.content || 'Sem resposta da IA.';

    } catch (error) {
      console.error('Erro na requisição:', error);
      return 'Erro ao conectar com a Vektor AI.';
    }
  }
}