import { ColorSwatch, Input, InputProps, type PopoverRootProps } from '@chakra-ui/react'
import { useCallback, useMemo, useRef, type FC } from 'react'
import { PiArrowCounterClockwise } from 'react-icons/pi'

import type { ColorValue } from '../../hooks/useColors'
import type { IssueSchema } from '../../schemas/issues'
import { isDefined } from '../../utils/isDefined'
import { ColorSwatchPicker } from './ColorSwatchPicker'
import { EditorIconButton } from './EditorIconButton'
import { EditorInputGroup, type InputArrowPosition } from './EditorInputGroup'

export type ColorInputProps = {
  readOnly?: boolean
  isResetEnabled?: boolean
  issue: IssueSchema | undefined
  onChange: (value: string) => void
  onReset?: () => void
  value: string
  colors: ColorValue[]
  arrowPosition?: InputArrowPosition
  size?: InputProps['size']
}

export const ColorInput: FC<ColorInputProps> = ({
  isResetEnabled,
  issue,
  onChange,
  onReset,
  value,
  colors,
  readOnly,
  arrowPosition,
  size,
}) => {
  const inputGroupRef = useRef<HTMLDivElement>(null)
  const positioning = useMemo<PopoverRootProps['positioning']>(
    () => ({
      getAnchorElement: () => inputGroupRef.current,
      placement: 'bottom-start',
    }),
    [],
  )
  const handlePopoverChange = useCallback(
    (color: string | undefined): void => {
      if (isDefined(color)) {
        onChange(color)
      }
    },
    [onChange],
  )
  const isInvalid = isDefined(issue) && issue.severity === 'error'

  return (
    <EditorInputGroup
      ref={inputGroupRef}
      arrowPosition={arrowPosition}
      size={size}
      endAddon={
        isDefined(onReset) ? (
          <EditorIconButton
            alignSelf="stretch"
            borderRadius="0"
            disabled={!isResetEnabled}
            readOnly={readOnly}
            height="auto"
            onClick={onReset}
            size="xs"
            variant="plain"
          >
            <PiArrowCounterClockwise />
          </EditorIconButton>
        ) : undefined
      }
      startAddon={
        <ColorSwatchPicker
          readOnly={readOnly}
          canReset={false}
          value={value}
          onChange={handlePopoverChange}
          positioning={positioning}
          colors={colors}
          trigger={
            <EditorIconButton
              readOnly={readOnly}
              alignItems="center"
              alignSelf="stretch"
              border="0"
              borderRadius="0"
              display="flex"
              height="auto"
              justifyContent="center"
              p="0"
              unstyled
            >
              <ColorSwatch value={value} />
            </EditorIconButton>
          }
        />
      }
    >
      <Input
        readOnly={readOnly}
        aria-invalid={isInvalid}
        onChange={(event) => onChange(event.currentTarget.value)}
        size="xs"
        value={value}
      />
    </EditorInputGroup>
  )
}
