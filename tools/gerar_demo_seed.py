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
pedidos=[{"id":"00000000-0000-4000-b000-000000000001","tipo":"servico","servico_slug":"colesterol","produtos":None,"tem_receita":False,"data_preferida":"2026-12-15","periodo":"Manhã","nome":"Maria","apelido":"Exemplo","telefone":"910000001","email":None,"observacoes":"Pedido de exemplo da demonstração.","consentimento":True,"estado":"novo","criado_em":"2026-12-08T09:30:00.000Z","fechado_em":None},
 {"id":"00000000-0000-4000-b000-000000000002","tipo":"reserva","servico_slug":None,"produtos":"Paracetamol 1 g, 1 caixa","tem_receita":True,"receita_numero":"0000000000000000000","receita_acesso":"000000","receita_opcao":None,"data_preferida":None,"periodo":"Tarde","nome":"João","apelido":"Fictício","telefone":"910000002","email":"joao@exemplo.pt","observacoes":None,"consentimento":True,"estado":"confirmado","criado_em":"2026-12-07T16:10:00.000Z","fechado_em":None}]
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
pedidos.append({"id":"00000000-0000-4000-b000-000000000003","tipo":"servico","servico_slug":"podologia","produtos":None,"tem_receita":False,"marcado_para":"2027-01-11T10:00:00.000Z","duracao_min":30,"data_preferida":"2027-01-11","periodo":"Manhã","nome":"Ana","apelido":"Demonstração","telefone":"910000003","email":None,"observacoes":"Marcação com hora, de exemplo.","consentimento":True,"estado":"novo","criado_em":"2026-12-16T18:00:00.000Z","fechado_em":None})
utilizadores=[{"id":"00000000-0000-4000-8000-000000000001","email":"demo@exemplo.pt","password":"demo123456","nome":"Demonstração (admin)","papel":"admin","especialidades":[],"pass_temporaria":False},
 {"id":"00000000-0000-4000-8000-000000000002","email":"especialista@exemplo.pt","password":"demo123456","nome":"Especialista de podologia","papel":"especialista","especialidades":["podologia"],"pass_temporaria":False}]
seed={"conteudos":conteudos,"servicos":servicos,"publicacoes":pubs,"horarios":horarios,"avisos":[],"pedidos":pedidos,"disponibilidade":disponibilidade,"bloqueios":bloqueios,"utilizadores":utilizadores}
import os
B=os.path.join(os.path.dirname(__file__),'..')
motor=open(os.path.join(os.path.dirname(__file__),'demo_motor.js'),encoding='utf-8').read()
open(os.path.join(B,'assets/demo-db.js'),'w',encoding='utf-8').write('// Dados iniciais da demonstração (gerado por tools/gerar_demo.py)\nwindow.DEMO_SEED='+json.dumps(seed,ensure_ascii=False)+';\n'+motor)
print({k:len(v) for k,v in seed.items()}, pt['inicio_titulo'], pt['farmacia_texto'][:60])
