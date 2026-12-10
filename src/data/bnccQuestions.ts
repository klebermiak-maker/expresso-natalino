import { BnccQuestion, GradeLevel, SubjectFilter, SubjectType } from '../types/game';

const CURATED_QUESTIONS: BnccQuestion[] = [
  // ======================== 1º ANO ========================
  {
    id: 'lp1-1',
    grade: 1,
    subject: 'portugues',
    bnccCode: 'EF01LP07',
    topic: 'Consciência Fonológica e Sílabas',
    prompt: 'Quantas sílabas tem a palavra "PRESENTE"?',
    options: ['2 sílabas', '3 sílabas', '4 sílabas', '5 sílabas'],
    correctIndex: 1,
    hint: 'Bata palmas falando devagar: PRE - SEN - TE.',
    explanation: 'PRE-SEN-TE tem 3 sílabas bem marcadas!',
  },
  {
    id: 'lp1-2',
    grade: 1,
    subject: 'portugues',
    bnccCode: 'EF01LP09',
    topic: 'Rimas e Sons Finais',
    prompt: 'Qual palavra rima com "BALÃO" na festa de Natal em Itaúba?',
    options: ['NEVE', 'TRENÓ', 'CORAÇÃO', 'ESTRELAS'],
    correctIndex: 2,
    hint: 'Procure a palavra que termina com o mesmo som "-ÃO".',
    explanation: 'BALÃO e CORAÇÃO terminam com o mesmo som "-ÃO".',
  },
  {
    id: 'lp1-3',
    grade: 1,
    subject: 'portugues',
    bnccCode: 'EF01LP05',
    topic: 'Sistema de Escrita Alfabética',
    prompt: 'Com qual letra começa o nome da nossa cidade: "ITAÚBA"?',
    options: ['Letra E', 'Letra I', 'Letra A', 'Letra O'],
    correctIndex: 1,
    hint: 'Observe a primeira letra escrita em ITAÚBA.',
    explanation: 'A palavra ITAÚBA começa com a vogal I.',
  },
  {
    id: 'lp1-4',
    grade: 1,
    subject: 'portugues',
    bnccCode: 'EF01LP08',
    topic: 'Relação Grafema-Fonema',
    prompt: 'Qual destas palavras começa com a sílaba "BO" de BOLA?',
    options: ['BONECO', 'CASA', 'GATO', 'SINO'],
    correctIndex: 0,
    hint: 'Leia as duas primeiras letras de cada alternativa.',
    explanation: 'BO-NE-CO começa com a mesma sílaba inicial de BO-LA.',
  },
  {
    id: 'lp1-5',
    grade: 1,
    subject: 'portugues',
    bnccCode: 'EF01LP06',
    topic: 'Vogais nas Palavras',
    prompt: 'Quantas vogais existem na palavra "NEVE"?',
    options: ['1 vogal', '2 vogais', '3 vogais', '4 vogais'],
    correctIndex: 1,
    hint: 'As vogais são A, E, I, O, U. Conte quantas vezes a letra E aparece em NEVE.',
    explanation: 'Em N-E-V-E existem 2 vogais (as duas letras E).',
  },
  {
    id: 'ma1-1',
    grade: 1,
    subject: 'matematica',
    bnccCode: 'EF01MA06',
    topic: 'Adição com Números Naturais',
    prompt: 'Papai Noel colocou 6 presentes vermelhos e 5 azuis no trenó. Quantos presentes há ao todo?',
    options: ['10 presentes', '11 presentes', '12 presentes', '9 presentes'],
    correctIndex: 1,
    hint: 'Comece no 6 e conte mais 5 dedos: 7, 8, 9, 10...',
    explanation: '6 + 5 = 11 presentes no saco do Papai Noel.',
  },
  {
    id: 'ma1-2',
    grade: 1,
    subject: 'matematica',
    bnccCode: 'EF01MA08',
    topic: 'Subtração Simples',
    prompt: 'Havia 10 bonecos de neve na Praça de Itaúba e 3 derreteram com o sol. Quantos ficaram?',
    options: ['6 bonecos', '8 bonecos', '7 bonecos', '5 bonecos'],
    correctIndex: 2,
    hint: 'Mostre 10 dedos e abaixe 3 deles.',
    explanation: '10 menos 3 é igual a 7 bonecos de neve.',
  },
  {
    id: 'ma1-3',
    grade: 1,
    subject: 'matematica',
    bnccCode: 'EF01MA14',
    topic: 'Figuras Geométricas Planas',
    prompt: 'Uma caixa de presente quadrada vista de cima tem quantos lados iguais?',
    options: ['3 lados', '4 lados', '5 lados', '2 lados'],
    correctIndex: 1,
    hint: 'Lembre da palavra "quadrado" — vem de quatro!',
    explanation: 'Todo quadrado possui 4 lados do mesmo tamanho.',
  },

  // ======================== 2º ANO ========================
  {
    id: 'lp2-1',
    grade: 2,
    subject: 'portugues',
    bnccCode: 'EF02LP04',
    topic: 'Ortografia: Uso de M antes de P e B',
    prompt: 'Qual palavra está escrita corretamente?',
    options: ['TAMPOR', 'ENBRULHO', 'LÂMPADA', 'CANPO'],
    correctIndex: 2,
    hint: 'Antes das letras P e B, sempre escrevemos a letra M (nunca N).',
    explanation: 'Antes de P e B sempre usamos a letra M: LÂMPADA.',
  },
  {
    id: 'lp2-2',
    grade: 2,
    subject: 'portugues',
    bnccCode: 'EF02LP02',
    topic: 'Separação Silábica',
    prompt: 'Como se separa corretamente a palavra "ESTRELINHA"?',
    options: ['ES-TRE-LI-NHA', 'E-STRE-LIN-HA', 'ES-TR-ELI-NHA', 'EST-RE-LI-NHA'],
    correctIndex: 0,
    hint: 'As letras NH ficam sempre juntas na mesma sílaba.',
    explanation: 'O dígrafo NH não se separa: ES-TRE-LI-NHA.',
  },
  {
    id: 'lp2-3',
    grade: 2,
    subject: 'portugues',
    bnccCode: 'EF02LP10',
    topic: 'Sinônimos e Antônimos',
    prompt: 'Qual é o antônimo (contrário) da palavra "GELADO"?',
    options: ['FRIO', 'QUENTE', 'BRANCO', 'LENTO'],
    correctIndex: 1,
    hint: 'Antônimo significa o oposto. O oposto de muito frio é...',
    explanation: 'O contrário de gelado é quente.',
  },
  {
    id: 'lp2-4',
    grade: 2,
    subject: 'portugues',
    bnccCode: 'EF02LP09',
    topic: 'Pontuação Básica',
    prompt: 'Qual sinal de pontuação completa a pergunta: "Onde está o trenó__"',
    options: ['Ponto final (.)', 'Ponto de interrogação (?)', 'Vírgula (,)', 'Dois-pontos (:)'],
    correctIndex: 1,
    hint: 'Sempre que fazemos uma pergunta, usamos um sinal em forma de gancho.',
    explanation: 'Frases interrogativas (perguntas) terminam com ponto de interrogação (?).',
  },
  {
    id: 'lp2-5',
    grade: 2,
    subject: 'portugues',
    bnccCode: 'EF02LP07',
    topic: 'Letras Maiúsculas em Nomes Próprios',
    prompt: 'Por que escrevemos "Itaúba" e "Mato Grosso" com letra inicial maiúscula?',
    options: [
      'Porque são nomes próprios de lugares',
      'Porque são palavras curtas',
      'Porque terminam com vogal',
      'Porque aparecem no Natal',
    ],
    correctIndex: 0,
    hint: 'Nomes de pessoas, cidades e estados são substantivos próprios.',
    explanation: 'Nomes próprios de cidades, estados e pessoas sempre iniciam com letra maiúscula.',
  },
  {
    id: 'ma2-1',
    grade: 2,
    subject: 'matematica',
    bnccCode: 'EF02MA05',
    topic: 'Cálculo Mental e Dezenas',
    prompt: 'Na Avenida Brasil, em Itaúba, acenderam 25 luzes vermelhas e 15 douradas. Qual o total?',
    options: ['35 luzes', '40 luzes', '45 luzes', '30 luzes'],
    correctIndex: 1,
    hint: 'Some primeiro as unidades (5 + 5 = 10) e depois as dezenas (20 + 10 + 10).',
    explanation: '25 + 15 = 40 luzes iluminando a avenida.',
  },
  {
    id: 'ma2-2',
    grade: 2,
    subject: 'matematica',
    bnccCode: 'EF02MA08',
    topic: 'Dobro e Metade',
    prompt: 'Uma rena carregou 9 presentes. Qual é o DOBRO dessa quantidade?',
    options: ['16 presentes', '18 presentes', '19 presentes', '14 presentes'],
    correctIndex: 1,
    hint: 'Dobro significa duas vezes a mesma quantidade (9 + 9).',
    explanation: 'O dobro de 9 é 9 + 9 = 18.',
  },
  {
    id: 'ma2-3',
    grade: 2,
    subject: 'matematica',
    bnccCode: 'EF02MA01',
    topic: 'Composição Numérica',
    prompt: 'Que número é formado por 3 dezenas e 7 unidades?',
    options: ['73', '307', '37', '10'],
    correctIndex: 2,
    hint: 'Cada dezena vale 10. Então 3 dezenas valem 30.',
    explanation: '3 dezenas (30) + 7 unidades (7) = 37.',
  },

  // ======================== 3º ANO ========================
  {
    id: 'lp3-1',
    grade: 3,
    subject: 'portugues',
    bnccCode: 'EF03LP06',
    topic: 'Sílaba Tônica',
    prompt: 'Qual é a sílaba tônica (mais forte) da palavra "NATAL"?',
    options: ['NA', 'TAL', 'Nenhuma', 'As duas são iguais'],
    correctIndex: 1,
    hint: 'Chame a palavra bem alto como se chamasse alguém: "Na-TAAAAL!".',
    explanation: 'Em NA-TAL a última sílaba é a mais forte (palavra oxítona).',
  },
  {
    id: 'lp3-2',
    grade: 3,
    subject: 'portugues',
    bnccCode: 'EF03LP08',
    topic: 'Substantivos e Verbos',
    prompt: 'Na frase "O Papai Noel dirige o trenó em Itaúba", qual palavra é um VERBO?',
    options: ['Trenó', 'Itaúba', 'Dirige', 'Papai'],
    correctIndex: 2,
    hint: 'O verbo é a palavra que indica a ação realizada pelo Papai Noel.',
    explanation: '"Dirige" indica uma ação, por isso é um verbo.',
  },
  {
    id: 'lp3-3',
    grade: 3,
    subject: 'portugues',
    bnccCode: 'EF03LP09',
    topic: 'Adjetivos',
    prompt: 'Qual palavra é um ADJETIVO na frase "As ruas nevadas ficaram lindas"?',
    options: ['Ruas', 'Ficaram', 'Lindas', 'As'],
    correctIndex: 2,
    hint: 'O adjetivo dá uma qualidade ou característica às ruas.',
    explanation: '"Lindas" (e também "nevadas") atribui uma característica às ruas.',
  },
  {
    id: 'lp3-4',
    grade: 3,
    subject: 'portugues',
    bnccCode: 'EF03LP01',
    topic: 'Ortografia R e RR',
    prompt: 'Assinale a palavra escrita corretamente:',
    options: ['CORRIDA', 'CORIDA', 'RRODA', 'CAROÇA'],
    correctIndex: 0,
    hint: 'Nunca começamos palavra com RR; entre vogais, o som forte pede RR.',
    explanation: 'Entre vogais, o som forte do R se escreve com RR: CORRIDA.',
  },
  {
    id: 'ma3-1',
    grade: 3,
    subject: 'matematica',
    bnccCode: 'EF03MA07',
    topic: 'Multiplicação na Prática',
    prompt: 'O trenó passa por 6 ruas de Itaúba e entrega 7 presentes em cada rua. Quantos presentes foram entregues?',
    options: ['36 presentes', '42 presentes', '48 presentes', '49 presentes'],
    correctIndex: 1,
    hint: 'Multiplique 6 × 7 (ou some 7 seis vezes).',
    explanation: '6 × 7 = 42 presentes entregues.',
  },
  {
    id: 'ma3-2',
    grade: 3,
    subject: 'matematica',
    bnccCode: 'EF03MA02',
    topic: 'Valor Posicional',
    prompt: 'No número 482, qual é o valor do algarismo 8?',
    options: ['8 unidades', '80 unidades', '800 unidades', '18 unidades'],
    correctIndex: 1,
    hint: 'Veja a ordem das casas da direita para a esquerda: unidade (2), dezena (8), centena (4).',
    explanation: 'O 8 está na casa das dezenas, portanto vale 80.',
  },
  {
    id: 'ma3-3',
    grade: 3,
    subject: 'matematica',
    bnccCode: 'EF03MA22',
    topic: 'Medidas de Tempo',
    prompt: 'Se o passeio de trenó começou às 19h00 e durou 1 hora e 30 minutos, que horas terminou?',
    options: ['20h00', '20h30', '21h00', '19h45'],
    correctIndex: 1,
    hint: 'Avance 1 hora a partir de 19h (dá 20h) e some mais 30 minutos.',
    explanation: '19h00 + 1h30 = 20h30.',
  },

  // ======================== 4º ANO ========================
  {
    id: 'lp4-1',
    grade: 4,
    subject: 'portugues',
    bnccCode: 'EF04LP04',
    topic: 'Acentuação Gráfica',
    prompt: 'Por que a palavra "TRENÓ" recebe acento agudo?',
    options: [
      'É uma oxítona terminada em O',
      'É uma proparoxítona',
      'É uma paroxítona terminada em A',
      'Começa com a letra T',
    ],
    correctIndex: 0,
    hint: 'A sílaba mais forte é a última (NÓ), terminada na vogal O.',
    explanation: 'Acentuam-se as palavras oxítonas terminadas em A, E, O (seguidas ou não de S), como TRENÓ.',
  },
  {
    id: 'lp4-2',
    grade: 4,
    subject: 'portugues',
    bnccCode: 'EF04LP07',
    topic: 'Concordância Nominal',
    prompt: 'Qual frase apresenta concordância correta?',
    options: [
      'Os presente colorido chegou.',
      'As luzes natalinas iluminam a praça.',
      'Os renas rápida correm na neve.',
      'A criança felizes ganharam livros.',
    ],
    correctIndex: 1,
    hint: 'Verifique se artigo, substantivo, adjetivo e verbo combinam no plural ou singular.',
    explanation: '"As luzes natalinas" concorda em gênero (feminino) e número (plural) com "iluminam".',
  },
  {
    id: 'lp4-3',
    grade: 4,
    subject: 'portugues',
    bnccCode: 'EF04LP06',
    topic: 'Tempos Verbais',
    prompt: 'Em "Amanhã, o Papai Noel entregará os livros em Itaúba", o verbo está no:',
    options: ['Presente', 'Passado (Pretérito)', 'Futuro', 'Imperativo'],
    correctIndex: 2,
    hint: 'A palavra "Amanhã" mostra que a ação ainda vai acontecer.',
    explanation: '"Entregará" indica uma ação que ainda vai acontecer (futuro).',
  },
  {
    id: 'lp4-4',
    grade: 4,
    subject: 'portugues',
    bnccCode: 'EF04LP01',
    topic: 'Classificação quanto à Sílaba Tônica',
    prompt: 'A palavra "MÁGICO" é classificada como:',
    options: ['Oxítona', 'Paroxítona', 'Proparoxítona', 'Monossílaba'],
    correctIndex: 2,
    hint: 'Conte de trás para frente: CO (última), GI (penúltima), MÁ (antepenúltima).',
    explanation: 'A antepenúltima sílaba (MÁ) é a tônica. Todas as proparoxítonas são acentuadas!',
  },
  {
    id: 'ma4-1',
    grade: 4,
    subject: 'matematica',
    bnccCode: 'EF04MA07',
    topic: 'Divisão Exata',
    prompt: 'Papai Noel vai repartir igualmente 96 presentes entre 8 famílias de Itaúba. Quantos cada família recebe?',
    options: ['11 presentes', '12 presentes', '14 presentes', '10 presentes'],
    correctIndex: 1,
    hint: 'Pense: 8 × 10 = 80; faltam 16 para 96, e 16 ÷ 8 = 2.',
    explanation: '96 ÷ 8 = 12 presentes para cada família.',
  },
  {
    id: 'ma4-2',
    grade: 4,
    subject: 'matematica',
    bnccCode: 'EF04MA20',
    topic: 'Perímetro',
    prompt: 'A Praça Municipal tem formato retangular com 30 m de comprimento e 20 m de largura. Qual é o seu perímetro?',
    options: ['50 m', '100 m', '600 m', '80 m'],
    correctIndex: 1,
    hint: 'Um retângulo tem 2 lados de 30 m e 2 lados de 20 m. Some os 4 lados.',
    explanation: 'Perímetro é a soma de todos os lados: 30 + 20 + 30 + 20 = 100 metros.',
  },
  {
    id: 'ma4-3',
    grade: 4,
    subject: 'matematica',
    bnccCode: 'EF04MA09',
    topic: 'Frações Unitárias',
    prompt: 'Uma barra de chocolate foi dividida em 4 partes iguais e você comeu 1 parte. Que fração representa o que você comeu?',
    options: ['1/4', '4/1', '1/2', '3/4'],
    correctIndex: 0,
    hint: 'O numerador (em cima) é a parte comida e o denominador (embaixo) é o total de partes.',
    explanation: '1 parte de um total de 4 partes iguais corresponde à fração 1/4.',
  },

  // ======================== 5º ANO ========================
  {
    id: 'lp5-1',
    grade: 5,
    subject: 'portugues',
    bnccCode: 'EF05LP05',
    topic: 'Verbos e Flexão Temporal',
    prompt: 'Qual opção completa corretamente: "No ano passado, os alunos ________ a árvore da praça."',
    options: ['decorarão', 'decoraram', 'decoram', 'decorariam'],
    correctIndex: 1,
    hint: 'No passado os verbos terminam em -AM; no futuro terminam em -ÃO.',
    explanation: 'Como o fato ocorreu "no ano passado", usamos o pretérito perfeito terminado em -AM: "decoraram".',
  },
  {
    id: 'lp5-2',
    grade: 5,
    subject: 'portugues',
    bnccCode: 'EF05LP07',
    topic: 'Conjunções e Coesão',
    prompt: 'Em "O trenó acelerou MUITO, PORÉM desviou do boneco de neve", a palavra "PORÉM" expressa ideia de:',
    options: ['Explicação', 'Oposição / Contraste', 'Adição', 'Conclusão'],
    correctIndex: 1,
    hint: 'Você pode trocar "porém" por "mas" mantendo o mesmo sentido.',
    explanation: '"Porém" é uma conjunção adversativa, indicando contraste ou oposição.',
  },
  {
    id: 'lp5-3',
    grade: 5,
    subject: 'portugues',
    bnccCode: 'EF05LP01',
    topic: 'Ortografia: Uso de S, SS, Ç e X',
    prompt: 'Qual alternativa apresenta TODAS as palavras grafadas corretamente?',
    options: [
      'Atenção, passeio, excelente',
      'Atensão, paceio, escelente',
      'Atenção, paceio, excelente',
      'Atensão, passeio, escelente',
    ],
    correctIndex: 0,
    hint: 'Lembre de "passar" (SS) e "excelente" (XC).',
    explanation: '"Atenção" (ç), "passeio" (ss) e "excelente" (xc) estão grafadas conforme a norma padrão.',
  },
  {
    id: 'lp5-4',
    grade: 5,
    subject: 'portugues',
    bnccCode: 'EF05LP03',
    topic: 'Acentuação de Palavras',
    prompt: 'Qual palavra abaixo NÃO é acentuada pela mesma regra de "LÂMPADA"?',
    options: ['MÁGICO', 'PÚBLICO', 'RELÂMPAGO', 'CAFÉ'],
    correctIndex: 3,
    hint: 'LÂM-PA-DA é proparoxítona. Encontre a palavra cuja sílaba forte é a última.',
    explanation: 'Lâmpada, mágico, público e relâmpago são proparoxítonas; "CAFÉ" é oxítona.',
  },
  {
    id: 'ma5-1',
    grade: 5,
    subject: 'matematica',
    bnccCode: 'EF05MA06',
    topic: 'Porcentagem no Cotidiano',
    prompt: 'O trenó leva 200 presentes e 25% deles são livros de aventura. Quantos livros há no trenó?',
    options: ['25 livros', '50 livros', '75 livros', '40 livros'],
    correctIndex: 1,
    hint: '25% representa a quarta parte (dividir por 4).',
    explanation: '25% equivale a 1/4. Um quarto de 200 é 200 ÷ 4 = 50 livros.',
  },
  {
    id: 'ma5-2',
    grade: 5,
    subject: 'matematica',
    bnccCode: 'EF05MA03',
    topic: 'Frações Equivalentes',
    prompt: 'Qual fração é equivalente a 2/3?',
    options: ['4/5', '6/9', '3/6', '4/9'],
    correctIndex: 1,
    hint: 'Multiplique o número de cima e o de baixo de 2/3 pelo mesmo valor (por exemplo, por 3).',
    explanation: 'Multiplicando numerador e denominador de 2/3 por 3, obtemos 6/9.',
  },
  {
    id: 'ma5-3',
    grade: 5,
    subject: 'matematica',
    bnccCode: 'EF05MA20',
    topic: 'Área de Retângulos',
    prompt: 'Uma faixa natalina retangular na Av. Tancredo Neves mede 12 m de largura por 3 m de altura. Qual sua área?',
    options: ['15 m²', '30 m²', '36 m²', '24 m²'],
    correctIndex: 2,
    hint: 'Para calcular a área de um retângulo, multiplicamos largura × altura.',
    explanation: 'A área do retângulo é base × altura: 12 × 3 = 36 m².',
  },

  // ======================== 6º ANO ========================
  {
    id: 'lp6-1',
    grade: 6,
    subject: 'portugues',
    bnccCode: 'EF06LP06',
    topic: 'Sujeito e Predicado',
    prompt: 'Na oração "Os moradores de Itaúba aplaudiram o trenó iluminado", qual é o núcleo do sujeito?',
    options: ['Itaúba', 'Moradores', 'Trenó', 'Aplaudiram'],
    correctIndex: 1,
    hint: 'Pergunte ao verbo: "Quem aplaudiu?" Depois ache a palavra principal dessa resposta.',
    explanation: 'Quem praticou a ação foram "os moradores de Itaúba"; a palavra principal (núcleo) é "moradores".',
  },
  {
    id: 'lp6-2',
    grade: 6,
    subject: 'portugues',
    bnccCode: 'EF06LP04',
    topic: 'Classes Gramaticais: Advérbios',
    prompt: 'Em "O trenó deslizou rapidamente pela avenida", a palavra "rapidamente" é um advérbio de:',
    options: ['Tempo', 'Lugar', 'Modo', 'Intensidade'],
    correctIndex: 2,
    hint: 'Ela responde à pergunta: "COMO o trenó deslizou?"',
    explanation: '"Rapidamente" indica a maneira (modo) como o trenó deslizou.',
  },
  {
    id: 'lp6-3',
    grade: 6,
    subject: 'portugues',
    bnccCode: 'EF06LP11',
    topic: 'Uso dos Porquês',
    prompt: 'Qual forma completa corretamente: "________ nevou em Itaúba nesta noite mágica?"',
    options: ['Porque', 'Por que', 'Porquê', 'Por quê'],
    correctIndex: 1,
    hint: 'No começo de perguntas diretas, usamos duas palavras separadas e sem acento.',
    explanation: 'Em início de perguntas diretas usamos "Por que" (separado e sem acento).',
  },
  {
    id: 'lp6-4',
    grade: 6,
    subject: 'portugues',
    bnccCode: 'EF69LP54',
    topic: 'Figuras de Linguagem',
    prompt: 'Na frase "A neve era um tapete de algodão sobre a praça", temos qual figura de linguagem?',
    options: ['Metáfora', 'Onomatopeia', 'Hipérbole', 'Aliteração'],
    correctIndex: 0,
    hint: 'Há uma comparação implícita entre a neve e um tapete, sem usar a palavra "como".',
    explanation: 'A metáfora faz uma comparação implícita entre a neve e um tapete de algodão.',
  },
  {
    id: 'ma6-1',
    grade: 6,
    subject: 'matematica',
    bnccCode: 'EF06MA03',
    topic: 'Potenciação',
    prompt: 'Qual é o valor de 2⁴ + 3²?',
    options: ['17', '25', '22', '14'],
    correctIndex: 1,
    hint: 'Calcule separado: 2⁴ = 2×2×2×2 e 3² = 3×3, depois some.',
    explanation: '2⁴ = 16 e 3² = 9. Somando: 16 + 9 = 25.',
  },
  {
    id: 'ma6-2',
    grade: 6,
    subject: 'matematica',
    bnccCode: 'EF06MA06',
    topic: 'Múltiplos e Divisores (MMC)',
    prompt: 'Um pisca-pisca acende a cada 4 segundos e outro a cada 6 segundos. Depois de quantos segundos piscam juntos novamente?',
    options: ['10 segundos', '12 segundos', '24 segundos', '8 segundos'],
    correctIndex: 1,
    hint: 'Liste os múltiplos de 4 (4, 8, 12...) e os de 6 (6, 12...) e pegue o menor em comum.',
    explanation: 'O mínimo múltiplo comum (MMC) entre 4 e 6 é 12.',
  },
  {
    id: 'ma6-3',
    grade: 6,
    subject: 'matematica',
    bnccCode: 'EF06MA11',
    topic: 'Operações com Decimais',
    prompt: 'O trenó percorreu 3,45 km na Av. Brasil e mais 2,8 km no Lago Municipal. Qual a distância total?',
    options: ['5,25 km', '6,25 km', '6,15 km', '5,53 km'],
    correctIndex: 1,
    hint: 'Escreva 2,8 como 2,80 e some mantendo vírgula embaixo de vírgula.',
    explanation: 'Alinhando as vírgulas: 3,45 + 2,80 = 6,25 km.',
  },

  // ======================== 7º ANO ========================
  {
    id: 'lp7-1',
    grade: 7,
    subject: 'portugues',
    bnccCode: 'EF07LP06',
    topic: 'Transitividade Verbal',
    prompt: 'Na frase "Papai Noel entregou os presentes", o verbo "entregou" é:',
    options: ['Intransitivo', 'Transitivo direto', 'De ligação', 'Impessoal'],
    correctIndex: 1,
    hint: 'Quem entrega, entrega ALGO — sem precisar de preposição.',
    explanation: 'Quem entrega, entrega algo ("os presentes") sem preposição obrigatória → transitivo direto.',
  },
  {
    id: 'lp7-2',
    grade: 7,
    subject: 'portugues',
    bnccCode: 'EF07LP07',
    topic: 'Sujeito Oculto / Desinencial',
    prompt: 'Em "Coletamos muitos presentes na Avenida Tancredo Neves", o sujeito é:',
    options: ['Simples', 'Composto', 'Oculto (Desinencial)', 'Inexistente'],
    correctIndex: 2,
    hint: 'O pronome "Nós" não aparece escrito, mas a terminação "-mos" entrega quem é.',
    explanation: 'Pela terminação do verbo "coletamos", identificamos o sujeito oculto "Nós".',
  },
  {
    id: 'lp7-3',
    grade: 7,
    subject: 'portugues',
    bnccCode: 'EF07LP10',
    topic: 'Uso de "Mas" e "Mais"',
    prompt: 'Complete corretamente: "O trenó está cada vez _____ veloz, _____ precisa desviar do gelo."',
    options: ['mas / mais', 'mais / mas', 'mais / mais', 'mas / mas'],
    correctIndex: 1,
    hint: 'Onde couber "porém", use MAS; onde indicar intensidade/quantidade, use MAIS.',
    explanation: '"Mais" indica intensidade/quantidade; "mas" indica oposição (equivalente a porém).',
  },
  {
    id: 'lp7-4',
    grade: 7,
    subject: 'portugues',
    bnccCode: 'EF07LP08',
    topic: 'Adjunto Adnominal e Predicativo',
    prompt: 'Em "A noite em Itaúba parecia encantada", o termo "encantada" funciona como:',
    options: ['Objeto direto', 'Predicativo do sujeito', 'Vocativo', 'Sujeito simples'],
    correctIndex: 1,
    hint: '"Parecia" é verbo de ligação unindo o sujeito à sua característica.',
    explanation: '"Parecia" é verbo de ligação e "encantada" caracteriza o sujeito "a noite".',
  },
  {
    id: 'ma7-1',
    grade: 7,
    subject: 'matematica',
    bnccCode: 'EF07MA04',
    topic: 'Números Inteiros (Negativos)',
    prompt: 'A temperatura mágica na pista era de -4 °C e caiu mais 5 °C durante a nevasca. Qual a nova temperatura?',
    options: ['+1 °C', '-1 °C', '-9 °C', '+9 °C'],
    correctIndex: 2,
    hint: 'Se já estava abaixo de zero (-4) e esfriou mais 5 graus, some as distâncias no lado negativo.',
    explanation: '(-4) + (-5) = -9 °C.',
  },
  {
    id: 'ma7-2',
    grade: 7,
    subject: 'matematica',
    bnccCode: 'EF07MA18',
    topic: 'Equação do 1º Grau',
    prompt: 'Resolva a equação do trajeto: 3x + 7 = 28. Qual é o valor de x?',
    options: ['x = 6', 'x = 7', 'x = 9', 'x = 8'],
    correctIndex: 1,
    hint: 'Passe o +7 subtraindo para o outro lado (28 - 7 = 21) e depois divida por 3.',
    explanation: '3x = 28 - 7 → 3x = 21 → x = 21 ÷ 3 = 7.',
  },
  {
    id: 'ma7-3',
    grade: 7,
    subject: 'matematica',
    bnccCode: 'EF07MA17',
    topic: 'Proporcionalidade Direta',
    prompt: 'Se o trenó entrega 15 presentes em 3 minutos, mantendo o mesmo ritmo, quantos entregará em 8 minutos?',
    options: ['35 presentes', '40 presentes', '45 presentes', '30 presentes'],
    correctIndex: 1,
    hint: 'Descubra primeiro quantos presentes são entregues em 1 minuto (15 ÷ 3).',
    explanation: '15 ÷ 3 = 5 presentes por minuto. Em 8 minutos: 5 × 8 = 40 presentes.',
  },

  // ======================== 8º ANO ========================
  {
    id: 'lp8-1',
    grade: 8,
    subject: 'portugues',
    bnccCode: 'EF08LP08',
    topic: 'Vozes Verbais',
    prompt: 'A frase "Os presentes foram entregues pelo Papai Noel" está na:',
    options: ['Voz ativa', 'Voz passiva analítica', 'Voz reflexiva', 'Voz passiva sintética'],
    correctIndex: 1,
    hint: 'O sujeito ("Os presentes") recebe a ação, usando verbo ser + particípio.',
    explanation: 'Com auxiliar "foram" + particípio "entregues" + agente da passiva, temos voz passiva analítica.',
  },
  {
    id: 'lp8-2',
    grade: 8,
    subject: 'portugues',
    bnccCode: 'EF08LP07',
    topic: 'Complemento Nominal vs Objeto Indireto',
    prompt: 'Na frase "Os estudantes têm orgulho de Itaúba", o termo "de Itaúba" completa um substantivo. Ele é:',
    options: ['Objeto direto', 'Complemento nominal', 'Adjunto adverbial', 'Aposto'],
    correctIndex: 1,
    hint: 'Termos preposicionados que completam nomes (substantivos/adjetivos) são complementos nominais.',
    explanation: '"De Itaúba" completa o sentido do substantivo abstrato "orgulho", sendo complemento nominal.',
  },
  {
    id: 'lp8-3',
    grade: 8,
    subject: 'portugues',
    bnccCode: 'EF08LP11',
    topic: 'Orações Coordenadas',
    prompt: 'Em "O trenó ganhou turbo, portanto cruzou a ponte rapidamente", a oração destacada é coordenada:',
    options: ['Adversativa', 'Alternativa', 'Conclusiva', 'Aditiva'],
    correctIndex: 2,
    hint: '"Portanto" equivale a "logo" ou "por isso", fechando uma consequência lógica.',
    explanation: '"Portanto" introduz uma conclusão decorrente da primeira oração.',
  },
  {
    id: 'lp8-4',
    grade: 8,
    subject: 'portugues',
    bnccCode: 'EF08LP04',
    topic: 'Concordância Verbal',
    prompt: 'Assinale a alternativa em que a concordância verbal está CORRETA:',
    options: [
      'Fazem dois anos que nevou aqui.',
      'Houveram muitos presentes na praça.',
      'Faz dois anos que a festa cresceu.',
      'Existe muitas luzes na avenida.',
    ],
    correctIndex: 2,
    hint: 'Os verbos "fazer" (tempo) e "haver" (existir) são impessoais e ficam sempre no singular.',
    explanation: 'O verbo "fazer" indicando tempo decorrido é impessoal e permanece na 3ª pessoa do singular ("Faz").',
  },
  {
    id: 'ma8-1',
    grade: 8,
    subject: 'matematica',
    bnccCode: 'EF08MA06',
    topic: 'Valor Numérico de Expressão Algébrica',
    prompt: 'Qual o valor numérico da expressão 2x² - 3x + 5 para x = 3?',
    options: ['14', '16', '12', '20'],
    correctIndex: 0,
    hint: 'Substitua x por 3 e resolva a potência primeiro: 3² = 9.',
    explanation: '2·(3²) - 3·3 + 5 = 2·9 - 9 + 5 = 18 - 9 + 5 = 14.',
  },
  {
    id: 'ma8-2',
    grade: 8,
    subject: 'matematica',
    bnccCode: 'EF08MA04',
    topic: 'Desconto Percentual',
    prompt: 'Uma turbina custava 200 estrelas e recebeu 15% de desconto natalino. Qual o novo preço?',
    options: ['185 estrelas', '170 estrelas', '165 estrelas', '175 estrelas'],
    correctIndex: 1,
    hint: '10% de 200 é 20; 5% é 10. Juntos somam 30 estrelas de desconto.',
    explanation: '15% de 200 = 30. Logo, 200 - 30 = 170 estrelas.',
  },
  {
    id: 'ma8-3',
    grade: 8,
    subject: 'matematica',
    bnccCode: 'EF08MA15',
    topic: 'Ângulos Internos de Polígonos',
    prompt: 'Qual é a soma dos ângulos internos de qualquer triângulo?',
    options: ['90°', '180°', '270°', '360°'],
    correctIndex: 1,
    hint: 'Pense em um ângulo raso (meia volta).',
    explanation: 'Em todo triângulo euclidiano, a soma dos ângulos internos é exatamente 180°.',
  },

  // ======================== 9º ANO ========================
  {
    id: 'lp9-1',
    grade: 9,
    subject: 'portugues',
    bnccCode: 'EF09LP08',
    topic: 'Orações Subordinadas Adverbiais',
    prompt: 'Em "Embora estivesse nevando forte, o trenó cumpriu toda a rota em Itaúba", a oração com "Embora" é:',
    options: ['Causal', 'Concessiva', 'Condicional', 'Temporal'],
    correctIndex: 1,
    hint: '"Embora" admite um obstáculo que não impede a realização da ação principal.',
    explanation: '"Embora" introduz um fato contrário que não impede a ação principal: oração subordinada adverbial concessiva.',
  },
  {
    id: 'lp9-2',
    grade: 9,
    subject: 'portugues',
    bnccCode: 'EF09LP04',
    topic: 'Crase',
    prompt: 'Em qual frase o emprego da crase está CORRETO?',
    options: [
      'O trenó chegou à Itaúba cedo.',
      'Entregamos presentes à todas as crianças.',
      'À noite, as luzes da praça acendem.',
      'Ele foi à pé até o lago.',
    ],
    correctIndex: 2,
    hint: 'Não usamos crase antes de palavra masculina ("pé") nem de pronome indefinido ("todas").',
    explanation: 'Locuções adverbiais femininas de tempo ("à noite") levam crase obrigatória.',
  },
  {
    id: 'lp9-3',
    grade: 9,
    subject: 'portugues',
    bnccCode: 'EF09LP07',
    topic: 'Regência Verbal',
    prompt: 'De acordo com a norma padrão, qual frase usa o verbo "assistir" (no sentido de ver) corretamente?',
    options: [
      'Assistimos o desfile de Natal.',
      'Assistimos ao desfile de Natal.',
      'Assistimos no desfile de Natal.',
      'Assistimos pelo desfile de Natal.',
    ],
    correctIndex: 1,
    hint: 'Na norma culta, quem assiste (vê) assiste A alguma coisa.',
    explanation: 'No sentido de presenciar/ver, "assistir" é transitivo indireto e exige a preposição "a": assistir ao desfile.',
  },
  {
    id: 'lp9-4',
    grade: 9,
    subject: 'portugues',
    bnccCode: 'EF09LP05',
    topic: 'Orações Subordinadas Adjetivas',
    prompt: 'Qual a diferença de sentido causada pelas vírgulas em: "Os alunos, que estudaram, venceram o desafio"?',
    options: [
      'Restringe apenas a alguns alunos',
      'Explica que todos os alunos estudaram',
      'Indica uma condição futura',
      'Remove o sujeito da oração',
    ],
    correctIndex: 1,
    hint: 'Orações adjetivas separadas por vírgulas são EXPLICATIVAS e generalizam para todo o conjunto.',
    explanation: 'Entre vírgulas, trata-se de oração subordinada adjetiva explicativa, referindo-se à totalidade dos alunos.',
  },
  {
    id: 'ma9-1',
    grade: 9,
    subject: 'matematica',
    bnccCode: 'EF09MA14',
    topic: 'Teorema de Pitágoras',
    prompt: 'Uma rampa de salto do trenó forma um triângulo retângulo de catetos 6 m e 8 m. Qual o comprimento da hipotenusa?',
    options: ['10 m', '12 m', '14 m', '9 m'],
    correctIndex: 0,
    hint: 'Aplique a² = b² + c² → 6² + 8² = 36 + 64.',
    explanation: 'h² = 6² + 8² = 36 + 64 = 100 → h = √100 = 10 metros.',
  },
  {
    id: 'ma9-2',
    grade: 9,
    subject: 'matematica',
    bnccCode: 'EF09MA09',
    topic: 'Equação do 2º Grau',
    prompt: 'Quais são as raízes da equação x² - 5x + 6 = 0?',
    options: ['x = 1 e x = 6', 'x = 2 e x = 3', 'x = -2 e x = -3', 'x = 2 e x = 4'],
    correctIndex: 1,
    hint: 'Procure dois números cuja soma seja 5 e cujo produto seja 6.',
    explanation: 'Soma = 5 e Produto = 6 → as raízes reais são 2 e 3.',
  },
  {
    id: 'ma9-3',
    grade: 9,
    subject: 'matematica',
    bnccCode: 'EF09MA06',
    topic: 'Função Afim',
    prompt: 'A pontuação bônus segue a função f(x) = 4x + 20. Para x = 15 presentes, qual o valor de f(15)?',
    options: ['60', '75', '80', '85'],
    correctIndex: 2,
    hint: 'Troque x por 15: primeiro multiplique 4 × 15 e depois some 20.',
    explanation: 'f(15) = 4 · 15 + 20 = 60 + 20 = 80.',
  },
];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildNumericOptions(answer: number, offsets: number[], suffix = ''): {
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
} {
  const unique = new Set<number>([answer]);
  for (const off of offsets) {
    if (unique.size >= 4) break;
    const candidate = answer + off;
    if (candidate !== answer) unique.add(candidate);
  }
  let bump = 1;
  while (unique.size < 4) {
    unique.add(answer + bump++);
  }
  const arr = Array.from(unique).slice(0, 4);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  const correctIndex = arr.indexOf(answer) as 0 | 1 | 2 | 3;
  return {
    options: arr.map((n) => `${n}${suffix}`) as [string, string, string, string],
    correctIndex,
  };
}

function generateDynamicMathQuestion(grade: GradeLevel): BnccQuestion {
  const uid = `dyn-ma${grade}-${Date.now()}-${randInt(10, 99)}`;

  if (grade === 1) {
    const a = randInt(3, 10);
    const b = randInt(2, 9);
    const ans = a + b;
    const { options, correctIndex } = buildNumericOptions(ans, [-2, -1, 1, 2, 3]);
    return {
      id: uid,
      grade,
      subject: 'matematica',
      bnccCode: 'EF01MA06',
      topic: 'Adição na Reta Numérica',
      prompt: `Você pegou ${a} presentes e depois mais ${b} presentes na neve de Itaúba. Quantos juntou?`,
      options,
      correctIndex,
      hint: `Comece contando a partir de ${a} e some mais ${b}.`,
      explanation: `${a} + ${b} = ${ans} presentes.`,
    };
  }

  if (grade === 2) {
    const a = randInt(14, 48);
    const b = randInt(11, 35);
    const ans = a + b;
    const { options, correctIndex } = buildNumericOptions(ans, [-10, -2, 2, 10, 5]);
    return {
      id: uid,
      grade,
      subject: 'matematica',
      bnccCode: 'EF02MA05',
      topic: 'Adição de Dezenas e Unidades',
      prompt: `Em Itaúba, o trenó passou por ${a} casas iluminadas e depois mais ${b}. Qual o total?`,
      options,
      correctIndex,
      hint: `Some as dezenas primeiro e depois adicione as unidades de ${a} e ${b}.`,
      explanation: `${a} + ${b} = ${ans} casas iluminadas.`,
    };
  }

  if (grade === 3) {
    const a = randInt(3, 9);
    const b = randInt(4, 9);
    const ans = a * b;
    const { options, correctIndex } = buildNumericOptions(ans, [-a, a, -b, b, 3]);
    return {
      id: uid,
      grade,
      subject: 'matematica',
      bnccCode: 'EF03MA07',
      topic: 'Tabuada e Multiplicação',
      prompt: `Cada caixa tem ${a} enfeites de Natal. Quantos enfeites há em ${b} caixas iguais?`,
      options,
      correctIndex,
      hint: `Use a tabuada do ${a}: multiplique ${a} × ${b}.`,
      explanation: `${a} × ${b} = ${ans} enfeites.`,
    };
  }

  if (grade === 4) {
    const divisor = randInt(4, 9);
    const quotient = randInt(7, 16);
    const dividend = divisor * quotient;
    const { options, correctIndex } = buildNumericOptions(quotient, [-2, -1, 1, 2, 3]);
    return {
      id: uid,
      grade,
      subject: 'matematica',
      bnccCode: 'EF04MA07',
      topic: 'Divisão Exata',
      prompt: `Papai Noel dividiu ${dividend} doces igualmente em ${divisor} sacolas. Quantos doces ficaram em cada sacola?`,
      options,
      correctIndex,
      hint: `Que número multiplicado por ${divisor} resulta em ${dividend}?`,
      explanation: `${dividend} ÷ ${divisor} = ${quotient} doces por sacola.`,
    };
  }

  if (grade === 5) {
    const percents = [10, 20, 25, 50];
    const p = percents[randInt(0, percents.length - 1)];
    const base = randInt(2, 8) * 40;
    const ans = Math.round((base * p) / 100);
    const { options, correctIndex } = buildNumericOptions(ans, [-10, -5, 10, 15, 20]);
    return {
      id: uid,
      grade,
      subject: 'matematica',
      bnccCode: 'EF05MA06',
      topic: 'Porcentagem Aplicada',
      prompt: `Quanto é ${p}% de ${base} estrelas natalinas?`,
      options,
      correctIndex,
      hint: `Multiplique ${p} por ${base} e divida o resultado por 100.`,
      explanation: `${p}% de ${base} = (${p} × ${base}) ÷ 100 = ${ans}.`,
    };
  }

  if (grade === 6) {
    const base = randInt(2, 5);
    const exp = base <= 3 ? randInt(2, 4) : 2;
    const extra = randInt(4, 15);
    const ans = Math.pow(base, exp) + extra;
    const { options, correctIndex } = buildNumericOptions(ans, [-4, -2, 2, 5, 8]);
    return {
      id: uid,
      grade,
      subject: 'matematica',
      bnccCode: 'EF06MA03',
      topic: 'Potenciação e Expressões',
      prompt: `Calcule o valor da expressão: ${base}^${exp} + ${extra}`,
      options,
      correctIndex,
      hint: `Resolva a potência ${base}^${exp} primeiro e só depois some ${extra}.`,
      explanation: `${base}^${exp} = ${Math.pow(base, exp)}. Somando ${extra}, temos ${ans}.`,
    };
  }

  if (grade === 7) {
    const x = randInt(3, 12);
    const a = randInt(2, 6);
    const b = randInt(4, 18);
    const c = a * x + b;
    const { options, correctIndex } = buildNumericOptions(x, [-2, -1, 1, 2, 3]);
    return {
      id: uid,
      grade,
      subject: 'matematica',
      bnccCode: 'EF07MA18',
      topic: 'Equação Polinomial do 1º Grau',
      prompt: `Determine o valor de x na equação: ${a}x + ${b} = ${c}`,
      options,
      correctIndex,
      hint: `Subtraia ${b} de ${c} e divida o resultado por ${a}.`,
      explanation: `${a}x = ${c} - ${b} = ${a * x} → x = ${x}.`,
    };
  }

  if (grade === 8) {
    const x = randInt(2, 6);
    const a = randInt(2, 4);
    const b = randInt(1, 5);
    const ans = a * x * x - b * x;
    const { options, correctIndex } = buildNumericOptions(ans, [-4, -2, 2, 4, 6]);
    return {
      id: uid,
      grade,
      subject: 'matematica',
      bnccCode: 'EF08MA06',
      topic: 'Expressões Algébricas',
      prompt: `Para x = ${x}, qual é o valor numérico de ${a}x² - ${b}x?`,
      options,
      correctIndex,
      hint: `Calcule ${x}² = ${x * x}, multiplique por ${a} e subtraia ${b * x}.`,
      explanation: `${a}·(${x}²) - ${b}·${x} = ${a * x * x} - ${b * x} = ${ans}.`,
    };
  }

  const a = randInt(2, 7);
  const b = randInt(5, 25);
  const x = randInt(4, 12);
  const ans = a * x + b;
  const { options, correctIndex } = buildNumericOptions(ans, [-a, a, -5, 5, 10]);
  return {
    id: uid,
    grade: 9,
    subject: 'matematica',
    bnccCode: 'EF09MA06',
    topic: 'Função do 1º Grau (Afim)',
    prompt: `Dada a função f(x) = ${a}x + ${b}, qual é o valor de f(${x})?`,
    options,
    correctIndex,
    hint: `Multiplique ${a} por ${x} e depois adicione ${b}.`,
    explanation: `f(${x}) = ${a}·${x} + ${b} = ${a * x} + ${b} = ${ans}.`,
  };
}

export function pickNextBnccQuestion(
  grade: GradeLevel,
  filter: SubjectFilter,
  recentIds: string[],
): BnccQuestion {
  const chosenSubject: SubjectType =
    filter === 'misto' ? (Math.random() < 0.5 ? 'portugues' : 'matematica') : filter;

  const pool = CURATED_QUESTIONS.filter(
    (q) => q.grade === grade && q.subject === chosenSubject,
  );
  const unseen = pool.filter((q) => !recentIds.includes(q.id));

  if (chosenSubject === 'matematica' && (unseen.length === 0 || Math.random() < 0.4)) {
    return generateDynamicMathQuestion(grade);
  }

  const candidates = unseen.length > 0 ? unseen : pool;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  return chosen ?? generateDynamicMathQuestion(grade);
}
