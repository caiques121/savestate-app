# SaveState — O seu backlog de jogos, sem estresse

> **⚠️ Aviso Importante de Privacidade e Segurança**
>
> **Nenhuma informação sua é coletada, rastreada ou enviada para bancos de dados externos.**
>
> * **Seus jogos e horas** ficam salvos **exclusivamente no cache/armazenamento local do seu próprio dispositivo** (`localStorage`).
> * Se você optar por conectar a **PSN**, o seu token **NPSSO** é enviado apenas no momento da consulta para a função sem estado (`/api/psn`) buscar seus jogos na Sony e **nunca é salvo, registrado ou compartilhado** no servidor.
> * Os **backups em HTML** exportados pelo app **jamais incluem tokens ou credenciais**.

---

> **Por que este app existe?** O criador do **SaveState** testou vários apps e sites de backlog disponíveis por aí — e nenhum deles resolveu o problema real do jeito que ele precisava. Alguns eram cheios de ruído social, outros exigiam cadastro obrigatório, cadastros lentos ou escondiam o que mais importa: **o que eu jogo agora e quanto falta para eu zerar o que já comecei?**
>
> O SaveState nasceu de uma frustração simples e virou um app direto ao ponto: dark mode confortável, sem login, sem rastreamento, com gestos rápidos no celular e uma curadoria honesta para tirar você da paralisia na frente da sua biblioteca.

---

## O que torna o SaveState diferente

* **Zero conta, zero nuvem forçada:** tudo fica salvo localmente no seu aparelho (`localStorage`). Você abre e usa.
* **Feito para decidir o que jogar:** a tela **Próxima Sugestão** separa automaticamente jogos que estão perto do fim (*Falta pouco pra zerar*) daqueles que vale mais a pena recomeçar do zero por duração (Curto, Médio e Longo).
* **Controle por gestos (mobile-first):**
  * Arraste verticalmente pela alça `≡` para reordenar sua fila por prioridade.
  * Na seção **Em progresso**, arraste o card para a direita ou para a esquerda para devolver o jogo ao **Backlog** instantaneamente.
* **Interface limpa e fluida:** sem botão de lixeira exposto poluindo os cards e sem piscar a tela ao marcar/desmarcar um jogo.
* **Humor leve quando você foge da estimativa:** passou de 20% do tempo estimado para zerar? O card solta uma piadinha discreta para lembrar que você adotou o jogo como segunda casa.
* **Backup em HTML seguro e legível:** exporte sua lista inteira em um único arquivo `.html` que abre em qualquer navegador como tabela organizada — e pode ser reimportado no app a qualquer momento. **Tokens ou chaves nunca são incluídos no backup.**

---

## A única "chatice": conectar com a PlayStation

Se você quiser que o app puxe automaticamente o seu **tempo jogado e capas**, existe uma única "chatice": se autenticar na PlayStation usando o seu token **NPSSO**.

Mas relaxa: o passo a passo no **`guia.html`** está bem mastigado e é rapidinho de fazer — tenta aí! E se não quiser conectar conta nenhuma, o SaveState continua funcionando perfeitamente com registro manual ou importação de tempos.

---

## Guia Completo de Uso (e integração PSN / Segurança)

Quer aprender a usar todos os recursos, instalar o SaveState no iPhone ou Android como aplicativo, importar tempos em lote e seguir o passo a passo do token da PSN (NPSSO) com **total transparência sobre segurança**?

Abra o arquivo **`guia.html`** incluído neste pacote no seu navegador (ou acesse `seu-link/guia.html` depois de publicar).

No guia você encontra:

1. Como instalar o SaveState como PWA no iPhone e Android.
2. Como usar Catálogo, Seções Colapsáveis, Gestos e Próxima Sugestão.
3. Como importar tempos estimados em lote via JSON.
4. Como exportar e restaurar backups em HTML.
5. Passo a passo transparente para obter o token **NPSSO** da PlayStation Network e **por que sua segurança é prioridade**.

---

## Como colocar o SaveState online em 2 minutos

Este pacote já vem pronto para hospedagem na **Vercel** (ou outra hospedagem com suporte a funções serverless para a integração PSN):

```
index.html     # App principal (PWA)
manifest.json  # Configuração de instalação (nome, cores, ícone)
sw.js          # Service Worker para cache offline
icon.svg       # Ícone vetorial dark
guia.html      # Manual completo de uso e segurança
api/psn.js     # Serverless Function sem estado para consulta na PSN
README.md      # Este arquivo
```

* **Vercel:** conecte o repositório do GitHub e clique em **Deploy**. O app estático e a rota `/api/psn` entram no ar automaticamente.

---

## Privacidade e Transparência

O SaveState foi projetado com o princípio de **mínimo privilégio**:

* ⚠️ **Zero coleta de dados:** não existe banco de dados, analytics invasivo, anúncios ou cadastro.
* 📱 **100% local:** seu backlog pertence exclusivamente a você e fica salvo no cache/armazenamento (`localStorage`) do seu navegador/dispositivo.
* 🔐 **Sincronização PSN sem estado:** o token **NPSSO** trafega apenas via HTTPS na hora da consulta para contornar o bloqueio de CORS do navegador, não é armazenado em servidor nenhum e **jamais** é incluído nos backups em HTML.