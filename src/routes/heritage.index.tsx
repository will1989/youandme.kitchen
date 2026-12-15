import { createFileRoute } from '@tanstack/react-router'
import { HeritagePage } from '../school/HeritagePage'
import { shareMeta } from '../school/share'

const title = 'Food as care · The Heritage Kitchen · Wokwise'
const description =
  'A small English-language collection on shiyang, the Chinese tradition of eating with care: eight everyday recipes with their stories, honest context and safety notes.'

export const Route = createFileRoute('/heritage/')({
  head: () => ({
    meta: [
      { title },
      { name: 'description', content: description },
      ...shareMeta({ title, description, path: '/heritage/' }),
    ],
  }),
  component: HeritagePage,
})
