import { ReactNode } from 'react'

interface Props {
  left: ReactNode
  center: ReactNode
  right: ReactNode
}

export default function ThreePanelLayout({ left, center, right }: Props) {
  return (
    <div className="flex-1 grid grid-cols-[320px_1fr_280px] h-full overflow-hidden">
      <div className="border-r border-gray-800 overflow-y-auto">
        {left}
      </div>
      <div className="overflow-y-auto">
        {center}
      </div>
      <div className="border-l border-gray-800 overflow-hidden">
        {right}
      </div>
    </div>
  )
}
