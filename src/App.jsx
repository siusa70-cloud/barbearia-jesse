import { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';

function App() {
  const [telaAtiva, setTelaAtiva] = useState('cliente'); 

  // Estados do formulário do cliente
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [servico, setServico] = useState('Corte');
  const [data, setData] = useState('');
  const [hora, setHora] = useState('');
  const [mensagem, setMensagem] = useState('');

  // Estados de Login
  const [senha, setSenha] = useState('');
  const [erroLogin, setErroLogin] = useState('');

  // Estados do painel admin
  const [agendamentos, setAgendamentos] = useState([]);
  const [carregando, setCarregando] = useState(false);

  async function agendar(e) {
    e.preventDefault();
    if (!nome || !telefone || !data || !hora) {
      setMensagem('Preencha todos os campos!');
      return;
    }
    try {
      await addDoc(collection(db, 'agendamentos'), {
        nome, telefone, servico, data, hora, status: 'pendente', criadoEm: new Date()
      });
      setMensagem('✅ Agendamento realizado com sucesso!');
      setNome(''); setTelefone(''); setData(''); setHora('');
    } catch (error) {
      setMensagem('❌ Erro ao agendar.');
    }
  }

  async function carregarDados() {
    setCarregando(true);
    try {
      const querySnapshot = await getDocs(collection(db, 'agendamentos'));
      const lista = [];
      querySnapshot.forEach((doc) => {
        lista.push({ id: doc.id, ...doc.data() });
      });
      lista.sort((a, b) => b.criadoEm?.seconds - a.criadoEm?.seconds);
      setAgendamentos(lista);
    } catch (error) {
      console.error("Erro ao buscar:", error);
    }
    setCarregando(false);
  }

  async function mudarStatus(id, novoStatus) {
    try {
      const agendamentoRef = doc(db, 'agendamentos', id);
      await updateDoc(agendamentoRef, { status: novoStatus });
      
      setAgendamentos(agendamentos.map(ag => 
        ag.id === id ? { ...ag, status: novoStatus } : ag
      ));
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
      alert("Erro ao atualizar o status. Verifique a internet.");
    }
  }

  useEffect(() => {
    if (telaAtiva === 'admin-agendamentos' || telaAtiva === 'admin-financeiro') {
      carregarDados();
    }
  }, [telaAtiva]);

  function fazerLogin(e) {
    e.preventDefault();
    if (senha === '1234') { 
      setTelaAtiva('admin-agendamentos');
      setErroLogin('');
      setSenha('');
    } else {
      setErroLogin('Senha incorreta. Tente novamente.');
    }
  }

  function calcularFinanceiro() {
    let total = 0;
    let corte = 0;
    let barba = 0;
    let combo = 0;
    let pendentes = 0;

    agendamentos.forEach(ag => {
      if (ag.status === 'concluido') {
        if (ag.servico === 'Corte') { total += 35; corte += 1; }
        else if (ag.servico === 'Barba') { total += 25; barba += 1; }
        else if (ag.servico === 'Corte + Barba') { total += 55; combo += 1; }
      } else if (ag.status === 'pendente') {
        pendentes += 1;
      }
    });

    return { total, corte, barba, combo, pendentes, concluidos: corte + barba + combo };
  }

  const financeiro = calcularFinanceiro();

  return (
    <div className="container">
      {telaAtiva === 'cliente' && (
        <>
          <h1>Barbearia Jessé</h1>
          <form onSubmit={agendar}>
            <input type="text" placeholder="Seu nome" value={nome} onChange={(e) => setNome(e.target.value)} />
            <input type="tel" placeholder="Telefone (WhatsApp)" value={telefone} onChange={(e) => setTelefone(e.target.value)} />
            <select value={servico} onChange={(e) => setServico(e.target.value)}>
              <option value="Corte">Corte - R$ 35</option>
              <option value="Barba">Barba - R$ 25</option>
              <option value="Corte + Barba">Corte + Barba - R$ 55</option>
            </select>
            <select value={data} onChange={(e) => setData(e.target.value)}>
              <option value="">Escolha o dia...</option>
              <option value="Segunda">Segunda-feira</option>
              <option value="Terça">Terça-feira</option>
              <option value="Quarta">Quarta-feira</option>
              <option value="Quinta">Quinta-feira</option>
              <option value="Sexta">Sexta-feira</option>
              <option value="Sábado">Sábado</option>
            </select>
            <select value={hora} onChange={(e) => setHora(e.target.value)}>
              <option value="">Escolha o horário...</option>
              <option value="09:00">09:00</option>
              <option value="10:00">10:00</option>
              <option value="11:00">11:00</option>
              <option value="14:00">14:00</option>
              <option value="15:00">15:00</option>
              <option value="16:00">16:00</option>
              <option value="17:00">17:00</option>
              <option value="18:00">18:00</option>
            </select>
            <button type="submit">Confirmar Agendamento</button>
          </form>
          {mensagem && <p className="mensagem">{mensagem}</p>}
          
          <button onClick={() => setTelaAtiva('login')} style={{ background: 'transparent', color: '#666', marginTop: '20px', fontSize: '12px' }}>
            Área do Barbeiro
          </button>
        </>
      )}

      {telaAtiva === 'login' && (
        <>
          <h1>Acesso Restrito</h1>
          <form onSubmit={fazerLogin}>
            <input type="password" placeholder="Digite a senha" value={senha} onChange={(e) => setSenha(e.target.value)} />
            <button type="submit">Entrar</button>
          </form>
          {erroLogin && <p style={{ color: '#f44336', textAlign: 'center', marginTop: '10px' }}>{erroLogin}</p>}
          <button onClick={() => setTelaAtiva('cliente')} style={{ marginTop: '20px', background: 'transparent', color: '#666' }}>Voltar</button>
        </>
      )}

      {(telaAtiva === 'admin-agendamentos' || telaAtiva === 'admin-financeiro') && (
        <>
          <h1>{telaAtiva === 'admin-agendamentos' ? 'Agendamentos' : 'Financeiro'}</h1>
          
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <button onClick={() => setTelaAtiva('admin-agendamentos')} style={{ background: telaAtiva === 'admin-agendamentos' ? '#d4af37' : '#333', color: telaAtiva === 'admin-agendamentos' ? '#000' : '#fff', fontSize: '12px' }}>Agendamentos</button>
            <button onClick={() => setTelaAtiva('admin-financeiro')} style={{ background: telaAtiva === 'admin-financeiro' ? '#d4af37' : '#333', color: telaAtiva === 'admin-financeiro' ? '#000' : '#fff', fontSize: '12px' }}>Financeiro</button>
          </div>

          {carregando ? <p>Carregando...</p> : (
            <>
              {telaAtiva === 'admin-agendamentos' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {agendamentos.length === 0 ? <p>Nenhum agendamento ainda.</p> : 
                    agendamentos.map(ag => (
                      <div key={ag.id} style={{ 
                        background: '#2a2a2a', padding: '10px', borderRadius: '5px', 
                        borderLeft: `3px solid ${ag.status === 'concluido' ? '#4caf50' : ag.status === 'cancelado' ? '#f44336' : '#d4af37'}` 
                      }}>
                        <p><strong>{ag.nome}</strong> - {ag.telefone}</p>
                        <p>{ag.servico} | {ag.data} às {ag.hora}</p>
                        
                        <div style={{ display: 'flex', gap: '5px', marginTop: '10px' }}>
                          {ag.status === 'pendente' && (
                            <>
                              <button onClick={() => mudarStatus(ag.id, 'concluido')} style={{ background: '#4caf50', color: '#fff', fontSize: '12px', padding: '5px' }}>✔️ Concluir</button>
                              <button onClick={() => mudarStatus(ag.id, 'cancelado')} style={{ background: '#f44336', color: '#fff', fontSize: '12px', padding: '5px' }}>❌ Cancelar</button>
                            </>
                          )}
                          {ag.status === 'concluido' && <span style={{ color: '#4caf50', fontSize: '12px', fontWeight: 'bold' }}>✅ Concluído</span>}
                          {ag.status === 'cancelado' && <span style={{ color: '#f44336', fontSize: '12px', fontWeight: 'bold' }}>❌ Cancelado</span>}
                        </div>
                      </div>
                    ))
                  }
                </div>
              )}

              {telaAtiva === 'admin-financeiro' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div style={{ background: '#2a2a2a', padding: '15px', borderRadius: '8px', borderTop: '3px solid #4caf50' }}>
                    <h2 style={{ color: '#4caf50', fontSize: '18px', marginBottom: '5px' }}>Faturamento Confirmado</h2>
                    <p style={{ fontSize: '28px', fontWeight: 'bold' }}>R$ {financeiro.total},00</p>
                    <p style={{ color: '#aaa', fontSize: '14px' }}>{financeiro.concluidos} atendimentos concluídos</p>
                  </div>

                  <div style={{ background: '#2a2a2a', padding: '15px', borderRadius: '8px' }}>
                    <h3 style={{ fontSize: '16px', marginBottom: '10px' }}>Detalhes (Concluídos)</h3>
                    <p>✂️ Cortes: <strong>{financeiro.corte}</strong> (R$ {financeiro.corte * 35},00)</p>
                    <p>🪒 Barbas: <strong>{financeiro.barba}</strong> (R$ {financeiro.barba * 25},00)</p>
                    <p>💈 Combos: <strong>{financeiro.combo}</strong> (R$ {financeiro.combo * 55},00)</p>
                  </div>

                  {financeiro.pendentes > 0 && (
                    <div style={{ background: '#2a2a2a', padding: '15px', borderRadius: '8px', borderLeft: '3px solid #ff9800' }}>
                      <p style={{ color: '#ff9800', fontSize: '14px' }}>⚠️ Você tem <strong>{financeiro.pendentes}</strong> agendamento(s) pendente(s) que não estão sendo contados no faturamento.</p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
          
          <button onClick={() => setTelaAtiva('cliente')} style={{ marginTop: '20px', background: '#333', color: '#fff' }}>Sair do Painel</button>
        </>
      )}
    </div>
  );
}

export default App;
