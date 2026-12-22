import { Box, type BoxProps, type SystemStyleObject, type Tokens } from '@chakra-ui/react'

export type ArrowPosition =
  | 'top'
  | 'right'
  | 'bottom'
  | 'left'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'

type ArrowBoxProps = BoxProps & {
  arrowPosition: ArrowPosition
  arrowFillColor?: Tokens['colors']
}

export const ArrowBox = ({
  arrowPosition,
  arrowFillColor,
  bg = 'bg.panel',
  borderColor = 'border',
  borderRadius = 'l2',
  children,
  ...props
}: ArrowBoxProps) => (
  <Box
    position="relative"
    isolation="isolate"
    bg={bg}
    borderColor={borderColor}
    borderTopLeftRadius={arrowPosition === 'top-left' ? 0 : borderRadius}
    borderTopRightRadius={arrowPosition === 'top-right' ? 0 : borderRadius}
    borderBottomLeftRadius={arrowPosition === 'bottom-left' ? 0 : borderRadius}
    borderBottomRightRadius={arrowPosition === 'bottom-right' ? 0 : borderRadius}
    {...props}
  >
    <Box
      position="absolute"
      inset="0"
      borderWidth="1px"
      borderColor="transparent"
      borderRadius="inherit"
      pointerEvents="none"
      zIndex={ARROW_Z_INDEX}
      css={{
        '&::before, &::after': {
          content: '""',
          position: 'absolute',
          width: 0,
          height: 0,
          borderStyle: 'solid',
          borderColor: 'transparent',
          pointerEvents: 'none',
          zIndex: -1,
        },
        '&::before': { color: borderColor },
        '&::after': { color: arrowFillColor ?? bg },
        ...ARROW_STYLES[arrowPosition],
      }}
    />
    {children}
  </Box>
)

const ARROW_Z_INDEX: number = 1

const OFFSET_ARROW_LENGTH = 8
const OFFSET_ARROW_INNER_LENGTH = OFFSET_ARROW_LENGTH - 1

const ARROW_STYLES: Record<ArrowPosition, SystemStyleObject> = {
  top: {
    _before: {
      top: `-${OFFSET_ARROW_LENGTH}px`,
      left: '50%',
      transform: 'translateX(-50%)',
      borderWidth: `0 5px ${OFFSET_ARROW_LENGTH}px 5px`,
      borderBottomColor: 'currentColor',
    },
    _after: {
      top: `-${OFFSET_ARROW_LENGTH - 2}px`,
      left: '50%',
      transform: 'translateX(-50%)',
      borderWidth: `0 4px ${OFFSET_ARROW_INNER_LENGTH}px 4px`,
      borderBottomColor: 'currentColor',
    },
  },
  right: {
    _before: {
      left: '100%',
      top: '50%',
      transform: 'translateY(-50%)',
      borderWidth: `5px 0 5px ${OFFSET_ARROW_LENGTH}px`,
      borderLeftColor: 'currentColor',
    },
    _after: {
      left: 'calc(100% - 1px)',
      top: '50%',
      transform: 'translateY(-50%)',
      borderWidth: `4px 0 4px ${OFFSET_ARROW_INNER_LENGTH}px`,
      borderLeftColor: 'currentColor',
    },
  },
  bottom: {
    _before: {
      bottom: `-${OFFSET_ARROW_LENGTH}px`,
      left: '50%',
      transform: 'translateX(-50%)',
      borderWidth: `${OFFSET_ARROW_LENGTH}px 5px 0 5px`,
      borderTopColor: 'currentColor',
    },
    _after: {
      bottom: `-${OFFSET_ARROW_LENGTH - 2}px`,
      left: '50%',
      transform: 'translateX(-50%)',
      borderWidth: `${OFFSET_ARROW_INNER_LENGTH}px 4px 0 4px`,
      borderTopColor: 'currentColor',
    },
  },
  left: {
    _before: {
      right: '100%',
      top: '50%',
      transform: 'translateY(-50%)',
      borderWidth: `5px ${OFFSET_ARROW_LENGTH}px 5px 0`,
      borderRightColor: 'currentColor',
    },
    _after: {
      right: 'calc(100% - 1px)',
      top: '50%',
      transform: 'translateY(-50%)',
      borderWidth: `4px ${OFFSET_ARROW_INNER_LENGTH}px 4px 0`,
      borderRightColor: 'currentColor',
    },
  },
  'top-left': {
    _before: {
      top: '-1px',
      right: '100%',
      borderWidth: `${OFFSET_ARROW_LENGTH}px 0 0 ${OFFSET_ARROW_LENGTH}px`,
      borderTopColor: 'currentColor',
    },
    _after: {
      top: 0,
      right: 'calc(100% - 1px)',
      borderWidth: `${OFFSET_ARROW_INNER_LENGTH}px 0 0 ${OFFSET_ARROW_INNER_LENGTH}px`,
      borderTopColor: 'currentColor',
    },
  },
  'top-right': {
    _before: {
      top: '-1px',
      left: '100%',
      borderWidth: `${OFFSET_ARROW_LENGTH}px ${OFFSET_ARROW_LENGTH}px 0 0`,
      borderTopColor: 'currentColor',
    },
    _after: {
      top: 0,
      left: 'calc(100% - 1px)',
      borderWidth: `${OFFSET_ARROW_INNER_LENGTH}px ${OFFSET_ARROW_INNER_LENGTH}px 0 0`,
      borderTopColor: 'currentColor',
    },
  },
  'bottom-left': {
    _before: {
      bottom: '-1px',
      right: '100%',
      borderWidth: `0 0 ${OFFSET_ARROW_LENGTH}px ${OFFSET_ARROW_LENGTH}px`,
      borderBottomColor: 'currentColor',
    },
    _after: {
      bottom: 0,
      right: 'calc(100% - 1px)',
      borderWidth: `0 0 ${OFFSET_ARROW_INNER_LENGTH}px ${OFFSET_ARROW_INNER_LENGTH}px`,
      borderBottomColor: 'currentColor',
    },
  },
  'bottom-right': {
    _before: {
      bottom: '-1px',
      left: '100%',
      borderWidth: `0 ${OFFSET_ARROW_LENGTH}px ${OFFSET_ARROW_LENGTH}px 0`,
      borderBottomColor: 'currentColor',
    },
    _after: {
      bottom: 0,
      left: 'calc(100% - 1px)',
      borderWidth: `0 ${OFFSET_ARROW_INNER_LENGTH}px ${OFFSET_ARROW_INNER_LENGTH}px 0`,
      borderBottomColor: 'currentColor',
    },
  },
}
