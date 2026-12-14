import { Link } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { INGREDIENT_MAP } from './data'
import {
  ArrowLeftIcon,
  BagIcon,
  CheckIcon,
  CloseIcon,
  HeartIcon,
  LeafMark,
  TrashIcon,
} from './icons'
import {
  closeShoppingDrawer,
  dismissToast,
  moveBoughtToFridge,
  openShoppingDrawer,
  removeFromShopping,
  toast,
  toggleFavoriteRecipe,
  toggleShopping,
  useFridge,
  useShoppingDrawerOpen,
  useToasts,
} from './store'

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="brand" aria-label="冰箱清道夫 · 回到首页">
      <span className="brand-mark" aria-hidden="true">
        <LeafMark size={21} />
      </span>
      <span className="brand-words">
        <strong>冰箱清道夫</strong>
        {!compact && <small>FRIDGE CLEANER</small>}
      </span>
    </Link>
  )
}

export function SiteHeader() {
  const { shopping } = useFridge()
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Brand />
        <div className="header-actions">
          <Link to="/" className="header-link">
            今晚吃什么
          </Link>
          <button
            type="button"
            className="cart-button"
            onClick={openShoppingDrawer}
            aria-label={`打开买菜清单，共 ${shopping.length} 样`}
          >
            <BagIcon size={19} />
            <span className="cart-label">买菜清单</span>
            {shopping.length > 0 && <span className="cart-count">{shopping.length}</span>}
          </button>
        </div>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-brand">
          <Brand compact />
          <p>今晚吃什么，交给冰箱。</p>
        </div>
        <p className="footer-note">
          无需登录 · 食材、收藏和清单只保存在这台设备上
        </p>
      </div>
    </footer>
  )
}

export function FavoriteButton({
  recipeId,
  recipeName,
  withLabel = false,
}: {
  recipeId: string
  recipeName: string
  withLabel?: boolean
}) {
  const { favoriteIds } = useFridge()
  const isFavorite = favoriteIds.includes(recipeId)
  return (
    <button
      type="button"
      className={`fav-button${isFavorite ? ' is-favorite' : ''}${withLabel ? ' fav-button--label' : ''}`}
      aria-pressed={isFavorite}
      aria-label={isFavorite ? `取消收藏「${recipeName}」` : `收藏「${recipeName}」`}
      onClick={() => {
        toggleFavoriteRecipe(recipeId)
        toast(isFavorite ? `已取消收藏「${recipeName}」` : `已收藏「${recipeName}」，可在「我的收藏」里找到`)
      }}
    >
      <HeartIcon size={withLabel ? 18 : 19} filled={isFavorite} />
      {withLabel && <span>{isFavorite ? '已收藏' : '收藏这道菜'}</span>}
    </button>
  )
}

export function Toaster() {
  const toasts = useToasts()
  return (
    <div className="toast-viewport" role="status" aria-live="polite" aria-atomic="false">
      {toasts.map((item) => (
        <div className="toast" key={item.id}>
          <span className="toast-mark" aria-hidden="true">
            <CheckIcon size={13} />
          </span>
          <span className="toast-text">{item.message}</span>
          <button
            type="button"
            className="toast-close"
            aria-label="关闭提示"
            onClick={() => dismissToast(item.id)}
          >
            <CloseIcon size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}

export function ShoppingDrawer() {
  const open = useShoppingDrawerOpen()
  const { shopping } = useFridge()
  const closeRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeShoppingDrawer()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      if (previouslyFocused?.isConnected) previouslyFocused.focus()
    }
  }, [open])

  if (!open) return null

  const checkedCount = shopping.filter((item) => item.checked).length
  const rows = shopping.flatMap((item) => {
    const ingredient = INGREDIENT_MAP.get(item.ingredientId)
    return ingredient ? [{ item, ingredient }] : []
  })

  return (
    <div className="drawer-layer">
      <button
        type="button"
        className="drawer-backdrop"
        tabIndex={-1}
        aria-label="关闭买菜清单"
        onClick={closeShoppingDrawer}
      />
      <aside
        ref={panelRef}
        className="shopping-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shopping-title"
      >
        <header className="drawer-head">
          <div>
            <p className="eyebrow">SHOPPING LIST</p>
            <h2 id="shopping-title">买菜清单</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="icon-button"
            aria-label="关闭买菜清单"
            onClick={closeShoppingDrawer}
          >
            <CloseIcon size={20} />
          </button>
        </header>

        {rows.length === 0 ? (
          <div className="drawer-empty">
            <span className="drawer-empty-art" aria-hidden="true">
              🧺
            </span>
            <h3>清单还是空的</h3>
            <p>打开一道菜谱，把缺的食材加进来。出门买菜照着勾，不买多，也不漏买。</p>
            <Link to="/" className="button button--primary" onClick={closeShoppingDrawer}>
              去挑一道菜
            </Link>
          </div>
        ) : (
          <>
            <div className="drawer-body">
              <p className="drawer-intro">
                只买还缺的。买到一样，勾一样；最后一起放回冰箱。
              </p>
              <ul className="shopping-list">
                {rows.map(({ item, ingredient }) => (
                  <li
                    className={`shopping-row${item.checked ? ' is-checked' : ''}`}
                    key={item.ingredientId}
                  >
                    <input
                      type="checkbox"
                      className="shop-check"
                      checked={item.checked}
                      aria-label={`${item.checked ? '取消已买标记' : '标记已买'}：${ingredient.name}`}
                      onChange={() => toggleShopping(item.ingredientId)}
                    />
                    <span className="shop-emoji" aria-hidden="true">
                      {ingredient.emoji}
                    </span>
                    <span className="shop-info">
                      <strong>{ingredient.name}</strong>
                      <small>{item.amounts.join(' ＋ ') || '适量'}</small>
                    </span>
                    <button
                      type="button"
                      className="shop-remove"
                      aria-label={`从清单移除：${ingredient.name}`}
                      onClick={() => removeFromShopping(item.ingredientId)}
                    >
                      <TrashIcon size={17} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <footer className="drawer-foot">
              <div className="drawer-summary">
                <span>清单 {rows.length} 样</span>
                <span aria-hidden="true">·</span>
                <span>已买 {checkedCount} 样</span>
              </div>
              <button
                type="button"
                className="button button--primary button--wide"
                disabled={checkedCount === 0}
                onClick={() => {
                  const moved = moveBoughtToFridge()
                  if (moved > 0) toast(`已把 ${moved} 样食材放进冰箱，菜单已经重新排好`)
                }}
              >
                <CheckIcon size={16} />
                <span>把已买的放进冰箱{checkedCount > 0 ? `（${checkedCount}）` : ''}</span>
              </button>
              <p className="drawer-hint">勾选买到的食材，再一键放回冰箱；清单会自动更新。</p>
            </footer>
          </>
        )}
      </aside>
    </div>
  )
}

export function BackToMenuLink({ label = '回到今晚的菜单' }: { label?: string }) {
  return (
    <Link to="/" className="back-link">
      <ArrowLeftIcon size={16} />
      <span>{label}</span>
    </Link>
  )
}
