import type { DiffLine as DiffLineType } from '../../types'

interface Props {
  line: DiffLineType
}

const bgColors = {
  add: 'bg-green-900/30',
  delete: 'bg-red-900/30',
  context: '',
}

const textColors = {
  add: 'text-green-300',
  delete: 'text-red-300',
  context: 'text-gray-300',
}

const prefixChars = {
  add: '+',
  delete: '-',
  context: ' ',
}

export default function DiffLineComponent({ line }: Props) {
  return (
    <div className={`flex font-mono text-xs leading-5 ${bgColors[line.type]} hover:brightness-125`}>
      <span className="w-12 text-right pr-2 text-gray-600 select-none shrink-0 border-r border-gray-800">
        {line.oldLineNo ?? ''}
      </span>
      <span className="w-12 text-right pr-2 text-gray-600 select-none shrink-0 border-r border-gray-800">
        {line.newLineNo ?? ''}
      </span>
      <span className={`pl-1 ${line.type !== 'context' ? textColors[line.type] : 'text-gray-500'} select-none w-4 shrink-0`}>
        {prefixChars[line.type]}
      </span>
      <span className={`${textColors[line.type]} whitespace-pre`}>
        {line.content}
      </span>
    </div>
  )
}
