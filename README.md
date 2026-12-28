# ZeraFila — O seu backlog de jogos, sem estresse

> **Por que este app existe?** O criador do **ZeraFila** testou vários apps e sites de backlog disponíveis por aí — e nenhum deles resolveu o problema real do jeito que ele precisava. Alguns eram cheios de ruído social, outros exigiam cadastro obrigatório, cadastros lentos ou escondiam o que mais importa: **o que eu jogo agora e quanto falta para eu zerar o que já comecei?**
>
> O ZeraFila nasceu de uma frustração simples e virou um app direto ao ponto: dark mode confortável, sem login, sem rastreamento, com gestos rápidos no celular e uma curadoria honesta para tirar você da paralisia na frente da sua biblioteca.

---

## O que torna o ZeraFila diferente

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

Se você quiser que o app puxe automaticamente o seu **tempo jogado e troféus** (na versão com integração PSN / Scriptable), existe uma única "chatisse": se autenticar na PlayStation usando o seu token **NPSSO**.

Mas relaxa: o passo a passo no **`guia.html`** está bem mastigado e é rapidinho de fazer — tenta aí! E se não quiser conectar conta nenhuma, o ZeraFila continua funcionando perfeitamente com registro manual ou importação de tempos.

---

## Guia Completo de Uso (e integração PSN / Segurança)

Quer aprender a usar todos os recursos, instalar o ZeraFila no iPhone ou Android como aplicativo, importar tempos em lote e seguir o passo a passo do token da PSN (NPSSO) com **total transparência sobre segurança**?

Abra o arquivo **`guia.html`** incluído neste pacote no seu navegador (ou acesse `seu-link/guia.html` depois de publicar).

No guia você encontra:

1. Como instalar o ZeraFila como PWA no iPhone e Android.
2. Como usar Catálogo, Seções Colapsáveis, Gestos e Próxima Sugestão.
3. Como importar tempos estimados em lote via JSON.
4. Como exportar e restaurar backups em HTML.
5. Passo a passo transparente para obter o token **NPSSO** da PlayStation Network e **por que sua segurança é prioridade**.

---

## Como colocar o ZeraFila online em 2 minutos

Este pacote já vem pronto para hospedagem estática gratuita (sem precisar de servidor ou banco de dados):

```
index.html     # App principal (PWA)
manifest.json  # Configuração de instalação (nome, cores, ícone)
sw.js          # Service Worker para cache offline
icon.svg       # Ícone vetorial dark
guia.html      # Manual completo de uso e segurança
README.md      # Este arquivo
```

* **Netlify Drop:** arraste a pasta descompactada para `app.netlify.com/drop` e pronto — você recebe um link HTTPS imediato.
* **GitHub Pages / Vercel / Cloudflare Pages:** suba os arquivos na raiz de um repositório e ative o deploy estático.

---

## Privacidade e Transparência

O ZeraFila foi projetado com o princípio de **mínimo privilégio**:

* Não há servidor próprio coletando seus dados.
* Não há analytics invasivo nem anúncios.
* Seu backlog pertence exclusivamente a você e fica no seu navegador/dispositivo.
* Se você optar por conectar recursos externos que utilizam token de sessão (como o NPSSO da PSN na versão Scriptable), o token fica armazenado apenas localmente e **jamais** é exportado nos backups em HTML.