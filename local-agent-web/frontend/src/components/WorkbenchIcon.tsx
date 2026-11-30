// Workbench glyphs share a 24-unit grid and inherit the control's state color.
const PATHS = {
  chat: 'M7 18.5 3.5 21v-13A3.5 3.5 0 0 1 7 4.5h10A3.5 3.5 0 0 1 20.5 8v7a3.5 3.5 0 0 1-3.5 3.5H7Zm.75-8.5h8.5m-8.5 4h5',
  tasks: 'M9 5h10m-10 7h10m-10 7h7M3.5 5l1 1 2-2m-3 8 1 1 2-2m-3 8 1 1 2-2',
  data: 'M20 6.5c0 1.66-3.58 3-8 3s-8-1.34-8-3 3.58-3 8-3 8 1.34 8 3ZM4 12c0 1.66 3.58 3 8 3s8-1.34 8-3M4 6.5v11c0 1.66 3.58 3 8 3s8-1.34 8-3v-11',
  artifacts: 'm12 3 8.5 4.75v8.5L12 21l-8.5-4.75v-8.5L12 3ZM3.5 7.75 12 12.5l8.5-4.75M12 12.5V21M8 5.25l8.5 4.75',
  capabilities: 'M5.5 4h4A1.5 1.5 0 0 1 11 5.5v4A1.5 1.5 0 0 1 9.5 11h-4A1.5 1.5 0 0 1 4 9.5v-4A1.5 1.5 0 0 1 5.5 4Zm9 0h4A1.5 1.5 0 0 1 20 5.5v4a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 13 9.5v-4A1.5 1.5 0 0 1 14.5 4Zm-9 9h4a1.5 1.5 0 0 1 1.5 1.5v4A1.5 1.5 0 0 1 9.5 20h-4A1.5 1.5 0 0 1 4 18.5v-4A1.5 1.5 0 0 1 5.5 13Zm11 .5v6m-3-3h6',
  cron: 'M4 9.5h16M8 3.5v3m8-3v3M7 5h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Zm5 7v3l2 1',
  settings: 'M4 6h7m4 0h5M4 12h2m4 0h10M4 18h9m4 0h3M15 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm-5 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm7 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  search: 'M16.5 10.25a6.25 6.25 0 1 1-12.5 0 6.25 6.25 0 0 1 12.5 0Zm-1.8 4.45L20 20',
  filter: 'M4 5h16v2l-6 6v5l-4 2v-7L4 7V5Z',
  folder: 'M3.5 8v-1.5a2 2 0 0 1 2-2h4l2.5 2.5h6.5a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V8Z',
  plus: 'M12 5v14M5 12h14',
  terminal: 'M6 4.5h12A2.5 2.5 0 0 1 20.5 7v10a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 17V7A2.5 2.5 0 0 1 6 4.5Zm1.5 4.75 3 2.75-3 2.75m5.5 0h3.5',
  file: 'M13.5 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9Zm0 0V9H19m-10 4h6m-6 4h4',
  collapse: 'M9 5v14M6 4.5h12A2.5 2.5 0 0 1 20.5 7v10a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 17V7A2.5 2.5 0 0 1 6 4.5Zm9.5 5-2.5 2.5 2.5 2.5',
  expand: 'M9 5v14M6 4.5h12A2.5 2.5 0 0 1 20.5 7v10a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 17V7A2.5 2.5 0 0 1 6 4.5Zm7 5 2.5 2.5-2.5 2.5',
  panel: 'M15 5v14M6 4.5h12A2.5 2.5 0 0 1 20.5 7v10a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 17V7A2.5 2.5 0 0 1 6 4.5Z',
  attachment: 'm8.5 13.5 6-6a2.25 2.25 0 0 1 3.18 3.18l-7 7a4 4 0 0 1-5.66-5.66l8-8a4.5 4.5 0 0 1 6.36 6.36l-8 8',
  send: 'M12 19V5m-5.5 5.5L12 5l5.5 5.5',
  stop: 'M8 6h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z',
  changes: 'M8 4v6m-3-3h6m2 0h6M5 14h14M5 19h6',
  browser: 'M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM4 12h16M12 3.5a14 14 0 0 1 0 17 14 14 0 0 1 0-17Z',
  grid: 'M6 4.5h12A2.5 2.5 0 0 1 20.5 7v10a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 17V7A2.5 2.5 0 0 1 6 4.5Zm6 0v15m-8.5-7.5h17',
  image: 'M6 4.5h12A2.5 2.5 0 0 1 20.5 7v10a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 17V7A2.5 2.5 0 0 1 6 4.5Zm-2.5 12 5-4.5 4 3.5 3.5-3 4.5 4m-8-7.5h.01',
  link: 'M13 4.5h6.5V11m0-6.5L10 14m0-8H7a2.5 2.5 0 0 0-2.5 2.5V17A2.5 2.5 0 0 0 7 19.5h8.5A2.5 2.5 0 0 0 18 17v-3',
  reasoning: 'M12 3c.9 5 4 8.1 9 9-5 .9-8.1 4-9 9-.9-5-4-8.1-9-9 5-.9 8.1-4 9-9Z',
  compress: 'M4.5 4.5h15m-15 15h15m-7.5-13v4m-2.5-2.5 2.5 2.5 2.5-2.5m-2.5 9.5v-4m-2.5 2.5 2.5-2.5 2.5 2.5',
}

export type WorkbenchIconName = keyof typeof PATHS

export function WorkbenchIcon({ name, size = 18, className }: {
  name: WorkbenchIconName
  size?: number
  className?: string
}) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={name === 'send' ? 2 : 1.7} strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} fill={name === 'stop' ? 'currentColor' : undefined} />
    </svg>
  )
}
