import { InputGroup, InputPropsProvider, type InputProps, type Tokens } from '@chakra-ui/react'
import { useMemo, type FC, type ReactElement, type ReactNode, type Ref } from 'react'

import { isDefined } from '../../utils/isDefined'
import { ArrowBox, type ArrowPosition } from './ArrowBox'

export type { ArrowPosition as InputArrowPosition } from './ArrowBox'

type EditorInputGroupProps = {
  arrowPosition?: ArrowPosition
  ref?: Ref<HTMLDivElement>
  children: ReactElement<InputProps>
  startAddon?: ReactNode
  endAddon?: ReactNode
  size?: InputProps['size']
  opacity?: number
}

export const EditorInputGroup: FC<EditorInputGroupProps> = ({
  arrowPosition,
  ref,
  children,
  startAddon,
  endAddon,
  opacity,
  size = 'xs',
}) => {
  const arrowFillColor = useMemo<Tokens['colors']>(() => {
    if (arrowPosition === 'left' || arrowPosition === 'top-left' || arrowPosition === 'bottom-left') {
      return isDefined(startAddon) ? 'bg.muted' : 'bg.panel'
    }
    if (arrowPosition === 'right' || arrowPosition === 'top-right' || arrowPosition === 'bottom-right') {
      return isDefined(endAddon) ? 'bg.muted' : 'bg.panel'
    }
    return 'bg.panel'
  }, [arrowPosition, startAddon, endAddon])

  const hasArrow = isDefined(arrowPosition)
  const borderRadius = hasArrow ? 'inherit' : undefined
  const inputGroup = (
    <InputGroup
      ref={ref}
      borderRadius={borderRadius}
      isolation={hasArrow ? 'auto' : undefined}
      opacity={hasArrow ? undefined : opacity}
      startAddon={startAddon}
      startAddonProps={{ size, px: '1.5', borderRadius }}
      endAddon={endAddon}
      endAddonProps={{ size, px: 0, borderRadius }}
    >
      {children}
    </InputGroup>
  )

  if (!hasArrow) {
    return inputGroup
  }

  return (
    <ArrowBox
      arrowPosition={arrowPosition}
      arrowFillColor={arrowFillColor}
      width="100%"
      pointerEvents="auto"
      opacity={opacity}
    >
      <InputPropsProvider value={INPUT_ARROW_INPUT_PROPS}>{inputGroup}</InputPropsProvider>
    </ArrowBox>
  )
}

const INPUT_FOCUS_Z_INDEX: number = 2
const INPUT_ARROW_INPUT_PROPS: InputProps = {
  _focusVisible: { zIndex: `${INPUT_FOCUS_Z_INDEX}!` },
}
