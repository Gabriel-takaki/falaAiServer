# Buddy · Conversação em inglês por voz

[English](README.en.md) · **Servidor** em Node.js e TypeScript · [Interface em Angular](https://github.com/Gabriel-takaki/buddyClient) · [Testes](test/conversation.test.cjs)

Como corrigir o inglês de alguém sem interromper a conversa? Quando a pessoa termina uma frase, o Buddy inicia duas tarefas em paralelo. Uma mantém o diálogo e produz o áudio da resposta. A outra explica o que a pessoa poderia dizer de outra forma.

> **Exemplo ilustrativo**<br>
> Aluno · “Yesterday I go to the park.”<br>
> Buddy · “What did you see there?”<br>
> Correção · Use **went** no lugar de **go** para falar do passado.

## Como funciona

~~~mermaid
flowchart LR
    A[Áudio do navegador] --> B[Transcrição]
    B -->|Frase final| C[Orquestração]
    C --> D[Resposta com contexto]
    D --> E[Síntese de voz]
    E -->|buddyAudio| F[Interface]
    C --> G[Revisão gramatical]
    G -->|gptAnalyze| F
~~~

- [Transcrição](speechToTextUtils.ts) recebe os blocos de áudio via Socket.IO e abre o fluxo de reconhecimento do Google Cloud.
- [Orquestração](mainService.ts) espera a transcrição final antes de chamar o modelo. Assim, resultados parciais da mesma fala não iniciam novas respostas.
- [Diálogo e revisão](chatUtils.ts) usam contextos distintos. Só o diálogo precisa do histórico. A revisão recebe a frase atual.
- [Síntese de voz](textToSpeechUtils.ts) devolve o áudio à interface. A correção pode chegar antes dele.

## Experimente sem credenciais

Com Node.js 24 e npm, execute na raiz do projeto.

~~~sh
npm ci --ignore-scripts
npm test
~~~

O comando compila o TypeScript e roda três testes com serviços simulados. O terceiro mantém a síntese de voz pendente para verificar se a correção chega ao navegador de forma independente. Nenhum teste abre o microfone ou chama APIs pagas.

## Integração com voz

Este é um **protótipo de 2024 para uma sessão local**. Para usar os serviços reais, revise os modelos configurados em `mainService.ts`, configure `OPENAI_API_KEY` no ambiente do servidor e forneça as credenciais padrão do Google Cloud para reconhecimento e síntese de fala. Mantenha arquivos de credenciais fora do repositório.

Depois de compilar, `npm start` inicia o servidor na porta 5000. Execute também a [interface](https://github.com/Gabriel-takaki/buddyClient#readme). O áudio e o texto passam por serviços externos, que podem gerar custos.

O protótipo compartilha estado entre conexões e registra transcrições no console. Use apenas dados fictícios em ambiente isolado. Antes de expor o servidor à rede, seria preciso isolar cada sessão, restringir o acesso, limitar o consumo das APIs e revisar o tratamento dos dados de voz.
