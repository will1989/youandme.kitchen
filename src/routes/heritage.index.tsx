import { createFileRoute } from '@tanstack/react-router'
import { HeritagePage } from '../school/HeritagePage'

export const Route = createFileRoute('/heritage/')({
  head: () => ({
    meta: [
      { title: 'Food as care · The Heritage Kitchen · Wokwise' },
      {
        name: 'description',
        content:
          'A small English-language collection on shiyang, the Chinese tradition of eating with care: eight everyday recipes with their stories, honest context and safety notes.',
      },
    ],
  }),
  component: HeritagePage,
})
