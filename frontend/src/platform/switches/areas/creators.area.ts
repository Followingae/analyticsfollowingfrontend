import { area } from '../rules'

export const creators = area('creators', 'console', {
  ready: false,
  screens: [
    ['/creators', 'creators/all', 'index'],
    ['/creators/to-price', 'creators/to-price', 'decide', { fallback: '/influencers/review' }],
    ['/creators/add', 'creators/add', 'create', { frame: 'focus', fallback: '/influencers/add' }],
    ['/creators/duplicates', 'creators/duplicates', 'decide', { fallback: '/influencers' }],
    ['/creators/:id', 'creators/record', 'record', { fallback: '/influencers?id=:id' }],
    ['/lists', 'creators/lists', 'index'],
    ['/areas', 'creators/client-lists', 'index'],
    ['/areas/:areaId', 'creators/client-list', 'workspace', { frame: 'focus' }],
    ['/areas/job/:id', 'creators/client-list-job', 'document', { fallback: '/jobs/:id' }],
    ['/coverage', 'creators/coverage', 'report'],
    ['/fa/reliability', 'creators/reliability', 'report'],
    ['/negotiations', 'creators/rates', 'chase'],
    ['/scout', 'creators/scout', 'board'],
  ],
  forwards: [
    ['/influencers', '/creators'],
    ['/influencers/analyzed', '/creators?view=analysed'],
    ['/influencers/review', '/creators/to-price'],
    ['/influencers/add', '/creators/add'],
    ['/fa/members', '/creators?view=on-app'],
    ['/jobs', '/areas'],
    ['/jobs/:id', '/areas/job/:id'],
    ['/sourcing/:id', '/areas/:id', { always: true }],
  ],
})
