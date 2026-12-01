const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

export const HERO_IMAGE =
  "https://media.db.com/images/public/6b09a58af155c0a381942601/8e3395f21ac70b4e6e0a4d9c84ee3188_generated_f96d8f8d.png";

export const BRAND_LOGO =
  "https://media.db.com/images/public/6b09a58af155c0a381942601/e54424a8f2ed3bf90d46930d352534fc_generated_image.png";