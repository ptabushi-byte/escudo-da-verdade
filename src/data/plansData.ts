import { ReadingPlan } from '../types';

export const READING_PLANS: ReadingPlan[] = [
  {
    id: 'prov-31',
    title: 'Provérbios & Sabedoria em 31 Dias',
    description: 'Um capítulo de Provérbios por dia para adquirir sabedoria prática no trabalho, família, finanças e tomada de decisões.',
    category: 'Sabedoria',
    durationDays: 31,
    iconName: 'BookOpenCheck',
    color: 'amber',
    days: Array.from({ length: 31 }, (_, i) => ({
      dayNumber: i + 1,
      title: `Dia ${i + 1}: Provérbios Capítulo ${i + 1}`,
      passages: [`Provérbios ${i + 1}`],
      completed: i === 0, // Day 1 completed by default for easy demo
      completedAt: i === 0 ? new Date().toISOString() : undefined
    }))
  },
  {
    id: 'nt-90',
    title: 'Novo Testamento em 90 Dias',
    description: 'Acompanhe a trajetória de Jesus e o surgimento da Igreja em um plano equilibrado de 90 dias.',
    category: 'Novo Testamento',
    durationDays: 90,
    iconName: 'Flame',
    color: 'emerald',
    days: [
      { dayNumber: 1, title: 'Dia 1: O Nascimento do Salvador', passages: ['Mateus 1', 'Mateus 2'], completed: true, completedAt: new Date().toISOString() },
      { dayNumber: 2, title: 'Dia 2: O Sermão do Monte (Parte I)', passages: ['Mateus 3', 'Mateus 4', 'Mateus 5'], completed: false },
      { dayNumber: 3, title: 'Dia 3: O Sermão do Monte (Parte II)', passages: ['Mateus 6', 'Mateus 7'], completed: false },
      { dayNumber: 4, title: 'Dia 4: Milagres e Autoridade', passages: ['Mateus 8', 'Mateus 9'], completed: false },
      { dayNumber: 5, title: 'Dia 5: O Envio dos Doze', passages: ['Mateus 10', 'Mateus 11'], completed: false },
      { dayNumber: 6, title: 'Dia 6: O Senhor do Sábado e Parábolas', passages: ['Mateus 12', 'Mateus 13'], completed: false },
      { dayNumber: 7, title: 'Dia 7: Caminhando sobre as Águas', passages: ['Mateus 14', 'Mateus 15'], completed: false },
      { dayNumber: 8, title: 'Dia 8: A Transfiguração', passages: ['Mateus 16', 'Mateus 17'], completed: false },
      { dayNumber: 9, title: 'Dia 9: Humildade e Perdão', passages: ['Mateus 18', 'Mateus 19'], completed: false },
      { dayNumber: 10, title: 'Dia 10: Entratada Triunfal em Jerusalém', passages: ['Mateus 20', 'Mateus 21'], completed: false },
      ...Array.from({ length: 80 }, (_, i) => ({
        dayNumber: i + 11,
        title: `Dia ${i + 11}: Leitura do Novo Testamento`,
        passages: [i % 2 === 0 ? `Marcos ${(i % 16) + 1}` : `Lucas ${(i % 24) + 1}`],
        completed: false
      }))
    ]
  },
  {
    id: 'salmos-oracao',
    title: 'Salmos & Vida de Oração em 30 Dias',
    description: 'Encontre consolo, força mental e motivação em oração diária através dos Salmos de David e Asafe.',
    category: 'Devocional',
    durationDays: 30,
    iconName: 'HeartHandshake',
    color: 'rose',
    days: [
      { dayNumber: 1, title: 'Dia 1: A Árvore Junto ao Ribeiro', passages: ['Salmos 1', 'Salmos 2'], completed: false },
      { dayNumber: 2, title: 'Dia 2: O Senhor é o Meu Pastor', passages: ['Salmos 23', 'Salmos 24'], completed: false },
      { dayNumber: 3, title: 'Dia 3: O Esconderijo do Altíssimo', passages: ['Salmos 91', 'Salmos 92'], completed: false },
      { dayNumber: 4, title: 'Dia 4: Gratidão e Louvor', passages: ['Salmos 100', 'Salmos 103'], completed: false },
      { dayNumber: 5, title: 'Dia 5: O Socorro que Vem do Alto', passages: ['Salmos 121', 'Salmos 122'], completed: false },
      ...Array.from({ length: 25 }, (_, i) => ({
        dayNumber: i + 6,
        title: `Dia ${i + 6}: Salmos de Louvor e Refúgio`,
        passages: [`Salmos ${(i * 4) + 10}`, `Salmos ${(i * 4) + 11}`],
        completed: false
      }))
    ]
  },
  {
    id: 'biblia-1ano',
    title: 'Jornada Bíblica Anual (365 Dias)',
    description: 'Cronograma completo para ler toda a Bíblia de Gênesis a Apocalipse em um ano com 15 minutos diários.',
    category: 'Bíblia Completa',
    durationDays: 365,
    iconName: 'Calendar',
    color: 'indigo',
    days: [
      { dayNumber: 1, title: 'Dia 1: A Criação e a Origem', passages: ['Gênesis 1-3', 'Salmos 1', 'Mateus 1'], completed: false },
      { dayNumber: 2, title: 'Dia 2: A Queda e a Promessa', passages: ['Gênesis 4-6', 'Salmos 2', 'Mateus 2'], completed: false },
      { dayNumber: 3, title: 'Dia 3: O Dilúvio e a Aliança', passages: ['Gênesis 7-9', 'Salmos 3', 'Mateus 3'], completed: false },
      ...Array.from({ length: 362 }, (_, i) => ({
        dayNumber: i + 4,
        title: `Dia ${i + 4}: Leitura Diária Cronológica`,
        passages: [`Gênesis ${i + 10}`, `Salmos ${i + 4}`],
        completed: false
      }))
    ]
  }
];
