import { DailyDevotional } from '../types';

export const TODAY_DEVOTIONAL: DailyDevotional = {
  id: 'dev-today-homem',
  date: new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
  title: 'A Firmeza Varonil e a Renovação do Caráter',
  theme: 'Liderança Espiritual & Integridade Masculina',
  keyVerse: {
    reference: '1 Coríntios 16:13',
    text: 'Vigiai, estai firmes na fé; portai-vos varonilmente, e fortalecei-vos. Todas as vossas coisas sejam feitas com amor.'
  },
  passageText: '1 Coríntios 16:13-14',
  teaching: `No epicentro de uma sociedade marcada pelo relativismo, pela distração moral e pelo abandono das responsabilidades, o apóstolo Paulo dirige uma ordem direta e ressonante aos homens de fé: "Vigiai, estai firmes na fé; portai-vos varonilmente, e fortalecei-vos." Este versículo não é um mero slogan poético, mas uma ordem militar e espiritual para o caráter cristão masculino.

A verdadeira masculinidade bíblica não se define pela força bruta, pela dominação egoísta ou pela busca desordenada de status material. Pelo contrário, a varonilidade segundo o coração de Deus é marcada pelo domínio próprio, pela responsabilidade de proteger a família, pela fidelidade incondicional aos compromissos e pela disposição de servir em sacrifício, a exemplo de Jesus Cristo.

Estar "vigilante" exige do homem uma guarda constante sobre seus pensamentos, olhos e passos diários. Significa não sucumbir ao comodismo passivo, nem se conformar com as pressões da cultura. Fortalecer-se no Senhor envolve nutrir uma vida de oração inabalável e meditação diária nas Escrituras, tornando-se uma rocha de integridade em seu lar, ambiente de trabalho e comunidade.

Finalmente, Paulo sela este comando imperativo com a chave de abóbada da masculinidade cristã: "Todas as vossas coisas sejam feitas com amor." A coragem sem amor torna-se dureza; a força sem compaixão torna-se tirania. O verdadeiro homem de Deus combina a firmeza de um leão no combate ao mal com a mansidão de um pastor no cuidado com os seus.`,
  reflectionPoints: [
    'Em quais áreas da sua vida diária (trabalho, família, vida pessoal) você tem sido tentado a baixar a guarda e ceder ao comodismo?',
    'Como você pode exercer uma liderança servidora e respeitosa em seu lar e com aqueles sob sua responsabilidade?',
    'Sua força e firmeza têm sido temperadas com a compaixão e o amor intencional de Cristo?'
  ],
  practicalApplication: 'Assuma hoje a responsabilidade por uma tarefa ou decisão que você vinha adiando. Reúna sua família ou tire um momento a sós no início do dia para orar com autoridade, entrega e gratidão.',
  prayer: 'Senhor Deus dos Exércitos, Pai de Glória e Justiça, peço que forjes no meu peito um caráter íntegro e inabalável. Dá-me vigilância espiritual contra as tentações do mundo e sabedoria para liderar minha vida, família e trabalho segundo os teus santos princípios. Que a minha força esteja alicerçada em Ti e que todas as minhas ações sejam guiadas pelo teu amor. Em nome de Jesus Cristo, amém.'
};

export const CATEGORY_DEVOTIONALS: Record<string, DailyDevotional> = {
  ansiedade: {
    id: 'dev-ansiedade-homem',
    date: 'Estudo de Princípios',
    title: 'Domínio Próprio e Paz sob Pressão',
    theme: 'Coragem & Saúde Mental Masculina',
    keyVerse: {
      reference: 'Filipenses 4:6-7',
      text: 'Não estejais inquietos por coisa alguma; antes as vossas petições sejam em tudo conhecidas diante de Deus pela oração e súplica, com ação de graças. E a paz de Deus, que excede todo o entendimento, guardará os vossos corações e os vossos pensamentos em Cristo Jesus.'
    },
    teaching: `O homem moderno frequentemente carrega o peso invisível de expectativas avassaladoras: prover com abundância, performar no trabalho, tomar decisões sob incerteza e manter a calma perante crises financeiras ou familiares. Muitos homens absorvem esse estresse em silêncio, o que gera ansiedade, esgotamento mental e isolamento.

O ensino do apóstolo Paulo em Filipenses 4 é um manual de resiliência espiritual. Trocar a inquietação estéril pela oração estratégica é a demonstração mais alta de sabedoria. Quando o homem apresenta suas batalhas a Deus com ações de graças, ele reconhece que não é o senhor absoluto do universo, mas um servo sob a proteção do Onipotente.

A paz de Deus atua como uma sentinela armada ("guardará os vossos corações e pensamentos"). Não é uma paz passiva, mas a certeza inabalável de que o General de nossas vidas está no comando da batalha.`,
    reflectionPoints: [
      'Que fardos e incertezas você tem tentado carregar sozinho sem apresentar a Deus?',
      'Como a prática da gratidão diária altera a sua perspectiva diante dos problemas cotidianos?'
    ],
    practicalApplication: 'Identifique sua maior preocupação atual. Escreva-a em um papel e faça uma oração declarando sua confiança na providência de Deus.',
    prayer: 'Pai celestial, entrego diante de Ti as minhas ansiedades e o peso das responsabilidades. Guarda a minha mente contra o medo do futuro e preenche meu coração com a tua paz inabalável. Amém.'
  },
  coragem: {
    id: 'dev-coragem-homem',
    date: 'Estudo de Princípios',
    title: 'A Ordem de Ser Forte e Corajoso',
    theme: 'Liderança & Propósito Divino',
    keyVerse: {
      reference: 'Josué 1:9',
      text: 'Não te mandei eu? Sê forte e corajoso; não temas, nem te espantes; porque o Senhor teu Deus é contigo, por onde quer que andares.'
    },
    teaching: `Quando Josué assumiu a liderança de Israel após a morte de Moisés, ele enfrentava um desafio gigantesco: guiar uma nação inteira para conquistar uma terra fortificada com gigantes e cidades muradas. Deus não prometeu a Josué uma jornada sem combates, mas prometeu a sua presença contínua.

A ordem "Sê forte e corajoso" é repetida enfaticamente porque a coragem não é a ausência do medo, mas a decisão de marchar em obediência à Palavra de Deus mesmo na presença do risco. O homem de valor não foge das batalhas morais, espirituais e profissionais do seu tempo; ele avança com fé.`,
    reflectionPoints: [
      'Qual "terra prometida" ou desafio de fé Deus está chamando você para enfrentar hoje?',
      'Como a promessa da presença de Deus transforma a sua atitude perante a incerteza?'
    ],
    practicalApplication: 'Enfrente hoje um desafio de liderança ou conversa difícil que você vinha evitando, confiando na sabedoria divina.',
    prayer: 'Senhor meu Deus, tu és a minha rocha e fortaleza. Capacita-me com a coragem de Josué para não recuar diante das dificuldades. Que a tua presença guie cada um dos meus passos. Amém.'
  },
  guerra_espiritual: {
    id: 'dev-guerra-homem',
    date: 'Estudo de Princípios',
    title: 'A Armadura do Guerreiro Cristão',
    theme: 'Proteção Espiritual & Integridade',
    keyVerse: {
      reference: 'Efésios 6:10-11',
      text: 'No demais, irmãos meus, fortalecei-vos no Senhor e na força do seu poder. Revesti-vos de toda a armadura de Deus, para que possais estar firmes contra as astutas ciladas do diabo.'
    },
    teaching: `A vida cristã é um campo de batalha espiritual diário. O inimigo tenta arruinar a integridade do homem através do orgulho, do materialismo, da pornografia, da ira e do desânimo. Para resistir e triunfar, o homem precisa estar totalmente equipado com a armadura de Deus: a verdade, a justiça, o evangelho da paz, a fé, a salvação e a Espada do Espírito, que é a Palavra de Deus.`,
    reflectionPoints: [
      'Qual peça da armadura de Deus você precisa vestir com mais diligência hoje?',
      'Você tem usado a Oração e a Bíblia como suas armas diárias de vitória?'
    ],
    practicalApplication: 'Substitua 15 minutos de distração nas redes sociais por leitura atenta da Bíblia e intercessão pela sua família.',
    prayer: 'Senhor Deus, revisto-me hoje de toda a tua armadura. Guarda os meus olhos, a minha mente e meu coração. Dá-me vitória na batalha espiritual e firmeza para honrar o teu nome. Amém.'
  },
  sabedoria: {
    id: 'dev-sabedoria-homem',
    date: 'Estudo de Princípios',
    title: 'Andando nos Caminhos da Sabedoria',
    theme: 'Trabalho, Decisões & Integridade',
    keyVerse: {
      reference: 'Provérbios 3:5-6',
      text: 'Confia no Senhor de todo o teu coração, e não te estribes no teu próprio entendimento. Reconhece-o em todos os teus caminhos, e ele endireitará as tuas veredas.'
    },
    teaching: `O orgulho masculino comumente induz o homem a confiar exclusivamente em sua própria força, intelecto ou capacidade de articulação. Contudo, a verdadeira sabedoria começa com a humildade de consultar a Deus em todas as decisões — sejam financeiras, profissionais ou familiares. Reconhecer a Deus em todos os caminhos garante veredas retas e abençoadas.`,
    reflectionPoints: [
      'Em quais decisões recentes você buscou o conselho de Deus antes de agir?',
      'Como você pode demonstrar integridade absoluta em seu ambiente de trabalho?'
    ],
    practicalApplication: 'Antes de tomar qualquer decisão importante hoje, pare e peça a orientação do Espírito Santo em oração.',
    prayer: 'Senhor, perdoa o meu orgulho e autossuficiência. Ensina-me a confiar de todo coração na tua direção e a buscar a tua sabedoria diária. Amém.'
  },
  fraternidade: {
    id: 'dev-fraternidade-homem',
    date: 'Estudo de Princípios',
    title: 'O Afiar Mútuo entre Homens de Fé',
    theme: 'Fraternidade & Responsabilidade Mútua',
    keyVerse: {
      reference: 'Provérbios 27:17',
      text: 'Como o ferro com o ferro se aguça, assim o homem afia o rosto do seu amigo.'
    },
    teaching: `Homens que caminham sozinhos tornam-se presas fáceis para as armadilhas da vida. De acordo com o modelo bíblico, o crescimento espiritual exige comunhão honesta com outros homens de fé. O ferro afia o ferro através do confronto saudável, do encorajamento mútuo e da prestação de contas sincera.`,
    reflectionPoints: [
      'Você tem irmãos de fé com quem possa compartilhar suas lutas e vitórias reais?',
      'Como você pode encorajar outro homem a permanecer firme em Cristo esta semana?'
    ],
    practicalApplication: 'Envie uma mensagem de fortalecimento e oração para um amigo ou irmão da igreja hoje.',
    prayer: 'Senhor, dá-me sabedoria para cultivar amizades leais e abençoadas. Que eu possa apoiar e afiar meus irmãos na fé para a tua glória. Amém.'
  }
};
