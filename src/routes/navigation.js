export const navigation = [
  { label: 'Central Acadêmica', path: '/central-academica', icon: 'grid' },
  { label: 'Minha Conta', path: '/minha-conta', icon: 'user' },
  { label: 'Cadastro de Estudantes', path: '/estudantes', icon: 'users' },
  {
    label: 'Gestão de Turmas',
    path: '/turmas',
    icon: 'classes',
    directorOnly: true,
  },
  { label: 'Planejamento Avaliativo', path: '/avaliacoes', icon: 'book' },
  { label: 'Diário de Classe', path: '/diario-de-classe', icon: 'chart' },
  {
    label: 'Revisão Acadêmica',
    path: '/revisao-academica',
    icon: 'check',
    directorOnly: true,
  },
  { label: 'Central de Atendimento', path: '/atendimento', icon: 'support' },
]

export const defaultRoute = navigation[0]

export const routeByLabel = (label) =>
  navigation.find((item) => item.label === label)

export const routeByPath = (path) =>
  navigation.find((item) => item.path === path)
