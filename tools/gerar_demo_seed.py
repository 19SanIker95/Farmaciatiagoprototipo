import os
import re,json,html
h=open(os.path.join(os.path.dirname(__file__),'..','index.html'),encoding='utf-8').read()
meta=[("codigo_postal","geral","Código postal e localidade"),("direcao_tecnica","geral","Diretor(a) técnico(a)"),("email","geral","Email público"),("facebook","geral","Endereço do Facebook"),("farmacia_texto","farmacia","Texto da página A farmácia (parágrafos separados por linha em branco)"),("inicio_local","inicio","Linha pequena acima do título"),("inicio_subtitulo","inicio","Texto abaixo do título"),("inicio_titulo","inicio","Título principal da página inicial"),("marcacoes_intro","marcacoes","Introdução da página Marcações"),("morada","geral","Morada"),("saude_intro","saude","Introdução da página Saúde e prevenção"),("servicos_intro","servicos","Introdução da página Serviços"),("telefone","geral","Telefone")]
pt={}
for k,v in re.findall(r'data-c="(\w+)"[^>]*>([^<]*)<',h):
    pt.setdefault(k,html.unescape(v))
fp=re.search(r'<div data-cp="farmacia_texto">(.*?)</div>',h,re.S).group(1)
pt['farmacia_texto']='\n\n'.join(html.unescape(re.sub('<[^>]+>','',p)).strip() for p in re.findall(r'<p>(.*?)</p>',fp,re.S))
pt['email']='geral@exemplo.pt';pt['facebook']='https://www.facebook.com/';pt.setdefault('telefone','220 000 000')
cdef=json.loads(re.search(r'const CDEF_T=(\{.*?\});\nconst LANGS',h,re.S).group(1))
conteudos=[{"chave":k,"pagina":p,"descricao":d,"valor":pt.get(k,''),"valor_en":cdef['en'].get(k),"valor_es":cdef['es'].get(k)} for k,p,d in meta]
legal=[("empresa_nome","Empresa proprietária (firma)","Farmácia Tiago Protótipo, Lda (fictícia)"),("nif","NIF da empresa","000000000"),("sede","Sede social (morada completa)","Rua do Exemplo, 100, 4000-000 Porto"),("registo_comercial","Conservatória do Registo Comercial e capital social",""),("alvara","Alvará da farmácia","n.º 0000 (fictício)"),("ral_entidade","Entidade de resolução alternativa de litígios (RAL) e site",""),("venda_online","Vende medicamentos pela Internet? (sim/não)","não"),("venda_online_link","Link do logótipo comum europeu (lista do Infarmed)","https://www.gov.pt/servicos/pesquisar-servicos-que-dispensam-medicamentos-ao-domicilio-ou-atraves-da-internet")]
conteudos+=[{"chave":k,"pagina":"legal","descricao":d,"valor":v,"valor_en":None,"valor_es":None} for k,d,v in legal]
serv=json.loads(re.search(r'let SERV=(\[.*?\]);',h).group(1))
servicos=[dict(s,id=f"00000000-0000-4000-9000-{i:012d}",ativo=True,ordem=i+1,destaque=bool(s.get('destaque'))) for i,s in enumerate(serv)]
DUR={"colesterol":15,"trigliceridos":15,"vacinas":15,"nutricao":30,"podologia":30,"optometria":30}
for x in servicos:
    x["marcacao_hora"]=x["slug"] in DUR; x["duracao_min"]=DUR.get(x["slug"],30)
arts=json.loads(re.search(r'let ARTS=(\[.*?\]);\n',h).group(1))
pubs=[dict(a,id=f"00000000-0000-4000-a000-{i:012d}",publicado=True,publicado_em=f"2026-12-0{5-i}T10:00:00.000Z",criado_em=f"2026-12-0{5-i}T10:00:00.000Z",imagem_url=None) for i,a in enumerate(arts)]
horarios=[{"dia":d,"fechado":False,"abre1":"08:30:00","fecha1":"20:30:00","abre2":None,"fecha2":None} for d in range(1,6)]+[{"dia":6,"fechado":False,"abre1":"09:00:00","fecha1":"13:00:00","abre2":"14:30:00","fecha2":"19:00:00"},{"dia":0,"fechado":True,"abre1":None,"fecha1":None,"abre2":None,"fecha2":None}]
# pedidos fictícios: datas relativas ao dia em que a demonstração é aberta (_dias, _hora, _criado_h)
def ped(n,tipo,nome,apelido,tel,estado,**k):
    d={"id":f"00000000-0000-4000-b000-{n:012d}","tipo":tipo,"servico_slug":None,"produtos":None,"tem_receita":False,"receita_numero":None,"receita_acesso":None,"receita_opcao":None,
       "marcado_para":None,"duracao_min":None,"data_preferida":None,"periodo":None,"nome":nome,"apelido":apelido,"telefone":tel,"email":None,"observacoes":None,"consentimento":True,"estado":estado,"fechado_em":None}
    d.update(k);return d
pedidos=[
 ped(1,"servico","Manuel","Ferreira","910000101","novo",servico_slug="colesterol",_dias=1,_hora="09:00",_criado_h=5,observacoes="Venho em jejum."),
 ped(2,"servico","Isabel","Costa","910000102","confirmado",servico_slug="podologia",_dias=1,_hora="10:30",_criado_h=30,email="isabel.costa@exemplo.pt"),
 ped(3,"servico","Pedro","Martins","910000103","novo",servico_slug="nutricao",_dias=1,_hora="15:00",_criado_h=2,observacoes="Primeira consulta."),
 ped(4,"servico","Teresa","Lopes","910000104","confirmado",servico_slug="trigliceridos",_dias=2,_hora="09:15",_criado_h=50),
 ped(5,"servico","Carlos","Sousa","910000105","novo",servico_slug="vacinas",_dias=2,_hora="11:00",_criado_h=8,observacoes="Vacina da gripe, trago a receita."),
 ped(6,"servico","Helena","Ribeiro","910000106","confirmado",servico_slug="optometria",_dias=2,_hora="16:00",_criado_h=70,email="helena.ribeiro@exemplo.pt"),
 ped(7,"servico","António","Gomes","910000107","novo",servico_slug="podologia",_dias=3,_hora="09:30",_criado_h=1),
 ped(8,"servico","Sofia","Almeida","910000108","confirmado",servico_slug="nutricao",_dias=3,_hora="14:00",_criado_h=26),
 ped(9,"servico","Luís","Pereira","910000109","novo",servico_slug="optometria",_dias=4,_hora="10:00",_criado_h=4,observacoes="Uso lentes de contacto."),
 ped(10,"servico","Marta","Carvalho","910000110","novo",servico_slug="vacinas",_dias=5,_hora="17:30",_criado_h=3),
 ped(11,"servico","Rui","Teixeira","910000111","confirmado",servico_slug="podologia",_dias=6,_hora="09:00",_criado_h=20),
 ped(12,"servico","Beatriz","Fernandes","910000112","novo",servico_slug="nutricao",_dias=8,_hora="12:00",_criado_h=6,email="beatriz.f@exemplo.pt"),
 ped(13,"servico","Joaquim","Mendes","910000113","novo",servico_slug="medicacao",_dias=2,periodo="Tarde",_criado_h=7,observacoes="Para a minha mãe, toma 6 medicamentos."),
 ped(14,"servico","Fernanda","Dias","910000114","concluido",servico_slug="podologia",_dias=-3,_hora="11:00",_criado_h=120),
 ped(15,"servico","Jorge","Marques","910000115","concluido",servico_slug="nutricao",_dias=-5,_hora="15:30",_criado_h=170),
 ped(16,"servico","Clara","Batista","910000116","cancelado",servico_slug="vacinas",_dias=-2,_hora="10:15",_criado_h=90,observacoes="Desmarcou por telefone."),
 ped(17,"reserva","Maria","Exemplo","910000117","novo",produtos="Paracetamol 1 g, 1 caixa",tem_receita=True,receita_numero="0000000000000000000",receita_acesso="000000",_criado_h=1),
 ped(18,"reserva","João","Fictício","910000118","confirmado",produtos="Ibuprofeno 400 mg, 1 caixa",email="joao@exemplo.pt",_criado_h=28),
 ped(19,"reserva","Paula","Simões","910000119","novo",produtos="Vitamina D 1000 UI, 1 frasco\nProtetor solar FPS 50",_criado_h=9),
 ped(20,"reserva","Nuno","Correia","910000120","concluido",produtos="Pomada para queimaduras",_criado_h=100),
]
# disponibilidade inicial: medições em jejum de manhã até às 11h, resto dentro do horário
disponibilidade=[]
for h in horarios:
    if h["fechado"]: continue
    jan=[(h["abre1"],h["fecha1"])]+([(h["abre2"],h["fecha2"])] if h["abre2"] else [])
    for slug in DUR:
        if slug in ("colesterol","trigliceridos"):
            if h["abre1"]<"11:00": disponibilidade.append({"servico_slug":slug,"dia":h["dia"],"inicio":h["abre1"][:5],"fim":min(h["fecha1"][:5],"11:00")})
        else:
            for a_,b_ in jan: disponibilidade.append({"servico_slug":slug,"dia":h["dia"],"inicio":a_[:5],"fim":b_[:5]})
for i,d in enumerate(disponibilidade): d["id"]=f"00000000-0000-4000-c000-{i:012d}"
bloqueios=[{"id":"00000000-0000-4000-d000-000000000001","data":"2026-12-25","ate":None,"servico_slug":None,"motivo":"Natal (feriado)","criado_em":"2026-12-16T00:00:00.000Z"},
 {"id":"00000000-0000-4000-d000-000000000002","data":"2027-01-01","ate":None,"servico_slug":None,"motivo":"Ano Novo (feriado)","criado_em":"2026-12-16T00:00:00.000Z"}]
U=lambda n,email,nome,papel,esp=(),h=None:{"id":f"00000000-0000-4000-8000-{n:012d}","email":email,"password":"demo123456","nome":nome,"papel":papel,"especialidades":list(esp),"pass_temporaria":False,"ultima_entrada":h}
utilizadores=[U(1,"demo@exemplo.pt","Demonstração (admin)","admin"),
 U(3,"gestor@exemplo.pt","Marta Silva","gestor",h="2026-12-15T17:40:00.000Z"),
 U(4,"colaborador@exemplo.pt","Ricardo Santos","colaborador",h="2026-12-16T09:05:00.000Z"),
 U(5,"ines@exemplo.pt","Inês Moreira","colaborador",h="2026-12-14T14:20:00.000Z"),
 U(2,"especialista@exemplo.pt","Dra. Carla Nunes (podologia)","especialista",["podologia"],"2026-12-16T08:30:00.000Z"),
 U(6,"nutricao@exemplo.pt","Dr. Paulo Rocha (nutrição)","especialista",["nutricao"],"2026-12-15T12:00:00.000Z"),
 U(7,"optometria@exemplo.pt","Dra. Sara Pinto (optometria e contactologia)","especialista",["optometria"])]
avisos=[{"id":"00000000-0000-4000-e000-000000000001","texto":"Campanha de vacinação da gripe: marque a sua vacina no site.","texto_en":"Flu vaccination campaign: book your vaccine on the website.","texto_es":"Campaña de vacunación de la gripe: pida su cita en la web.","inicio":"2026-12-01","fim":None,"ativo":True,"criado_em":"2026-12-01T09:00:00.000Z"}]
bloqueios.append({"id":"00000000-0000-4000-d000-000000000003","data":"2027-01-18","ate":"2027-01-22","servico_slug":"nutricao","motivo":"Férias do nutricionista","criado_em":"2026-12-10T10:00:00.000Z"})
seed={"conteudos":conteudos,"servicos":servicos,"publicacoes":pubs,"horarios":horarios,"avisos":avisos,"pedidos":pedidos,"disponibilidade":disponibilidade,"bloqueios":bloqueios,"utilizadores":utilizadores}
import os
B=os.path.join(os.path.dirname(__file__),'..')
motor=open(os.path.join(os.path.dirname(__file__),'demo_motor.js'),encoding='utf-8').read()
open(os.path.join(B,'assets/demo-db.js'),'w',encoding='utf-8').write('// Dados iniciais da demonstração (gerado por tools/gerar_demo.py)\nwindow.DEMO_SEED='+json.dumps(seed,ensure_ascii=False)+';\n'+motor)
print({k:len(v) for k,v in seed.items()}, pt['inicio_titulo'], pt['farmacia_texto'][:60])
