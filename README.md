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
- Contas (palavra-passe **demo123456**): **demo@exemplo.pt** (admin), **gestor@exemplo.pt**, **colaborador@exemplo.pt**, **especialista@exemplo.pt** (podologia), **nutricao@exemplo.pt** e **optometria@exemplo.pt**.
- Vem com 20 pedidos fictícios (marcações com hora nos próximos dias, reservas, pedidos fechados), um aviso e férias do nutricionista. As datas acompanham o dia em que se abre a demonstração. Na demonstração não há app de autenticação nem emails.
- Não há servidor: `assets/demo-db.js` imita a base de dados e guarda tudo no `localStorage` do browser. O site e o backoffice ficam sincronizados no mesmo browser. O botão "Repor demo" volta aos dados iniciais.
- Os dados iniciais são gerados a partir do `index.html` com `python3 tools/gerar_demo_seed.py` (o motor está em `tools/demo_motor.js`).
