export const title = 'Overlays'
export const note =
  'Focus the help button to read the tooltip. Open the popover to view sharing options. Escape dismisses either overlay.'
import { Hint, InfoPopover, Flex, Choice } from '../../ui'
export default function Overlays() {
  return (
    <Flex gap={24}>
      <Hint label="Visibility help" text="Only invited members can open this item." />
      <InfoPopover label="Sharing options">
        <Choice label="Allow comments" defaultChecked />
        <Choice label="Allow downloads" />
      </InfoPopover>
    </Flex>
  )
}
