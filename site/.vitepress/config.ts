import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'reactive-fsm',
  description: 'State-based tool gating and tool-call budgets for TypeScript AI agents. MIT-licensed, with a Vercel AI SDK 7 adapter.',
  base: '/reactive-fsm/',
  cleanUrls: true,
  lastUpdated: true,
  sitemap: {
    hostname: 'https://roddcode.github.io/reactive-fsm/',
  },
  // Keep canonical URLs aligned with the generated sitemap (clean URLs).
  transformHead({ pageData }) {
    if (pageData.relativePath === '404.md') {
      return [['meta', { name: 'robots', content: 'noindex' }]]
    }
    const path = pageData.relativePath
      .replace(/(^|\/)index\.md$/, '$1')
      .replace(/\.md$/, '')
    const url = new URL(path, 'https://roddcode.github.io/reactive-fsm/').href
    const title = pageData.title
      ? `${pageData.title} | reactive-fsm`
      : 'reactive-fsm: State-based tool gating for AI SDK 7'
    const description = pageData.description ||
      'State-based tool gating and tool-call budgets for TypeScript AI agents. Open source, with a Vercel AI SDK 7 adapter.'

    return [
      ['link', { rel: 'canonical', href: url }],
      ['meta', { property: 'og:type', content: 'website' }],
      ['meta', { property: 'og:site_name', content: 'reactive-fsm' }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:url', content: url }],
      ['meta', { name: 'twitter:card', content: 'summary' }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: description }],
    ]
  },
  themeConfig: {
    nav: [
      { text: 'Guide', link: '/guide/tool-gating' },
      { text: 'FAQ', link: '/faq' },
      { text: 'GitHub', link: 'https://github.com/roddcode/reactive-fsm' },
    ],
    sidebar: [
      {
        text: 'Guide',
        items: [
          { text: 'Tool gating with AI SDK 7', link: '/guide/tool-gating' },
          { text: 'Tool-call budgets', link: '/guide/tool-budget' },
          { text: 'Native AI SDK vs reactive-fsm', link: '/guide/native-comparison' },
          { text: 'Contracts and limitations', link: '/guide/limitations' },
        ],
      },
      { text: 'FAQ', link: '/faq' },
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/roddcode/reactive-fsm' },
    ],
    search: {
      provider: 'local',
    },
    outline: {
      level: [2, 3],
    },
    footer: {
      message: 'MIT licensed',
      copyright: 'reactive-fsm',
    },
  },
})
