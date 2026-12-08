# Farmácia Tiago Protótipo

Protótipo de site para uma farmácia de bairro. Todos os dados (morada, contactos, direção técnica) são fictícios.

## O que tem

- Seis páginas numa só: Início, Serviços, Marcações e reservas, Saúde e prevenção, A farmácia, Contactos.
- Estado "Aberto/Fechado" calculado a partir do horário.
- Formulário de marcação de serviços e reserva de medicamentos (ainda não envia dados para lado nenhum).
- Mapa do Google Maps na página de contactos, carregado quando o site está alojado num domínio próprio, no Vercel ou em localhost.

## Ver localmente

Abra o `index.html` no browser. Não precisa de instalação nem de build.

## Backoffice de demonstração

- `admin/` — backoffice igual ao da versão real (pedidos, horários, textos, serviços, publicações, avisos, em PT/EN/ES).
- Entrada: **demo@exemplo.pt** / **demo1234** (conta pública só para demonstração).
- Não há servidor: `assets/demo-db.js` imita a base de dados e guarda tudo no `localStorage` do browser. O site e o backoffice ficam sincronizados no mesmo browser. O botão "Repor demo" volta aos dados iniciais.
- Os dados iniciais são gerados a partir do `index.html` com `python3 tools/gerar_demo_seed.py`.
