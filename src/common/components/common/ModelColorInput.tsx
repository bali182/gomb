import { ColorSwatch, HStack, type PopoverRootProps } from '@chakra-ui/react'
import { useCallback, useMemo, useRef, type FC } from 'react'
import { useEditableModelsContext } from '../../contexts/EditableModelsContext'
import type { ColorKey } from '../../data/colors'
import { useColors, type ColorValue } from '../../hooks/useColors'
import { useOptionalAssembly } from '../../hooks/useOptionalAssembly'
import type { HasColorSchema } from '../../schemas/common'
import type { IssueSchema } from '../../schemas/issues'
import type { ModelObjectSchema } from '../../schemas/modelObject'
import { isDefined } from '../../utils/isDefined'
import { ColorSwatchPicker } from './ColorSwatchPicker'
import { EditorButton } from './EditorButton'
import { EditorTextInput } from './EditorTextInput'

type ModelColorInputProps = {
  modelId: string
  palette: Partial<Record<ColorKey, string>>
  defaultColor: string
}

export const ModelColorInput: FC<ModelColorInputProps> = ({ modelId, palette, defaultColor }) => {
  const { editableModels, validationIssues, setModel } = useEditableModelsContext<ModelObjectSchema & HasColorSchema>()
  const colors = useColors(palette)
  const editable = editableModels[modelId]
  const onChange = setModel[modelId]

  const handleColorChange = useCallback(
    (color: string): void => {
      onChange({ ...editable, color })
    },
    [editable, onChange],
  )

  const handleColorReset = useCallback((): void => {
    const updated = { ...editable }
    delete updated.color
    onChange(updated)
  }, [editable, onChange])

  return (
    <HeaderColorControl
      modelId={modelId}
      colors={colors}
      isResetEnabled={isDefined(editable.color)}
      issue={validationIssues[modelId].color}
      onChange={handleColorChange}
      onReset={handleColorReset}
      value={editable.color ?? defaultColor}
    />
  )
}

type HeaderColorControlProps = {
  modelId: string
  colors: ColorValue[]
  isResetEnabled: boolean
  issue: IssueSchema | undefined
  onChange: (value: string) => void
  onReset: () => void
  value: string
}

const HeaderColorControl = ({
  modelId,
  colors,
  isResetEnabled,
  issue,
  onChange,
  onReset,
  value,
}: HeaderColorControlProps) => {
  const { isComputing, editingInputId, setEditingInputId } = useOptionalAssembly()
  const inputId = `${modelId}:color`
  const readOnly = isComputing && editingInputId !== inputId
  const inputRef = useRef<HTMLDivElement>(null)

  const positioning = useMemo<PopoverRootProps['positioning']>(
    () => ({
      getAnchorElement: () => inputRef.current,
      placement: 'bottom-end',
    }),
    [],
  )

  const handlePopoverChange = useCallback(
    (color: string | undefined): void => {
      setEditingInputId(inputId)
      if (isDefined(color)) {
        onChange(color)
      } else {
        onReset()
      }
    },
    [onChange, onReset, setEditingInputId, inputId],
  )
  const isInvalid = isDefined(issue) && issue.severity === 'error'

  return (
    <HStack gap="1" ref={inputRef}>
      <ColorSwatchPicker
        readOnly={readOnly}
        canReset={isResetEnabled}
        value={value}
        colors={colors}
        onChange={handlePopoverChange}
        positioning={positioning}
        trigger={
          <EditorButton
            readOnly={readOnly}
            alignItems="center"
            aria-invalid={isInvalid}
            border="0"
            display="flex"
            justifyContent="center"
            p="0"
            unstyled
          >
            <ColorSwatch value={value} />
          </EditorButton>
        }
      />
      <EditorTextInput
        modelId={modelId}
        field="color"
        aria-invalid={isInvalid}
        _invalid={{ borderColor: 'border.error', focusRingColor: 'border.error' }}
        borderColor="transparent"
        fieldSizing="content"
        focusRing="inside"
        focusRingColor="colorPalette.focusRing"
        onChange={(event) => onChange(event.currentTarget.value)}
        size="xs"
        value={value}
        w="auto"
      />
    </HStack>
  )
}
