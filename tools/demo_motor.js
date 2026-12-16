// Base de dados de demonstração da Farmácia Tiago Protótipo.
// Imita a parte do cliente Supabase que o site e o backoffice usam (tabelas, regras de acesso
// por papel, horas livres, utilizadores), mas guarda tudo no localStorage deste browser.
// Não há servidor: nada sai do computador. Na demonstração não há emails nem app de autenticação.
// Contas (palavra-passe demo123456): demo@ (admin), gestor@, colaborador@, especialista@ (podologia),
// nutricao@ e optometria@exemplo.pt.
(function () {
  var KEY = 'tiago_demo_db_v3', SKEY = 'tiago_demo_sessao_v2', TZ = 'Europe/Lisbon';
  var clone = function (o) { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); };
  var uuid = function () {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); });
  };
  var mem = null;
  var load = function () {
    if (mem) return mem;
    try { var s = localStorage.getItem(KEY); if (s) return (mem = JSON.parse(s)); } catch (e) {}
    return (mem = hidratar(clone(window.DEMO_SEED)));
  };
  // Os pedidos de exemplo têm datas relativas (_dias, _hora, _criado_h) para estarem sempre atuais.
  var hidratar = function (db) {
    var hoje = diaL(new Date());
    (db.pedidos || []).forEach(function (p) {
      if (p._dias != null) {
        var d = maisDias(hoje, p._dias);
        if (new Date(d + 'T12:00:00Z').getUTCDay() === 0) d = maisDias(d, p._dias < 0 ? -1 : 1);
        p.data_preferida = d;
        if (p._hora) {
          var m = minDe(p._hora);
          p.marcado_para = instante(d, m).toISOString();
          var s = (db.servicos || []).find(function (x) { return x.slug === p.servico_slug; });
          p.duracao_min = s ? s.duracao_min : 30;
          p.periodo = m < 13 * 60 ? 'Manhã' : 'Tarde';
        }
      }
      p.criado_em = new Date(Date.now() - (p._criado_h || 24) * 3600e3).toISOString();
      if (p.estado === 'concluido' || p.estado === 'cancelado') p.fechado_em = p.marcado_para || p.criado_em;
      delete p._dias; delete p._hora; delete p._criado_h;
    });
    return db;
  };
  var save = function (db) { mem = db; try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} };
  var agora = function () { return new Date().toISOString(); };
  var erro = function (m, code) { return { data: null, error: { message: m, code: code || 'P0001' } }; };

  /* ---------- sessão e papéis ---------- */
  var sessao = function () { try { return JSON.parse(sessionStorage.getItem(SKEY) || 'null'); } catch (e) { return null; } };
  var eu = function () { var s = sessao(); if (!s) return null; return (load().utilizadores || []).find(function (u) { return u.id === s.user.id; }) || null; };
  var PERM = {
    admin: ['pedidos', 'horarios', 'textos', 'servicos', 'publicacoes', 'avisos', 'utilizadores'],
    gestor: ['pedidos', 'horarios', 'textos', 'servicos', 'publicacoes', 'avisos'],
    colaborador: ['pedidos', 'horarios', 'avisos'],
    especialista: ['pedidos']
  };
  var pode = function (sec) { var u = eu(); return !!u && PERM[u.papel].indexOf(sec) >= 0; };
  var vePedido = function (p) {
    var u = eu(); if (!u || !pode('pedidos')) return false;
    if (u.papel !== 'especialista') return true;
    return p.tipo === 'servico' && (u.especialidades || []).indexOf(p.servico_slug) >= 0;
  };
  var gereAgenda = function (slug) {
    var u = eu(); if (!u) return false;
    if (pode('horarios')) return true;
    return u.papel === 'especialista' && slug != null && (u.especialidades || []).indexOf(slug) >= 0;
  };
  var SECCAO = { conteudos: 'textos', horarios: 'horarios', servicos: 'servicos', publicacoes: 'publicacoes', avisos: 'avisos', pedidos: 'pedidos' };
  // quem pode ver/alterar cada linha
  var podeLer = function (t, r) {
    if (t === 'pedidos') return vePedido(r);
    if (t === 'bloqueios') return !!eu();
    if (t === 'administradores') { var u = eu(); return !!u && (r.user_id === u.id || pode('utilizadores')); }
    if (t === 'utilizadores') return false;
    if (t === 'servicos' || t === 'publicacoes') return r.ativo !== false && r.publicado !== false || !!eu();
    return true;
  };
  var podeEscrever = function (t, r) {
    if (t === 'disponibilidade' || t === 'bloqueios') return gereAgenda(r.servico_slug);
    if (t === 'pedidos') return vePedido(r);
    return SECCAO[t] ? pode(SECCAO[t]) : false;
  };

  /* ---------- horas (hora de Lisboa) ---------- */
  var fmtL = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  var partes = function (d) { var o = {}; fmtL.formatToParts(d).forEach(function (p) { o[p.type] = p.value; }); return o; };
  var diaL = function (d) { var p = partes(d); return p.year + '-' + p.month + '-' + p.day; };
  var horaL = function (d) { var p = partes(d); return +p.hour * 60 + +p.minute; };
  // instante (Date) da hora de parede dia "AAAA-MM-DD" + minutos, em Lisboa
  var instante = function (dia, min) {
    var y = +dia.slice(0, 4), m = +dia.slice(5, 7), d = +dia.slice(8, 10);
    var g = Date.UTC(y, m - 1, d, Math.floor(min / 60), min % 60);
    var p = partes(new Date(g));
    var off = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - g;
    return new Date(g - off);
  };
  var maisDias = function (dia, n) { var d = new Date(dia + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  var minDe = function (t) { return +t.slice(0, 2) * 60 + +t.slice(3, 5); };
  function horasLivres(slug, de, ate) {
    var db = load(), s = (db.servicos || []).find(function (x) { return x.slug === slug && x.ativo !== false && x.marcacao_hora; });
    if (!s) return [];
    var hoje = diaL(new Date()), dur = s.duracao_min, limite = Date.now() + 2 * 3600e3, out = [];
    if (de < hoje) de = hoje;
    var fim = maisDias(hoje, 60); if (ate > fim) ate = fim;
    var ocup = (db.pedidos || []).filter(function (p) { return p.servico_slug === slug && p.marcado_para && (p.estado === 'novo' || p.estado === 'confirmado'); })
      .map(function (p) { var a = Date.parse(p.marcado_para); return [a, a + p.duracao_min * 60e3]; });
    for (var dia = de; dia <= ate; dia = maisDias(dia, 1)) {
      var dow = new Date(dia + 'T12:00:00Z').getUTCDay();
      var fechado = (db.bloqueios || []).some(function (b) { return dia >= b.data && dia <= (b.ate || b.data) && (b.servico_slug == null || b.servico_slug === slug); });
      if (fechado) continue;
      (db.disponibilidade || []).filter(function (v) { return v.servico_slug === slug && v.dia === dow; }).forEach(function (v) {
        for (var m = minDe(v.inicio); m + dur <= minDe(v.fim); m += dur) {
          var ini = instante(dia, m), a = ini.getTime(), b = a + dur * 60e3;
          if (a < limite) continue;
          if (ocup.some(function (o) { return o[0] < b && o[1] > a; })) continue;
          out.push(ini.toISOString());
        }
      });
    }
    return out.filter(function (x, i, l) { return l.indexOf(x) === i; }).sort();
  }
  // o que o gatilho pedido_hora faz na base de dados real
  function validarHora(r) {
    var s = (load().servicos || []).find(function (x) { return x.slug === r.servico_slug && x.marcacao_hora; });
    if (r.tipo !== 'servico' || !s) { r.marcado_para = null; r.duracao_min = null; return null; }
    if (!r.marcado_para) return 'hora_em_falta';
    var t = new Date(r.marcado_para), dia = diaL(t);
    if (horasLivres(r.servico_slug, dia, dia).indexOf(t.toISOString()) < 0) return 'hora_indisponivel';
    r.marcado_para = t.toISOString(); r.duracao_min = s.duracao_min; r.data_preferida = dia;
    r.periodo = horaL(t) < 13 * 60 ? 'Manhã' : 'Tarde';
    return null;
  }

  /* ---------- consultas ---------- */
  var cmp = { eq: function (a, b) { return a === b; }, neq: function (a, b) { return a !== b; },
    lt: function (a, b) { return a != null && a < b; }, lte: function (a, b) { return a != null && a <= b; },
    gt: function (a, b) { return a != null && a > b; }, gte: function (a, b) { return a != null && a >= b; } };
  function Q(t) { this.t = t; this.f = []; this.op = 'select'; this.ord = []; this.lim = null; }
  Q.prototype = {
    select: function (c, o) { if (o && o.head) this.head = true; return this; },
    in: function (k, v) { this.f.push(function (r) { return v.indexOf(r[k]) >= 0; }); return this; },
    is: function (k, v) { this.f.push(function (r) { return (r[k] == null ? null : r[k]) === v; }); return this; },
    or: function (expr) {
      var conds = expr.split(',').map(function (c) { var p = c.split('.'); return [p[0], p[1], p.slice(2).join('.')]; });
      this.f.push(function (r) { return conds.some(function (c) { return cmp[c[1]](r[c[0]], c[2]); }); });
      return this;
    },
    order: function (k, o) { this.ord.push([k, !(o && o.ascending === false), !!(o && o.nullsFirst)]); return this; },
    limit: function (n) { this.lim = n; return this; },
    maybeSingle: function () { this._one = true; return this; },
    single: function () { this._one = true; return this; },
    insert: function (v) { this.op = 'insert'; this.v = v; return this; },
    update: function (v) { this.op = 'update'; this.v = v; return this; },
    upsert: function (v, o) { this.op = 'upsert'; this.v = v; this.key = (o && o.onConflict) || 'id'; return this; },
    delete: function () { this.op = 'delete'; return this; },
    then: function (res, rej) { var self = this; return Promise.resolve().then(function () { return self.run(); }).then(res, rej); },
    linhas: function (db) {
      var t = this.t;
      if (t === 'administradores') return (db.utilizadores || []).map(function (u) { return { user_id: u.id, nome: u.nome, papel: u.papel, especialidades: u.especialidades || [] }; });
      return db[t] || (db[t] = []);
    },
    run: function () {
      var db = load(), t = this.t, rows = this.linhas(db), f = this.f;
      var match = function (r) { return podeLer(t, r) && f.every(function (fn) { return fn(r); }); };
      if (this.op === 'select') {
        var d = rows.filter(match);
        this.ord.slice().reverse().forEach(function (o) {
          d.sort(function (a, b) {
            var x = a[o[0]], y = b[o[0]];
            if (x == null && y == null) return 0;
            if (x == null) return o[2] ? -1 : 1;
            if (y == null) return o[2] ? 1 : -1;
            return (x < y ? -1 : x > y ? 1 : 0) * (o[1] ? 1 : -1);
          });
        });
        if (this.lim != null) d = d.slice(0, this.lim);
        if (this.head) return { data: null, error: null, count: d.length };
        if (this._one) return { data: d[0] ? clone(d[0]) : null, error: null };
        return { data: clone(d), error: null, count: d.length };
      }
      if (t === 'administradores' || t === 'utilizadores') return erro('Sem permissão.', '42501');
      var negado = erro('Sem permissão para esta alteração.', '42501');
      if (this.op === 'insert') {
        var novos = [];
        for (var v of [].concat(this.v)) {
          var r = Object.assign({ id: uuid(), criado_em: agora() }, clone(v));
          if (t === 'pedidos') {
            if (!r.consentimento) return negado;
            r.estado = 'novo'; r.fechado_em = null;
            var e = validarHora(r); if (e) return erro(e);
          } else if (!podeEscrever(t, r)) return negado;
          novos.push(r);
        }
        if (t === 'pedidos' && novos.some(function (r) { return r.marcado_para && rows.some(function (p) { return p.servico_slug === r.servico_slug && p.marcado_para === r.marcado_para && (p.estado === 'novo' || p.estado === 'confirmado'); }); }))
          return erro('hora_indisponivel');
        novos.forEach(function (r) { rows.push(r); });
      } else if (this.op === 'update') {
        var val = this.v, alvo = rows.filter(match);
        if (alvo.some(function (r) { return !podeEscrever(t, r); })) return negado;
        alvo.forEach(function (r) {
          var antes = r.estado;
          Object.assign(r, clone(val));
          if (t === 'pedidos' && val.estado && val.estado !== antes) {
            var fechado = val.estado === 'concluido' || val.estado === 'cancelado';
            var eraFechado = antes === 'concluido' || antes === 'cancelado';
            if (fechado && !eraFechado) r.fechado_em = agora();
            if (!fechado) r.fechado_em = null;
          }
        });
      } else if (this.op === 'upsert') {
        var key = this.key;
        for (var u of [].concat(this.v)) if (!podeEscrever(t, u)) return negado;
        [].concat(this.v).forEach(function (v) {
          var r = rows.find(function (x) { return x[key] === v[key]; });
          if (r) Object.assign(r, clone(v)); else rows.push(Object.assign({ id: uuid() }, clone(v)));
        });
      } else if (this.op === 'delete') {
        var apagar = rows.filter(match);
        if (apagar.some(function (r) { return !podeEscrever(t, r); })) return negado;
        db[t] = rows.filter(function (r) { return apagar.indexOf(r) < 0; });
      }
      save(db);
      return { data: null, error: null };
    }
  };

  Object.keys(cmp).forEach(function (op) {
    Q.prototype[op] = function (k, v) { this.f.push(function (r) { return cmp[op](r[k], v); }); return this; };
  });

  /* ---------- funções (rpc) ---------- */
  function R(fn) { this.fn = fn; }
  R.prototype = {
    maybeSingle: function () { this._one = true; return this; },
    then: function (res, rej) { var self = this; return Promise.resolve().then(function () { var r = self.fn(); if (self._one && r.data && Array.isArray(r.data)) r.data = r.data[0] || null; return r; }).then(res, rej); }
  };
  var RPC = {
    minhas_permissoes: function () { var u = eu(); return { data: u ? [{ papel: u.papel, seccoes: PERM[u.papel].slice() }] : [{ papel: null, seccoes: [] }], error: null }; },
    horas_livres: function (a) { return { data: horasLivres(a.p_servico, a.p_de, a.p_ate), error: null }; },
    definir_agenda_servico: function (a) {
      if (!gereAgenda(a.p_servico)) return erro('sem permissão', '42501');
      var db = load(), s = db.servicos.find(function (x) { return x.slug === a.p_servico; });
      if (s) { s.marcacao_hora = !!a.p_marcacao; s.duracao_min = +a.p_duracao; s.atualizado_em = agora(); save(db); }
      return { data: null, error: null };
    }
  };

  /* ---------- gestão de utilizadores (faz o papel da função "utilizadores") ---------- */
  var passTemp = function () { var c = 'abcdefghjkmnpqrstuvwxyz23456789', s = ''; for (var i = 0; i < 12; i++) s += c[Math.floor(Math.random() * c.length)]; return s.slice(0, 10) + Math.floor(Math.random() * 90 + 10); };
  function utilizadores(b) {
    if (!pode('utilizadores')) return { erro: 'Só um admin pode gerir utilizadores.' };
    var db = load(), us = db.utilizadores, me = eu();
    var achar = function (id) { return us.find(function (u) { return u.id === id; }); };
    var papelOk = function (p) { return !!PERM[p]; };
    switch (b.acao) {
      case 'listar':
        return { utilizadores: us.map(function (u) { return { id: u.id, email: u.email, nome: u.nome, papel: u.papel, especialidades: u.especialidades || [], ultima_entrada: u.ultima_entrada || null, dois_passos: false, pass_temporaria: !!u.pass_temporaria, eu: u.id === me.id }; }) };
      case 'criar': {
        var email = String(b.email || '').trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { erro: 'Email inválido.' };
        if (us.some(function (u) { return u.email === email; })) return { erro: 'Já existe um utilizador com este email.' };
        if (!papelOk(b.papel)) return { erro: 'Papel inválido.' };
        var pw = passTemp();
        us.push({ id: uuid(), email: email, nome: b.nome, papel: b.papel, especialidades: b.papel === 'especialista' ? (b.especialidades || []) : [], password: pw, pass_temporaria: true });
        save(db); return { email: email, password: pw };
      }
      case 'papel': {
        var u = achar(b.id); if (!u) return { erro: 'Utilizador não encontrado.' };
        if (u.id === me.id) return { erro: 'Não pode mudar o seu próprio papel.' };
        if (!papelOk(b.papel)) return { erro: 'Papel inválido.' };
        u.papel = b.papel; save(db); return { ok: true };
      }
      case 'especialidades': { var u2 = achar(b.id); if (!u2) return { erro: 'Utilizador não encontrado.' }; u2.especialidades = b.especialidades || []; save(db); return { ok: true }; }
      case 'remover': {
        if (b.id === me.id) return { erro: 'Não se pode remover a si próprio.' };
        db.utilizadores = us.filter(function (u) { return u.id !== b.id; }); save(db); return { ok: true };
      }
      case 'repor_pass': { var u3 = achar(b.id); if (!u3) return { erro: 'Utilizador não encontrado.' }; u3.password = passTemp(); u3.pass_temporaria = true; save(db); return { email: u3.email, password: u3.password }; }
      case 'repor_2fa': return { ok: true };
    }
    return { erro: 'Ação desconhecida.' };
  }

  /* ---------- cliente ---------- */
  var ouvintes = [];
  var userObj = function (u) { return { id: u.id, email: u.email, user_metadata: { trocar_pass: !!u.pass_temporaria }, factors: [] }; };
  window.supabase = {
    createClient: function () {
      return {
        from: function (t) { return new Q(t); },
        rpc: function (n, a) { return new R(function () { return RPC[n] ? RPC[n](a || {}) : erro('função desconhecida: ' + n); }); },
        functions: {
          invoke: function (n, o) {
            if (n !== 'utilizadores') return Promise.resolve(erro('função desconhecida'));
            var r = utilizadores((o && o.body) || {});
            return Promise.resolve({ data: r, error: null });
          }
        },
        auth: {
          getSession: function () { var u = eu(); return Promise.resolve({ data: { session: u ? { user: userObj(u) } : null } }); },
          getUser: function () { var u = eu(); return Promise.resolve({ data: { user: u ? userObj(u) : null }, error: null }); },
          signInWithPassword: function (c) {
            var email = (c.email || '').trim().toLowerCase();
            var u = (load().utilizadores || []).find(function (x) { return x.email === email && x.password === c.password; });
            if (!u) return Promise.resolve({ data: {}, error: { message: 'Invalid login credentials' } });
            var db = load(); db.utilizadores.find(function (x) { return x.id === u.id; }).ultima_entrada = agora(); save(db);
            var s = { user: { id: u.id, email: u.email } };
            sessionStorage.setItem(SKEY, JSON.stringify(s));
            ouvintes.forEach(function (f) { f('SIGNED_IN'); });
            return Promise.resolve({ data: { session: { user: userObj(u) } }, error: null });
          },
          updateUser: function (o) {
            var db = load(), s = sessao(); if (!s) return Promise.resolve({ error: { message: 'Sem sessão.' } });
            var u = db.utilizadores.find(function (x) { return x.id === s.user.id; });
            if (o.password) { if (o.password === u.password) return Promise.resolve({ error: { message: 'New password should be different from the old password.' } }); u.password = o.password; }
            if (o.data && o.data.trocar_pass === false) u.pass_temporaria = false;
            save(db); return Promise.resolve({ data: { user: userObj(u) }, error: null });
          },
          resetPasswordForEmail: function () { return Promise.resolve({ error: { message: 'Na demonstração não há envio de emails. Use demo@exemplo.pt / demo123456.' } }); },
          signUp: function () { return Promise.resolve({ data: {}, error: { message: 'Nesta demonstração use a conta demo@exemplo.pt com a palavra-passe demo123456.' } }); },
          signOut: function () { sessionStorage.removeItem(SKEY); ouvintes.forEach(function (f) { f('SIGNED_OUT'); }); return Promise.resolve({}); },
          onAuthStateChange: function (f) { ouvintes.push(f); return { data: { subscription: { unsubscribe: function () {} } } }; },
          mfa: {
            // Na demonstração não há app de autenticação: a sessão conta como verificada.
            getAuthenticatorAssuranceLevel: function () { return Promise.resolve({ data: { currentLevel: 'aal2', nextLevel: 'aal2' }, error: null }); },
            listFactors: function () { return Promise.resolve({ data: { totp: [], all: [] }, error: null }); },
            enroll: function () { return Promise.resolve({ error: { message: 'Não disponível na demonstração.' } }); },
            unenroll: function () { return Promise.resolve({ error: null }); },
            challengeAndVerify: function () { return Promise.resolve({ error: null }); }
          }
        }
      };
    }
  };
  window.SB_CONFIG = { url: 'demo', key: 'demo', turnstile: '' };
  window.DEMO_RESET = function () { try { localStorage.removeItem(KEY); } catch (e) {} mem = null; };
})();
