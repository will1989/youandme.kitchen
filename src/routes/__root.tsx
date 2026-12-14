import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { type ReactNode, useEffect } from 'react'
import {
  SiteFooter,
  SiteHeader,
  ShoppingDrawer,
  Toaster,
} from '../fridge/components'
import { hydrateFridge } from '../fridge/store'
import styles from '../style.css?url'

const defaultTitle = '冰箱清道夫 · 今晚吃什么，交给冰箱'
const defaultDescription =
  '勾一勾冰箱里现有的食材，冰箱清道夫按「用得上得多、缺得少」替你排好今晚的菜，附做法和缺料买菜清单。'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { title: defaultTitle },
      { name: 'description', content: defaultDescription },
      { name: 'theme-color', content: '#F7F1E5' },
    ],
    links: [
      { rel: 'stylesheet', href: styles },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
})

function RootDocument({ children }: { children: ReactNode }) {
  useEffect(() => {
    hydrateFridge()
    document.documentElement.dataset.hydrated = 'true'
  }, [])

  return (
    <html lang="zh-CN">
      <head>
        <HeadContent />
      </head>
      <body>
        <a className="skip-link" href="#main">
          跳到主要内容
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
        <ShoppingDrawer />
        <Toaster />
        <Scripts />
      </body>
    </html>
  )
}

function NotFound() {
  return (
    <main id="main" className="page detail-page">
      <div className="detail-missing">
        <span aria-hidden="true">🍽️</span>
        <p className="eyebrow">404 · PAGE NOT FOUND</p>
        <h1>这页不在今晚的菜单里</h1>
        <p>可能是地址写错了。回菜单看看，冰箱里总有一道能做的。</p>
        <a href="/" className="button button--primary">
          回到今晚的菜单
        </a>
      </div>
    </main>
  )
}
