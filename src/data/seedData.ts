import type {
  Announcement,
  CalendarEvent,
  DocumentRequest,
  StudentProfile,
  SubjectGrade,
  SupportTicket,
  UserPreferences,
} from './types';

/**
 * Deterministic local hash for demo-only authentication.
 * Avoids relying on window.crypto.subtle in non-HTTPS local preview environments.
 */
export function hashLocalPassword(plain: string): string {
  const input = `eloy-conecta-demo::${plain}`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `demo_${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function makeDateInOffsetMonth(monthOffset: number, day: number): string {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  const maxDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  const safeDay = Math.min(Math.max(1, day), maxDay);
  return `${target.getFullYear()}-${pad2(target.getMonth() + 1)}-${pad2(safeDay)}`;
}

function makePastIso(daysAgo: number, hour = 10, minute = 30): string {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, hour, minute, 0);
  return d.toISOString();
}

export function buildInitialSeedData(): {
  students: StudentProfile[];
  grades: SubjectGrade[];
  events: CalendarEvent[];
  announcements: Announcement[];
  documentRequests: DocumentRequest[];
  supportTickets: SupportTicket[];
  preferences: UserPreferences[];
} {
  const students: StudentProfile[] = [
    {
      id: 'ELOY2026001',
      matricula: 'ELOY2026001',
      nomeCompleto: 'Lucas Gabriel Mendes Silva',
      dataNascimento: '2008-05-15',
      turma: '2º Ano B — Ensino Médio',
      anoEscolar: '2026',
      turno: 'Matutino',
      avatarId: 'avatar-1',
      frequencia: 94.5,
      senhaHash: hashLocalPassword('123456'),
      primeiroAcessoConcluido: true,
      isDemoPrincipal: true,
      emailDemonstrativo: 'lucas.mendes.demo@eloyconecta.local',
    },
    {
      id: 'ELOY2026002',
      matricula: 'ELOY2026002',
      nomeCompleto: 'Mariana Ferreira Costa (Conta de Teste)',
      dataNascimento: '2008-09-22',
      turma: '2º Ano B — Ensino Médio',
      anoEscolar: '2026',
      turno: 'Matutino',
      avatarId: 'avatar-2',
      frequencia: 96.2,
      senhaHash: null,
      primeiroAcessoConcluido: false,
      isContaTestePrimeiroAcesso: true,
      emailDemonstrativo: 'mariana.teste.demo@eloyconecta.local',
    },
  ];

  const baseSubjects: Array<Omit<SubjectGrade, 'id' | 'studentId'>> = [
    {
      ordem: 1,
      nome: 'Língua Portuguesa',
      codigo: 'POR-201',
      professor: 'Profa. Cláudia Regina Antunes',
      cargaHoraria: 160,
      b1: 8.2,
      b2: 7.9,
      b3: 8.6,
      b4: 8.8,
      faltas: 4,
      observacao: 'Bom desempenho em produção textual e interpretação literária.',
    },
    {
      ordem: 2,
      nome: 'Matemática',
      codigo: 'MAT-202',
      professor: 'Prof. Ricardo Henrique Nogueira',
      cargaHoraria: 160,
      b1: 7.4,
      b2: 6.8,
      b3: 7.9,
      b4: 8.1,
      faltas: 6,
      observacao: 'Evolução consistente em trigonometria e matrizes.',
    },
    {
      ordem: 3,
      nome: 'História',
      codigo: 'HIS-203',
      professor: 'Prof. Marcelo Augusto Veloso',
      cargaHoraria: 80,
      b1: 8.5,
      b2: 8.8,
      b3: 8.4,
      b4: 9.0,
      faltas: 2,
      observacao: 'Participação ativa nos seminários sobre História de Minas Gerais.',
    },
    {
      ordem: 4,
      nome: 'Geografia',
      codigo: 'GEO-204',
      professor: 'Profa. Fernanda Duarte Soares',
      cargaHoraria: 80,
      b1: 7.8,
      b2: 8.0,
      b3: 7.6,
      b4: 8.2,
      faltas: 4,
      observacao: 'Ótima leitura cartográfica e análise socioespacial regional.',
    },
    {
      ordem: 5,
      nome: 'Biologia',
      codigo: 'BIO-205',
      professor: 'Profa. Beatriz Campos Oliveira',
      cargaHoraria: 80,
      b1: 8.9,
      b2: 8.4,
      b3: 9.1,
      b4: 8.7,
      faltas: 2,
      observacao: 'Destaque nos relatórios de laboratório e ecologia do Cerrado.',
    },
    {
      ordem: 6,
      nome: 'Física',
      codigo: 'FIS-206',
      professor: 'Prof. André Luiz Vasconcelos',
      cargaHoraria: 80,
      b1: 5.4,
      b2: 5.8,
      b3: 5.2,
      b4: 5.6,
      faltas: 8,
      observacao: 'Necessita reforço em termodinâmica e resolução de listas de exercícios.',
    },
    {
      ordem: 7,
      nome: 'Química',
      codigo: 'QUI-207',
      professor: 'Profa. Patrícia Teixeira Lima',
      cargaHoraria: 80,
      b1: 6.5,
      b2: 7.1,
      b3: 6.8,
      b4: 7.4,
      faltas: 4,
      observacao: 'Progresso contínuo em estequiometria e soluções aquosas.',
    },
    {
      ordem: 8,
      nome: 'Inglês',
      codigo: 'ING-208',
      professor: 'Profa. Renata Moura Silveira',
      cargaHoraria: 80,
      b1: 9.0,
      b2: 8.7,
      b3: 9.2,
      b4: 9.4,
      faltas: 0,
      observacao: 'Excelente compreensão leitora e apresentação oral.',
    },
    {
      ordem: 9,
      nome: 'Educação Física',
      codigo: 'EDF-209',
      professor: 'Prof. Gustavo Rocha Barbosa',
      cargaHoraria: 80,
      b1: 9.2,
      b2: 9.5,
      b3: 9.0,
      b4: 9.5,
      faltas: 2,
      observacao: 'Assiduidade exemplar nas práticas esportivas e jogos escolares.',
    },
    {
      ordem: 10,
      nome: 'Filosofia',
      codigo: 'FIL-210',
      professor: 'Prof. Tiago Cardoso Fonseca',
      cargaHoraria: 40,
      b1: 7.6,
      b2: 7.9,
      b3: 8.1,
      b4: 8.0,
      faltas: 2,
      observacao: 'Boas contribuições nos debates sobre ética e cidadania.',
    },
    {
      ordem: 11,
      nome: 'Sociologia',
      codigo: 'SOC-211',
      professor: 'Profa. Juliana Almeida Prado',
      cargaHoraria: 40,
      b1: 5.6,
      b2: 5.9,
      b3: 6.0,
      b4: 5.7,
      faltas: 6,
      observacao: 'Atenção à entrega das resenhas críticas para recuperação de média.',
    },
  ];

  const grades: SubjectGrade[] = [];
  for (const student of students) {
    const offset = student.id === 'ELOY2026002' ? 0.3 : 0;
    for (const subject of baseSubjects) {
      grades.push({
        ...subject,
        id: `${student.id}_${subject.codigo}`,
        studentId: student.id,
        b1: subject.b1 !== null ? Number(Math.min(10, subject.b1 + offset).toFixed(1)) : null,
        b2: subject.b2 !== null ? Number(Math.min(10, subject.b2 + offset).toFixed(1)) : null,
        b3: subject.b3 !== null ? Number(Math.min(10, subject.b3 + offset).toFixed(1)) : null,
        b4: subject.b4 !== null ? Number(Math.min(10, subject.b4 + offset).toFixed(1)) : null,
      });
    }
  }

  const events: CalendarEvent[] = [
    {
      id: 'evt-01',
      titulo: 'Conselho de Classe Intermediário',
      data: makeDateInOffsetMonth(0, 4),
      horario: '13:30 — 16:30',
      local: 'Sala dos Professores — Bloco A',
      categoria: 'reuniao',
      descricao:
        'Análise pedagógica do desempenho das turmas do Ensino Médio com participação da coordenação.',
    },
    {
      id: 'evt-02',
      titulo: 'Avaliação Bimestral de Matemática e Física',
      data: makeDateInOffsetMonth(0, 8),
      horario: '07:30 — 10:15',
      local: 'Salas 04 a 08 — Pavilhão Principal',
      categoria: 'avaliacao',
      descricao:
        'Prova unificada cobrindo conteúdos de trigonometria, matrizes e termodinâmica. Trazer caneta azul ou preta.',
    },
    {
      id: 'evt-03',
      titulo: 'Entrega do Relatório de Biologia (Cerrado)',
      data: makeDateInOffsetMonth(0, 11),
      horario: 'Até 11:40',
      local: 'Laboratório de Ciências',
      categoria: 'atividade',
      descricao:
        'Entrega em grupo da pesquisa de campo sobre biodiversidade do Cerrado.',
    },
    {
      id: 'evt-04',
      titulo: 'Sábado Letivo — Feira de Ciências e Tecnologia',
      data: makeDateInOffsetMonth(0, 14),
      horario: '08:00 — 12:00',
      local: 'Pátio Central da Escola Parceira',
      categoria: 'letivo',
      descricao:
        'Sábado letivo oficial com apresentação de projetos interdisciplinares abertos à comunidade escolar.',
    },
    {
      id: 'evt-05',
      titulo: 'Simulado Preparatório ENEM — Linguagens e Humanas',
      data: makeDateInOffsetMonth(0, 18),
      horario: '07:15 — 11:30',
      local: 'Auditório e Salas do 2º e 3º Ano',
      categoria: 'avaliacao',
      descricao:
        'Simulado diagnóstico para estudantes do 2º e 3º anos do Ensino Médio.',
    },
    {
      id: 'evt-06',
      titulo: 'Reunião de Pais e Responsáveis',
      data: makeDateInOffsetMonth(0, 22),
      horario: '18:00 — 20:00',
      local: 'Quadra Poliesportiva Coberta',
      categoria: 'reuniao',
      descricao:
        'Devolutiva das notas bimestrais, acompanhamento de frequência e orientações sobre o calendário.',
    },
    {
      id: 'evt-07',
      titulo: 'Feriado Escolar — Recesso Institucional',
      data: makeDateInOffsetMonth(0, 25),
      horario: 'Dia inteiro',
      local: 'Sem atividades presenciais',
      categoria: 'feriado',
      descricao:
        'Não haverá aula nesta data conforme calendário oficial da rede estadual de Minas Gerais.',
    },
    {
      id: 'evt-08',
      titulo: 'Prazo Final para Rematrícula e Atualização Cadastral',
      data: makeDateInOffsetMonth(0, 28),
      horario: '07:00 — 17:00',
      local: 'Secretaria Escolar',
      categoria: 'aviso',
      descricao:
        'Último dia do mês para conferência de dados cadastrais e entrega de comprovantes na secretaria.',
    },
    {
      id: 'evt-09',
      titulo: 'Mostra Cultural da Escola Parceira',
      data: makeDateInOffsetMonth(1, 5),
      horario: '08:30 — 12:30',
      local: 'Pátio e Biblioteca Escolar',
      categoria: 'evento',
      descricao:
        'Exposição artística, leitura de poemas e apresentações musicais protagonizadas pelos estudantes.',
    },
    {
      id: 'evt-10',
      titulo: 'Avaliação de Língua Portuguesa e Inglês',
      data: makeDateInOffsetMonth(1, 10),
      horario: '07:30 — 09:50',
      local: 'Sala 06 — 2º Ano B',
      categoria: 'avaliacao',
      descricao:
        'Avaliação escrita e interpretação textual de gêneros argumentativos.',
    },
    {
      id: 'evt-11',
      titulo: 'Entrega da Redação Dissertativa — Projeto Integrador',
      data: makeDateInOffsetMonth(1, 13),
      horario: 'Até 12:00',
      local: 'Sala de Leitura / Coordenação',
      categoria: 'atividade',
      descricao:
        'Versão final revisada da proposta de intervenção social sobre inclusão digital escolar.',
    },
    {
      id: 'evt-12',
      titulo: 'Sábado Letivo — Gincana Esportiva e Solidária',
      data: makeDateInOffsetMonth(1, 17),
      horario: '08:00 — 12:00',
      local: 'Quadra Poliesportiva',
      categoria: 'letivo',
      descricao:
        'Competições interclasses de futsal, vôlei e arrecadação solidária de livros didáticos.',
    },
    {
      id: 'evt-13',
      titulo: 'Feriado / Ponto Facultativo Escolar',
      data: makeDateInOffsetMonth(1, 21),
      horario: 'Dia inteiro',
      local: 'Unidade Escolar Fechada',
      categoria: 'feriado',
      descricao:
        'Suspensão das atividades letivas prevista no calendário acadêmico.',
    },
    {
      id: 'evt-14',
      titulo: 'Aviso: Início do Período de Recuperação Paralela',
      data: makeDateInOffsetMonth(1, 26),
      horario: '13:30 — 15:30',
      local: 'Salas de Apoio Pedagógico',
      categoria: 'aviso',
      descricao:
        'Atendimento direcionado aos estudantes com média parcial abaixo de 6,0 nas disciplinas de exatas e humanas.',
    },
  ];

  const baseAnnouncements: Array<Omit<Announcement, 'id' | 'studentId'>> = [
    {
      titulo: 'Divulgação do Cronograma de Recuperação e Plantões de Dúvidas',
      categoria: 'Avaliações',
      dataPublicacao: makeDateInOffsetMonth(0, 3),
      autor: 'Coordenação Pedagógica — Escola Parceira',
      resumo:
        'Confira os horários de plantão de Física, Matemática e Sociologia no contraturno.',
      conteudo:
        'Prezados estudantes e responsáveis,\n\nInformamos que os plantões de apoio pedagógico estão disponíveis às terças e quintas-feiras, das 13h30 às 15h30, na Sala 03. Recomendamos a participação especial dos alunos que necessitam reforço em Física e Sociologia antes do fechamento das médias finais.\n\nTragam o caderno de atividades e as listas revisadas em sala.',
      lido: false,
      destaque: true,
    },
    {
      titulo: 'Sábado Letivo: Feira de Ciências e Tecnologia no Pátio Central',
      categoria: 'Calendário',
      dataPublicacao: makeDateInOffsetMonth(0, 5),
      autor: 'Direção Escolar — Escola Parceira',
      resumo:
        'Presença contabilizada como dia letivo regular para todas as turmas do Ensino Médio.',
      conteudo:
        'Convidamos todos os alunos e familiares para o Sábado Letivo dedicado à Feira de Ciências e Tecnologia da Escola Parceira.\n\nOs estandes serão montados a partir das 07h30 e a visitação ocorrerá das 08h00 às 12h00. O registro de frequência será realizado pelos professores regentes de turma.',
      lido: false,
      destaque: true,
    },
    {
      titulo: 'Atendimento da Secretaria para Retirada de Declarações',
      categoria: 'Comunicado',
      dataPublicacao: makeDateInOffsetMonth(0, 2),
      autor: 'Secretaria Escolar',
      resumo:
        'Horário estendido de entrega de documentos impressos às quartas e sextas-feiras.',
      conteudo:
        'A Secretaria Escolar comunica que os documentos com status "Disponível para retirada" podem ser retirados presencialmente de segunda a sexta-feira, das 07h30 às 16h30, mediante apresentação de documento de identificação.\n\nLembrete demonstrativo: neste aplicativo protótipo, os protocolos gerados são salvos apenas localmente no dispositivo.',
      lido: false,
    },
    {
      titulo: 'Reunião Bimestral com Pais, Mães e Responsáveis',
      categoria: 'Reunião',
      dataPublicacao: makeDateInOffsetMonth(0, 1),
      autor: 'Equipe Gestora',
      resumo:
        'Encontro na quadra coberta para entrega de boletins e alinhamento pedagógico.',
      conteudo:
        'Contamos com a presença dos responsáveis para a reunião bimestral deste mês. Na ocasião serão apresentadas as metas de frequência, projetos de leitura e calendário das avaliações preparatórias.',
      lido: true,
    },
    {
      titulo: 'Inscrições Abertas para o Clube de Leitura da Biblioteca',
      categoria: 'Atividades',
      dataPublicacao: makeDateInOffsetMonth(-1, 24),
      autor: 'Biblioteca da Escola Parceira',
      resumo:
        'Encontros semanais com obras clássicas e autores contemporâneos mineiros.',
      conteudo:
        'Os estudantes interessados em participar do Clube de Leitura podem registrar seu nome diretamente na biblioteca durante o intervalo do turno matutino. Os encontros acontecem toda quinta-feira às 14h00.',
      lido: true,
    },
  ];

  const announcements: Announcement[] = [];
  const documentRequests: DocumentRequest[] = [];
  const supportTickets: SupportTicket[] = [];
  const preferences: UserPreferences[] = [];

  for (const student of students) {
    baseAnnouncements.forEach((ann, index) => {
      announcements.push({
        ...ann,
        id: `${student.id}_ann_${index + 1}`,
        studentId: student.id,
      });
    });

    const req1Created = makePastIso(6, 9, 15);
    const req1Updated = makePastIso(2, 14, 20);
    const req2Created = makePastIso(3, 11, 40);
    const req2Updated = makePastIso(1, 16, 5);

    documentRequests.push(
      {
        id: `${student.id}_doc_1`,
        studentId: student.id,
        protocolo: student.id === 'ELOY2026001' ? 'ELOY-2026-1042' : 'ELOY-2026-2042',
        tipo: 'Declaração de matrícula',
        nomeAluno: student.nomeCompleto,
        turma: student.turma,
        observacoes: 'Solicitação para atualização de cadastro de transporte estudantil.',
        status: 'Disponível para retirada',
        criadoEm: req1Created,
        atualizadoEm: req1Updated,
        historicoStatus: [
          {
            status: 'Recebida',
            data: req1Created,
            nota: 'Solicitação registrada localmente no protótipo Eloy Conecta.',
          },
          {
            status: 'Em análise',
            data: makePastIso(4, 10, 0),
            nota: 'Conferência simulada de vínculo escolar e turma.',
          },
          {
            status: 'Disponível para retirada',
            data: req1Updated,
            nota: 'Documento simulado pronto para retirada demonstrativa na secretaria.',
          },
        ],
      },
      {
        id: `${student.id}_doc_2`,
        studentId: student.id,
        protocolo: student.id === 'ELOY2026001' ? 'ELOY-2026-0987' : 'ELOY-2026-1987',
        tipo: 'Histórico escolar',
        nomeAluno: student.nomeCompleto,
        turma: student.turma,
        observacoes: 'Histórico parcial do 1º e 2º ano para arquivo pessoal.',
        status: 'Em análise',
        criadoEm: req2Created,
        atualizadoEm: req2Updated,
        historicoStatus: [
          {
            status: 'Recebida',
            data: req2Created,
            nota: 'Pedido protocolado no ambiente de demonstração.',
          },
          {
            status: 'Em análise',
            data: req2Updated,
            nota: 'Em verificação simulada dos registros bimestrais.',
          },
        ],
      },
    );

    supportTickets.push(
      {
        id: `${student.id}_sup_1`,
        studentId: student.id,
        protocolo: student.id === 'ELOY2026001' ? 'ATD-2026-3014' : 'ATD-2026-4014',
        categoria: 'Dúvidas acadêmicas',
        assunto: 'Horário do plantão de recuperação de Física',
        mensagem:
          'Gostaria de confirmar os dias da semana em que o professor André atende no plantão de Física para revisão dos conteúdos do 3º bimestre.',
        status: 'Respondido',
        criadoEm: makePastIso(5, 8, 45),
        respostaSimulada: {
          autor: 'Coordenação Pedagógica (Resposta Simulada)',
          data: makePastIso(4, 14, 10),
          texto:
            'Olá! Os plantões de Física acontecem às terças e quintas-feiras, das 13h30 às 15h30, na Sala 03. Leve sua lista de exercícios de termodinâmica. (Mensagem demonstrativa local)',
        },
      },
      {
        id: `${student.id}_sup_2`,
        studentId: student.id,
        protocolo: student.id === 'ELOY2026001' ? 'ATD-2026-3108' : 'ATD-2026-4108',
        categoria: 'Documentação',
        assunto: 'Prazo para retirada da Declaração de Matrícula',
        mensagem:
          'Após o status mudar para disponível para retirada, por quantos dias o documento permanece guardado na secretaria?',
        status: 'Enviado',
        criadoEm: makePastIso(1, 15, 20),
      },
    );

    preferences.push({
      id: student.id,
      ultimoAcessoEm: new Date().toISOString(),
    });
  }

  return {
    students,
    grades,
    events,
    announcements,
    documentRequests,
    supportTickets,
    preferences,
  };
}
