export const title = 'Reordering and shortcuts'
export const note =
  'Drag a row or focus its name and press Alt + Up or Alt + Down. Right-click, use Shift + F10, or open the actions menu for more options.'
import { ReorderList } from '../../ui'
export default function Interaction() {
  return <ReorderList initial={['Review request', 'Confirm details', 'Publish update']} />
}
