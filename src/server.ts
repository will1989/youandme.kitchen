import handler from '@tanstack/react-start/server-entry'

// 冰箱清道夫的食材、菜谱匹配与买菜清单全部在浏览器中完成，
// 服务端只负责渲染页面，不需要 API、数据库、登录或任何密钥。
export default {
  // Keep the optional Worker env parameter so the unused template module types
  // stay valid; the product itself needs no server-side bindings.
  async fetch(request: Request, _env?: unknown): Promise<Response> {
    return await handler.fetch(request)
  },
}
