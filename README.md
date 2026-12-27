# Farmácia Tiago Protótipo

Protótipo de site para uma farmácia de bairro. Todos os dados (morada, contactos, direção técnica) são fictícios.

## O que tem

- Seis páginas numa só: Início, Serviços, Marcações e reservas, Saúde e prevenção, A farmácia, Contactos.
- Estado "Aberto/Fechado" calculado a partir do horário.
- Formulário de marcação de serviços (o utente escolhe o dia e uma hora livre) e de reserva de medicamentos. Os pedidos ficam guardados só no browser.
- Página de informação legal e política de privacidade.
- Mapa do Google Maps na página de contactos, só carregado quando o visitante carrega no botão. Tipos de letra alojados no próprio site.

## Ver localmente

Abra o `index.html` no browser. Não precisa de instalação nem de build.

## Backoffice de demonstração

- `admin/` — backoffice igual ao da versão real: pedidos (com hora marcada), agenda (horários por serviço, férias e feriados), horários, textos, serviços, publicações, avisos e utilizadores com papéis (admin, gestor, colaborador, especialista).
- Entrada: **demo@exemplo.pt** (admin) ou **especialista@exemplo.pt** (especialista de podologia), palavra-passe **demo123456**. Na demonstração não há app de autenticação nem emails.
- Não há servidor: `assets/demo-db.js` imita a base de dados e guarda tudo no `localStorage` do browser. O site e o backoffice ficam sincronizados no mesmo browser. O botão "Repor demo" volta aos dados iniciais.
- Os dados iniciais são gerados a partir do `index.html` com `python3 tools/gerar_demo_seed.py` (o motor está em `tools/demo_motor.js`).

## Regra: o protótipo nunca liga a serviços reais

Este repositório é só para demonstração e é separado do site oficial da Farmácia Gândara.

- Não ligar o protótipo à base de dados Supabase oficial da Gândara, nem a nenhum outro projeto Supabase com dados reais.
- Não colocar aqui chaves, endereços de APIs nem segredos (Supabase, Resend ou outros), nem no código nem em variáveis de ambiente da Vercel.
- Não enviar emails a partir do protótipo.
- Ao portar novidades do site da Gândara, manter `assets/demo-db.js` como única "base de dados" e trocar os dados reais pelos fictícios.
- A faixa «Protótipo com dados fictícios» tem de continuar visível no topo de todas as páginas.
