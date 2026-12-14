import { createFileRoute } from '@tanstack/react-router'
import { HomePage } from '../fridge/HomePage'

const title = '冰箱清道夫 · 今晚吃什么，交给冰箱'
const description =
  '勾一勾冰箱里现有的食材，冰箱清道夫按「用得上得多、缺得少」替你排好今晚的菜，附做法和缺料买菜清单。不用登录，数据只保存在你的设备上。'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: HomePage,
})
