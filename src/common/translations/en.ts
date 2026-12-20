import { format, register } from 'timeago.js'
import en from 'timeago.js/lib/lang/en_US'
import type { BindingFieldAdderState } from '../components/binding-editors/bindingFieldUtils'
import { CloneSectionKey } from '../components/clone-component-dialog/types'
import { GOMB_EXTENSION } from '../constants/fileExtensions'
import type { ColorKey } from '../data/colors'
import type { BindingFieldBlockReasonSchema, BindingFieldNameSchema } from '../schemas/bindings'
import type {
  AnchorSchema,
  HasAnchorsSchema,
  HasAutoCornerRadiusSchema,
  HasAutoDimensionsSchema,
  HasCornerRadiusSchema,
  HasNameSchema,
  HasOffAxisAnchor,
  HasSizeSchema,
  HasStretchSchema,
  HasXYOffsetSchema,
  OrientationSchema,
} from '../schemas/common'
import type {
  AutoDimensionModeSchema,
  HasLayoutSchema,
  HasPocketItemSchema,
  LayoutOrientationSchema,
  PocketOrientationSchema,
  PocketsSchema,
  RootPanelFaceSideSchema,
  TPocketSchema,
} from '../schemas/components'
import type { ExportFormatSchema, PageLayoutSchema } from '../schemas/export'
import type { IdPrefixSchema } from '../schemas/idGenerator'
import type { LimitReasonSchema } from '../schemas/limits'
import {
  ClonePocketItemActionSchema,
  ClonePocketOpeningActionSchema,
  CloneRelatedBindingActionSchema,
  CloneRelatedModelActionSchema,
} from '../schemas/operations'
import type {
  PocketItemTemplateIdSchema,
  TranslatedPocketItemTemplateGroupIdSchema,
} from '../schemas/pocketItemTemplate'
import type {
  OpticalIllusionPocketOpeningCornerRadiusSchema,
  OpticalIllusionPocketOpeningGeometrySchema,
  PocketOpeningSchema,
  PocketOpeningSideSchema,
  RecessedPocketOpeningCornerRadiusSchema,
  RecessedPocketOpeningGeometrySchema,
  SlantedPocketOpeningOwnSchema,
} from '../schemas/pocketOpening'
import type {
  AppSettingsSchema,
  ComponentColorSettingsSchema,
  ExportContentSettingsSchema,
  ExportLayoutSettingsSchema,
  ExportPageSettingsSchema,
  LanguageSchema,
  SelectionColorSettingsSchema,
  StitchingColorSettingsSchema,
} from '../schemas/settings'
import type {
  HasBasicOffsetsSchema,
  HasEntryComponentSchema,
  HasExitComponentSchema,
  HasStitchDirectionSchema,
  HasStitchedCornersSchema,
  HasStitchedSidesSchema,
  StitchLineCommonConfigSchema,
} from '../schemas/stitching'
import { SubProjectSchema } from '../schemas/subProject'
import type { ThemeSchema } from '../schemas/theme'
import type {
  CloneComponentDialogSectionTranslationSchema,
  DialogTranslationSchema,
  EditorFieldTranslationSchema,
  EmptyStateTranslationSchema,
  EnumTranslationSchema,
  NativeDialogTranslationSchema,
  SectionTranslationSchema,
  StatusTagTranslationSchema,
} from '../schemas/translation'

const language: LanguageSchema = 'en-GB'

register(language, en)

const numberFormats = {
  max: {
    1: new Intl.NumberFormat(language, { maximumFractionDigits: 1 }),
    2: new Intl.NumberFormat(language, { maximumFractionDigits: 2 }),
  },
  fixed: {
    2: new Intl.NumberFormat(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  },
}

export const EN = {
  app: {
    title: 'Gomb',
    subtitle: 'A simple app for designing leathercraft projects.',
  },
  projects: {
    dropzone: {
      dropProjectFile: `Drop a project file (.${GOMB_EXTENSION}) to open it`,
    },
    buttons: {
      createProject: 'Create project',
      openProject: 'Open project',
      migrateProject: 'Migrate',
    },
    actions: {
      delete: 'Delete',
    },
    recents: {
      remove: 'Remove from recent projects. The project file will not be deleted.',
      newerProjectVersion: 'Migration requires a newer version of the application.',
      empty: {
        noProjects: {
          title: 'No projects yet',
          description: 'Create a new project to get started.',
        },
        noSearchResults: {
          title: 'No results found',
          description: 'Try a different search term.',
        },
      },
    },
    errors: {
      notFound: {
        title: 'Project not found',
        description: 'The project you want to open does not exist.',
      },
      openFailed: {
        title: 'Failed to open project',
        description:
          'The project file could not be read or processed. Its contents may be damaged or incompatible with this version.',
        back: 'Back',
      },
    },
  },
  project: {
    subProjectTypes: {
      assembly: 'Assembly',
      // pattern: 'Pattern',
    } satisfies Record<SubProjectSchema['type'], string>,
    rootPanelFaces: {
      flip: 'Turn over',
    },
    computing: 'Computing…',
    tree: {
      sections: {
        components: 'Components',
        pocketItems: 'Pocket items',
        pocketOpenings: 'Pocket openings',
        bindings: 'Bindings',
      },
      noPocketItems: {
        title: 'No pocket items yet.',
        description: 'Choose a template with the Create button.',
      },
      noModuleSelected: {
        title: 'No assembly selected',
        description: 'Select or create an assembly.',
      },
    },
    toast: {
      migrationFailed: 'The project could not be migrated or saved.',
      dropProjectFileInvalidExtension: `Only .${GOMB_EXTENSION} project files can be opened.`,
      dropProjectFileMultipleFiles: 'Drop one project file at a time.',
      openFailed: 'The project could not be opened.',
      saveFailed: 'The project could not be saved.',
      saveSucceeded: 'Saved.',
    },
    export: {
      pageName: (name: string, pageNumber: number): string => `${name}-${String(pageNumber).padStart(3, '0')}`,
    },
    menus: {
      file: {
        name: 'File',
        file: {
          name: 'File',
          open: 'Open',
          save: 'Save',
          saveAs: 'Save as',
        },
        export: {
          name: 'Export project',
          export: 'Export',
        },
        download: {
          name: 'Download project',
          download: 'Download',
        },
      },
      edit: {
        name: 'Edit',
        measurement: {
          name: 'Measure',
          measurement: 'Measure',
        },
        history: {
          name: 'History',
          undo: 'Undo',
          redo: 'Redo',
        },
        increment: {
          name: 'Adjustment increment',
          small: 'Small',
          default: 'Default',
          stitch: 'Stitch-size',
        },
      },
      view: {
        name: 'View',
        components: {
          name: 'Components',
          componentDimensionsVisible: 'Dimension visibility',
          pocketItemsVisible: 'Pocket contents',
        },
        scaling: {
          name: 'Scaling',
          scaling: 'Set scaling',
        },
        stitching: {
          name: 'Stitching',
          stitchLinesVisible: 'Line visibility',
          stitchHolesVisible: 'Hole visibility',
          stitchHoleFootprintVisible: 'Footprint visibility',
          stitchesVisible: 'Thread visibility',
          stitchCountVisible: 'Hole count visibility',
        },
      },
      project: {
        name: 'Project',
        colors: {
          name: 'Colours',
          leatherColor: 'Leather colour',
          stitchHoleColor: 'Stitch hole colour',
          stitchLineColor: 'Stitch line colour',
          strokeColor: 'Stroke colour',
          selectionColor: 'Selection colour',
          pocketItemColor: 'Pocket contents colour',
          threadColor: 'Thread colour',
        },
        stitching: {
          name: 'Stitching',
          margin: 'Margin',
          holeLength: 'Hole length',
          holeDistance: 'Hole spacing',
          holeThickness: 'Hole thickness',
          lineThickness: 'Line thickness',
        },
      },
      about: {
        name: 'About',
        resources: {
          name: 'Resources',
          viewSourceCode: 'View source code',
          reportIssue: 'Report issue',
          viewLicense: 'Licence',
        },
        downloadApp: {
          name: 'Download app',
          downloadApp: 'Download',
        },
      },
    },
    editors: {
      faceLayoutTitle: (name: string): string => `${name} layout`,
      tabs: {
        components: {
          layout: 'Layout',
          contents: 'Contents',
          pockets: 'Pockets',
        },
        stitchLines: {
          settings: 'Settings',
          overrides: 'Overrides',
        },
        project: {
          basic: 'Basics',
          stitching: 'Stitching',
        },
      },
      pocketOpeningPreview: {
        description: "The pocket's actual shape depends on its dimensions and layout.",
      },
      actions: {
        bindings: {
          add: 'Create',
        },
        pocketItems: {
          add: 'Create',
          rotate: 'Rotate',
          searchTemplates: 'Search templates…',
        },
        pocketOpenings: {
          add: 'Create',
          edit: 'Edit opening',
          setDefault: 'Set as default',
        },
        common: {
          clone: 'Clone',
          editBindings: 'Edit bindings',
          deleteBindings: 'Delete bindings',
          delete: 'Delete',
          flipHorizontal: 'Flip horizontal',
          flipVertical: 'Flip vertical',
        },
        components: {
          addPanel: 'Add panel',
          addGuide: 'Add guide',
          addRootPanel: 'Add assembly',
          addPocketCluster: 'Add pocket cluster',
          addFrontPocket: 'Add front pocket',
          addTPocket: 'Add T-pocket',
          addHole: 'Add hole',
          addStitching: 'Add stitching',
          addPocketStitching: 'Add pocket stitching',
          exportToPng: 'Export to PNG',
        },
        holes: {
          addStitching: 'Add stitching',
        },
      },
      sections: {
        bindings: {
          title: 'Bindings',
          empty: 'Empty',
          addFields: {
            title: 'Add fields',
            components: 'Components',
            pocketOpenings: 'Pocket openings',
            modelId: {
              label: 'Object',
              tooltip: 'Select the object whose property you want to bind.',
              placeholder: 'Choose an object…',
            },
            property: {
              label: 'Property',
              tooltip: 'Only available properties compatible with this binding are listed.',
              placeholder: 'Field…',
            },
            noMatches: 'No matching fields or objects',
          } satisfies SectionTranslationSchema<BindingFieldAdderState>,
          linkedAuto: 'This field is part of a binding. Remove the binding to enable automatic mode.',
        },
        globalSettings: {
          app: {
            title: 'General',
            theme: { label: 'Theme' },
            language: { label: 'Language' },
          } satisfies SectionTranslationSchema<AppSettingsSchema>,
        },
        common: {
          cornerRadius: {
            title: 'Corner radius',
            autoCornerRadius: {
              placeholder: 'Auto',
              tooltip: 'Matches the corner radius of the component this stitch line follows.',
            },
            measurement: {
              label: 'Measurement',
              tooltip: 'Set the radius of each corner.',
            },
            topLeftRadius: {
              label: 'Top-left corner',
              tooltip: 'Sets the radius of the top-left corner.',
            },
            topRightRadius: {
              label: 'Top-right corner',
              tooltip: 'Sets the radius of the top-right corner.',
            },
            bottomLeftRadius: {
              label: 'Bottom-left corner',
              tooltip: 'Sets the radius of the bottom-left corner.',
            },
            bottomRightRadius: {
              label: 'Bottom-right corner',
              tooltip: 'Sets the radius of the bottom-right corner.',
            },
          } satisfies SectionTranslationSchema<HasCornerRadiusSchema & HasAutoCornerRadiusSchema>,
          size: {
            title: 'Size',
            width: {
              label: 'Width',
              tooltip: 'Sets the overall width of this component.',
            },
            height: {
              label: 'Height',
              tooltip: 'Sets the overall height of this component.',
            },
          } satisfies SectionTranslationSchema<HasSizeSchema>,
        },
        components: {
          position: {
            title: 'Position',
            xAnchor: {
              label: 'Horizontal alignment',
              tooltip: 'Sets whether the element is aligned to the left, centre, or right side of its parent.',
            },
            xOffset: {
              label: 'X offset',
              tooltip: 'Moves the element horizontally from its selected alignment.',
            },
            yAnchor: {
              label: 'Vertical alignment',
              tooltip: 'Sets whether the element is aligned to the top, centre, or bottom side of its parent.',
            },
            yOffset: {
              label: 'Y offset',
              tooltip: 'Moves the element vertically from its selected alignment.',
            },
          } satisfies SectionTranslationSchema<HasAnchorsSchema & HasXYOffsetSchema>,

          anchor: {
            title: 'Alignment',
            heightFill: {
              label: 'A filled height leaves nothing to align.',
              tooltip:
                'The component fills its parent’s height, so top, centre and bottom alignment would place it in the same position. Switch to a fixed height to enable alignment.',
            } satisfies EditorFieldTranslationSchema,
            widthFill: {
              label: 'A filled width leaves nothing to align.',
              tooltip:
                'The component fills its parent’s width, so left, centre and right alignment would place it in the same position. Switch to a fixed width to enable alignment.',
            } satisfies EditorFieldTranslationSchema,
            offAxisAnchor: {
              label: 'Alignment',
              tooltip: 'Sets whether the component sits at the start, centre, or end of its parent.',
            },
          } satisfies SectionTranslationSchema<HasOffAxisAnchor>,
          autoSize: {
            title: 'Size',
            stretchActive: 'Stretch is active!',
            width: {
              label: 'Width',
              placeholder: 'Fill',
              tooltip: 'Sets a fixed width. Choose Fill to make the component stretch to fill its parent.',
            },
            height: {
              label: 'Height',
              placeholder: 'Fill',
              tooltip: 'Sets a fixed height. Choose Fill to make the component stretch to fill its parent.',
            },
            autoWidth: {
              tooltip: 'Makes the component stretch to fill its parent horizontally.',
            },
            autoHeight: {
              tooltip: 'Makes the component stretch to fill its parent vertically.',
            },
          } satisfies SectionTranslationSchema<HasAutoDimensionsSchema>,
          layout: {
            title: 'Layout',
            mainAxisAnchor: {
              label: 'Alignment',
              tooltip: 'Aligns the whole group of children along the layout direction without changing their order.',
            },
            layoutOrientation: {
              label: 'Orientation',
              tooltip: 'Arranges this component’s children in a horizontal row or vertical column.',
            },
            layoutGap: {
              label: 'Gap',
              placeholder: 'Fill',
              tooltip:
                'Sets a fixed gap between child components. Choose Fill to make the gaps adjust so the panel is filled.',
            },
            autoLayoutGap: {
              tooltip: 'Adjusts the gaps between child components so the panel is filled.',
            },
            fillChild: {
              label: 'A child fills the available space.',
              tooltip:
                'A child is set to Fill along the layout direction, so group alignment is unavailable. Set a fixed size for each child along this direction to enable alignment.',
            } satisfies EditorFieldTranslationSchema,
            fillGap: {
              label: 'The gap fills the available space.',
              tooltip:
                'The gap is set to Fill, so group alignment is unavailable. Switch to a fixed gap to enable alignment.',
            } satisfies EditorFieldTranslationSchema,
            fillChildAndGap: {
              label: 'A child and the gap fill the available space.',
              tooltip:
                'Both a child and the gap are set to Fill, so group alignment is unavailable. Set fixed child sizes along the layout direction and a fixed gap to enable alignment.',
            } satisfies EditorFieldTranslationSchema,
          } satisfies SectionTranslationSchema<HasLayoutSchema>,
          stretch: {
            title: 'Stretch',
            horizontal: {
              label: 'Horizontal',
              tooltip:
                'Moves the left and right edges. Positive values extend them outward. Negative values move them inward.',
            },
            vertical: {
              label: 'Vertical',
              tooltip:
                'Moves the top and bottom edges. Positive values extend them outward. Negative values move them inward.',
            },
            topStretch: {
              label: 'Top edge',
              tooltip: 'Moves the top edge. Positive values extend it outward. Negative values move it inward.',
            },
            rightStretch: {
              label: 'Right edge',
              tooltip: 'Moves the right edge. Positive values extend it outward. Negative values move it inward.',
            },
            bottomStretch: {
              label: 'Bottom edge',
              tooltip: 'Moves the bottom edge. Positive values extend it outward. Negative values move it inward.',
            },
            leftStretch: {
              label: 'Left edge',
              tooltip: 'Moves the left edge. Positive values extend it outward. Negative values move it inward.',
            },
          } satisfies SectionTranslationSchema<HasStretchSchema>,
          pockets: {
            title: 'Pockets',
            orientation: {
              label: 'Opening',
              tooltip: 'Chooses which edge of the pocket stays open for inserting cards or banknotes.',
            },
            pocketStep: {
              label: 'Spacing',
              tooltip: 'Sets the distance between adjacent pockets.',
            },
          } satisfies SectionTranslationSchema<PocketsSchema>,
          tPocket: {
            title: 'T-pocket',
            tPocketTabWidth: {
              label: 'Tab width',
              tooltip: 'Sets the width of the retaining tabs on T-shaped pockets.',
            },
            tPocketTaper: {
              label: 'Taper',
              tooltip: 'Sets the slope of the sides of a T-shaped pocket.',
            },
          } satisfies SectionTranslationSchema<Pick<TPocketSchema, 'tPocketTabWidth' | 'tPocketTaper'>>,
          pocketOpening: {
            title: 'Pocket opening',
          },
          straightPocketOpening: {
            straightDescription: 'Straight pocket openings have no additional settings.',
          },
          recessedPocketOpening: {
            geometry: {
              title: 'Geometry',
              recessOuterInset: {
                label: 'Outer inset',
                tooltip: 'Distance from either opening edge to the outer corner, in mm.',
              },
              recessInnerOffset: {
                label: 'Inner offset',
                tooltip:
                  'Distance outward from the opening center to each inner corner, symmetrically on both sides, in mm.',
              },
              recessDepth: {
                label: 'Depth',
                tooltip: 'Depth of the recess measured inward from the opening, in mm.',
              },
            } satisfies SectionTranslationSchema<RecessedPocketOpeningGeometrySchema>,
            cornerRadius: {
              title: 'Corner radius',
              recessOuterRadius: {
                label: 'Outer radius',
                tooltip: 'Radius of the transition from the opening edge into the recess, in mm.',
              },
              recessInnerRadius: {
                label: 'Inner radius',
                tooltip: 'Radius of the transition into the bottom of the recess, in mm.',
              },
            } satisfies SectionTranslationSchema<RecessedPocketOpeningCornerRadiusSchema>,
          },
          opticalIllusionPocketOpeningCredit: {
            designBy: 'Design by',
          },
          opticalIllusionPocketOpening: {
            geometry: {
              title: 'Geometry',
              illusionSide: {
                label: 'Lower side',
                tooltip: 'Selects the lower end of the opening; the shape rotates with the cluster.',
              },
              illusionStartInset: {
                label: 'Start inset',
                tooltip:
                  'Distance from the lower-side edge to the start of the diagonal at the front pocket, in mm. Uses the whole cluster.',
              },
              illusionEndInset: {
                label: 'End inset',
                tooltip:
                  'Distance from the upper-side edge to the end of the diagonal at the back pocket, in mm. Uses the whole cluster.',
              },
            } satisfies SectionTranslationSchema<OpticalIllusionPocketOpeningGeometrySchema>,
            cornerRadius: {
              title: 'Corner radius',
              illusionLeadingRadius: {
                label: 'Leading radius',
                tooltip: 'Radius where the leading straight section turns into the diagonal, in mm.',
              },
              illusionTrailingRadius: {
                label: 'Trailing radius',
                tooltip: 'Radius where the diagonal turns into the trailing straight section, in mm.',
              },
            } satisfies SectionTranslationSchema<OpticalIllusionPocketOpeningCornerRadiusSchema>,
          },
          slantedPocketOpening: {
            geometry: {
              title: 'Geometry',
              slantSide: {
                label: 'Lower side',
                tooltip: 'Selects the endpoint moved inward to make this side of the pocket shorter.',
              },
              slantOffset: {
                label: 'Offset',
                tooltip: 'Moves the selected opening endpoint inward by this distance, in mm.',
              },
            } satisfies SectionTranslationSchema<SlantedPocketOpeningOwnSchema>,
          },
          contents: {
            title: 'Placement',
            noItemsCreated: 'No items have been created yet.',
            noItemsAdded: 'No items in this pocket yet.',
            addItem: 'Add',
            noItemsCreatedTooltip: 'Create an item in the Pocket items section of the tree.',
            allItemsAddedTooltip: 'This pocket already contains all existing items.',
            itemsHidden: {
              label: 'Contents are hidden.',
              tooltip:
                'Your changes will not be visible while contents are hidden. Enable Pocket contents in View → Components to show them.',
            } satisfies EditorFieldTranslationSchema,
            itemIds: {
              label: 'Pocket contents',
              tooltip: 'Items placed in this pocket.',
            },
            itemCrossAxisOffset: {
              label: 'Offset',
              tooltip:
                'Offsets the item from the pocket center. Positive values move right for top/bottom openings and down for left/right openings. Negative values move in the opposite direction.',
            },
            itemOpeningOffset: {
              label: 'Lift',
              tooltip:
                'Moves the item from the closed pocket edge toward the opening. Zero rests against the closed edge.',
            },
          } satisfies SectionTranslationSchema<HasPocketItemSchema>,
        },
        stitchLines: {
          components: {
            title: 'Stitching layers',
            entryComponentId: {
              label: 'First pierced',
              tooltip: 'The first material layer pierced by the stitching.',
            },
            exitComponentId: {
              label: 'Last pierced',
              tooltip:
                'The last material layer pierced by the stitching. This layer and all layers between it and the first are included.',
            },
          } satisfies SectionTranslationSchema<HasEntryComponentSchema & HasExitComponentSchema>,
          settings: {
            title: 'Stitching',
            stitchMargin: {
              label: 'Margin',
              tooltip: 'Sets the distance between the stitch line and the edge of the material.',
            },
            stitchHoleLength: {
              label: 'Hole length',
              tooltip: 'Sets the length of each stitch hole.',
            },
            stitchHoleDistance: {
              label: 'Hole spacing',
              tooltip: 'Sets the spacing between consecutive stitch holes.',
            },
            stitchHoleThickness: {
              label: 'Hole thickness',
              tooltip: 'Sets the width of each stitch hole.',
            },
            stitchLineThickness: {
              label: 'Line thickness',
              tooltip: 'Sets how thick the visible stitch line is.',
            },
          } satisfies SectionTranslationSchema<StitchLineCommonConfigSchema>,
          pocketStitching: {
            title: 'Pocket stitch',
            startOffset: {
              label: 'Start offset',
              tooltip:
                'Moves the punching start, where the first stitch hole is placed. Positive values extend the line. Negative values shorten it.',
            },
            endOffset: {
              label: 'End offset',
              tooltip:
                'Moves the punching end, where a stitch hole is not required. Positive values extend the line. Negative values shorten it.',
            },
            stitchDirection: {
              label: 'Punching direction',
              tooltip: 'Changes which way the stitch line runs along the pocket.',
            },
          } satisfies SectionTranslationSchema<HasBasicOffsetsSchema & HasStitchDirectionSchema>,
          sidesAndCorners: {
            title: 'Seam line',
            startOffset: {
              label: 'Offset',
              tooltip:
                'Adjusts the punching start, where the first stitch hole is placed. Positive values extend it in a straight line. Negative values shorten the route across sides and corners along its length. On a fully rounded closed route, positive values shift the start in the punching direction and negative values shift it against that direction.',
            },
            endOffset: {
              label: 'Offset',
              tooltip:
                'Adjusts the punching end, where a stitch hole is not required. Positive values extend it in a straight line. Negative values shorten the route across sides and corners along its length. Ignored on a closed route.',
            },
            stitchDirection: {
              label: 'Punching direction',
              tooltip:
                'Switch between normal and reversed punching direction. The arrow shows the current direction for the selected sides or corner.',
            },
            top: {
              label: 'Top edge',
              tooltip: 'Turns stitching on or off along the top edge.',
            },
            right: {
              label: 'Right edge',
              tooltip: 'Turns stitching on or off along the right edge.',
            },
            bottom: {
              label: 'Bottom edge',
              tooltip: 'Turns stitching on or off along the bottom edge.',
            },
            left: {
              label: 'Left edge',
              tooltip: 'Turns stitching on or off along the left edge.',
            },
            topLeftCorner: {
              label: 'Top-left corner',
              tooltip: 'Turns stitching on or off at the top-left corner.',
            },
            topRightCorner: {
              label: 'Top-right corner',
              tooltip: 'Turns stitching on or off at the top-right corner.',
            },
            bottomRightCorner: {
              label: 'Bottom-right corner',
              tooltip: 'Turns stitching on or off at the bottom-right corner.',
            },
            bottomLeftCorner: {
              label: 'Bottom-left corner',
              tooltip: 'Turns stitching on or off at the bottom-left corner.',
            },
          } satisfies SectionTranslationSchema<
            HasStitchedSidesSchema & HasStitchedCornersSchema & HasBasicOffsetsSchema & HasStitchDirectionSchema
          >,
        },
        project: {
          basic: {
            title: 'General',
            name: {
              label: 'Name',
              tooltip: 'Sets the name shown for this project.',
            },
            filePath: {
              label: 'File path',
              tooltip: 'Shows where this project is saved on your computer.',
            },
          } satisfies SectionTranslationSchema<HasNameSchema>,
          components: {
            title: 'Component colours',
            leatherColor: {
              label: 'Leather colour',
              tooltip: 'Sets the fill colour used to represent leather components.',
            },
            strokeColor: {
              label: 'Outline colour',
              tooltip: 'Sets the outline colour used around leather components.',
            },
            pocketItemColor: {
              label: 'Pocket contents colour',
              tooltip: 'Sets the colour used for cards and banknotes shown inside pockets.',
            },
          } satisfies SectionTranslationSchema<ComponentColorSettingsSchema>,
          stitching: {
            title: 'Stitching colours',
            stitchHoleColor: {
              label: 'Stitch hole colour',
              tooltip: 'Sets the colour used to display stitch holes.',
            },
            stitchLineColor: {
              label: 'Stitch line colour',
              tooltip: 'Sets the colour used to display stitch lines.',
            },
            threadColor: {
              label: 'Thread colour',
              tooltip: 'Sets the colour used to display thread.',
            },
          } satisfies SectionTranslationSchema<StitchingColorSettingsSchema>,
          selection: {
            title: 'Selection colours',
            selectionColor: {
              label: 'Selection colour',
              tooltip: 'Sets the highlight colour for selected components.',
            },
          } satisfies SectionTranslationSchema<SelectionColorSettingsSchema>,
        },
        export: {
          layout: {
            title: 'Layout',
            gap: {
              label: 'Gap',
              tooltip: 'Sets the space left between exported components on the page.',
            },
            padding: {
              label: 'Padding',
              tooltip: 'Sets the empty space left between exported components and the page edges.',
            },
          } satisfies SectionTranslationSchema<ExportLayoutSettingsSchema>,
          content: {
            title: 'Content',
            showNames: {
              label: 'Names',
              tooltip: 'Includes component names in the exported file.',
            },
            showDimensions: {
              label: 'Dimensions',
              tooltip: 'Includes component dimensions in the exported file.',
            },
            showParentNames: {
              label: 'Parent names',
              tooltip: 'Includes the immediate parent’s name below each component’s other labels.',
            },
            childMarkers: {
              label: 'Markers',
              tooltip: 'Adds markers where component edges need to connect. Helpful for marking where to glue.',
            },
            cutHelperDistance: {
              label: 'Cut helpers',
              tooltip:
                'Sets how far outside each component the cut helper outline is drawn. Set it to 0 to hide the outline.',
            },
          } satisfies SectionTranslationSchema<ExportContentSettingsSchema>,
          page: {
            title: 'Page',
            pageless: {
              label: 'Pageless',
              tooltip: 'Keeps all components on one continuous sheet that grows downward.',
            },
            format: {
              label: 'Format',
              tooltip: 'Chooses the exported file format.',
            },
            page: {
              label: 'Paper size',
              tooltip: 'Chooses the paper size used for the export.',
            },
            orientation: {
              label: 'Orientation',
              tooltip: 'Chooses whether the page is portrait or landscape.',
            },
            layout: {
              label: 'Layout',
              tooltip: 'Chooses how exported components are arranged on each page.',
            },
          } satisfies SectionTranslationSchema<ExportPageSettingsSchema>,
        },
      },
      enums: {
        bindings: {
          blockReason: {
            'auto-width': 'Switch width to manual to bind it.',
            'auto-height': 'Switch height to manual to bind it.',
            'auto-layout-gap': 'Switch gap to manual to bind it.',
            'auto-corner-radius': 'Switch corner radii to manual to bind them.',
          } satisfies EnumTranslationSchema<BindingFieldBlockReasonSchema>,
          fields: {
            width: 'Width',
            height: 'Height',
            topLeftRadius: 'Top-left radius',
            topRightRadius: 'Top-right radius',
            bottomLeftRadius: 'Bottom-left radius',
            bottomRightRadius: 'Bottom-right radius',
            layoutOrientation: 'Layout orientation',
            mainAxisAnchor: 'Layout alignment',
            layoutGap: 'Layout gap',
            offAxisAnchor: 'Self alignment',
            topStretch: 'Top stretch',
            rightStretch: 'Right stretch',
            bottomStretch: 'Bottom stretch',
            leftStretch: 'Left stretch',
            pocketStep: 'Pocket spacing',
            orientation: 'Pocket orientation',
            openingId: 'Pocket opening',
            itemCrossAxisOffset: 'Pocket content offset',
            itemIds: 'Pocket contents',
            itemOpeningOffset: 'Pocket content lift',
            tPocketTabWidth: 'T-pocket tab width',
            tPocketTaper: 'T-pocket taper',
            xAnchor: 'Horizontal alignment',
            yAnchor: 'Vertical alignment',
            xOffset: 'X offset',
            yOffset: 'Y offset',
            recessOuterInset: 'Recess outer inset',
            recessInnerOffset: 'Recess inner offset',
            recessOuterRadius: 'Recess outer radius',
            recessInnerRadius: 'Recess inner radius',
            recessDepth: 'Recess depth',
            slantOffset: 'Slant offset',
            slantSide: 'Slant lower side',
            illusionSide: 'Illusion lower side',
            illusionStartInset: 'Illusion start inset',
            illusionEndInset: 'Illusion end inset',
            illusionLeadingRadius: 'Illusion leading radius',
            illusionTrailingRadius: 'Illusion trailing radius',
            stitchMargin: 'Stitch margin',
            stitchHoleLength: 'Stitch hole length',
            stitchHoleDistance: 'Stitch hole spacing',
            stitchHoleThickness: 'Stitch hole thickness',
            stitchLineThickness: 'Stitch line thickness',
            startOffset: 'Stitch start offset',
            endOffset: 'Stitch end offset',
            stitchDirection: 'Stitch direction',
          } satisfies EnumTranslationSchema<BindingFieldNameSchema>,
        },
        globalSettings: {
          theme: {
            light: 'Light',
            dark: 'Dark',
          } satisfies EnumTranslationSchema<ThemeSchema>,
        },
        common: {
          autoDimension: {
            auto: 'Auto',
            manual: 'Manual',
          } satisfies EnumTranslationSchema<AutoDimensionModeSchema>,
          anchor: {
            vertical: {
              start: 'Top',
              middle: 'Centre',
              end: 'Bottom',
            } satisfies EnumTranslationSchema<AnchorSchema>,
            horizontal: {
              start: 'Left',
              middle: 'Centre',
              end: 'Right',
            } satisfies EnumTranslationSchema<AnchorSchema>,
          },
          autoCornerRadius: {
            false: 'Manual',
            true: 'Auto',
          } satisfies EnumTranslationSchema<boolean>,
        },
        components: {
          rootPanelFaceSide: {
            front: 'front',
            back: 'back',
          } satisfies EnumTranslationSchema<RootPanelFaceSideSchema>,
          rootPanelFaceName: {
            front: 'Front face',
            back: 'Back face',
          } satisfies EnumTranslationSchema<RootPanelFaceSideSchema>,
          pocketOpening: {
            straight: 'Straight',
            recessed: 'Recessed',
            slanted: 'Slanted',
            'optical-illusion': 'Optical illusion',
          } satisfies EnumTranslationSchema<PocketOpeningSchema['type']>,
          pocketOpeningSide: {
            start: 'Start',
            end: 'End',
          } satisfies EnumTranslationSchema<PocketOpeningSideSchema>,
          pocketOrientation: {
            up: 'Top',
            down: 'Bottom',
            left: 'Left',
            right: 'Right',
          } satisfies EnumTranslationSchema<PocketOrientationSchema>,
          itemOrientation: {
            landscape: 'Landscape',
            portrait: 'Portrait',
          } satisfies EnumTranslationSchema<OrientationSchema>,
          layoutOrientation: {
            horizontal: 'Horizontal',
            vertical: 'Vertical',
          } satisfies EnumTranslationSchema<LayoutOrientationSchema>,
        },
        export: {
          exportFormats: {
            svg: 'SVG (Vector drawing)',
            pdf: 'PDF (Document)',
            png: 'PNG (Image)',
          } satisfies EnumTranslationSchema<ExportFormatSchema>,
          exportOrientation: {
            portrait: 'Portrait',
            landscape: 'Landscape',
          } satisfies EnumTranslationSchema<OrientationSchema>,
          exportPageLayout: {
            stacked: 'Stacked',
            compact: 'Compact',
          } satisfies EnumTranslationSchema<PageLayoutSchema>,
        },
      },
      controls: {
        stretchBinder: {
          title: 'Stretch bindings',
          label: 'Bindings',
          multipleBindings: 'The edges belong to separate bindings and cannot be edited together here.',
          bindAll: 'Bind all',
          clear: 'Unbind all',
          selectAnother: 'Select another edge to create a binding.',
          save: 'Save',
        },
        radiusBinder: {
          title: 'Radius bindings',
          label: 'Bindings',
          multipleBindings: 'The corners belong to separate bindings and cannot be edited together here.',
          bindAll: 'Bind all',
          clear: 'Unbind all',
          selectAnother: 'Select another corner to create a binding.',
          save: 'Save',
        },
        pocketItemCombobox: {
          noItem: 'None',
          noMatchingValues: 'No matching items.',
        },
        colorSwatchPicker: {
          reset: 'Reset',
        },
        filePicker: {
          browse: 'Browse',
        },
        stitchHoleDistance: {
          noMatchingValues: 'No matching values.',
        },
        selects: {
          notApplicable: 'Not applicable…',
        },
      },
      emptyStates: {
        selectBindingComponent: {
          title: 'Select another component',
          description: 'Select another component, hole or stitch line to choose common properties.',
        },
        selectBindingOpening: {
          title: 'Select another pocket opening',
          description: 'Select another pocket opening to choose common properties.',
        },
        noBindingFields: {
          title: 'No bound fields yet',
          description: 'Choose an object and then a field below to create a binding.',
        },
        missingFrontPocket: {
          title: 'Empty pocket cluster',
          amountPlaceholder: 'Amount',
          description:
            'An empty pocket cluster has no physical parts. Add as many pockets as you like to create a functional pocket layout.',
          actions: {
            one: '1 Pocket',
            two: '2 Pockets',
            three: '3 Pockets',
            pockets: 'Pockets',
          },
          additionalDescription: 'You can change the number of pockets at any time in the tree or this editor.',
        },
      } satisfies Record<string, EmptyStateTranslationSchema>,
    },
    errors: {
      patternNotSupported: 'Pattern editing is not available yet.',
      moduleNotFound: {
        title: 'Assembly not found',
        description: 'The assembly you want to open does not exist.',
      },
      computationFailed: {
        title: 'Unable to compute the assembly',
        description: 'The computation failed. You can retry the same operation.',
        retry: 'Retry',
        back: 'Back to projects',
      },
      noModules: {
        title: 'No assemblies yet',
        description: 'Create a new assembly to start editing.',
      },
    },
  },
  dialogs: {
    projectMigration: {
      title: 'Project migration required',
      description: 'This project was saved in an older format. Migration will update and save it before opening.',
      positiveAction: 'Migrate',
      negativeAction: 'Cancel',
    },
    newerProjectVersion: {
      title: 'Newer project version',
      description: 'This project requires a newer version of the application and cannot be opened here.',
      positiveAction: 'Close',
    },
    editBindings: {
      title: 'Edit bindings',
      commonProperties: 'Common properties',
      bindAll: 'Bind all',
      unbindAll: 'Unbind all',
      positiveAction: 'Save changes',
      bindingGroup: (number: number): string => `Binding ${number}`,
      unboundFields: 'Unbound selected fields',
      reset: 'Reset',
      resetExplanation: 'Discard the manual change requested for this property.',
      externalDisconnections: 'Fields on unselected elements',
      internalDisconnections: 'Other fields on selected elements',
      tags: {
        common: {
          label: '1 shared binding',
          tooltip:
            'The selected fields already share one value. Changing any field updates the other fields in this binding. The list below includes every field in the binding, including fields outside the selection.',
        } satisfies StatusTagTranslationSchema,
        partial: (bound: number, unbound: number): StatusTagTranslationSchema => ({
          label: `${bound} bound ${bound === 1 ? 'field' : 'fields'}, ${unbound} unbound`,
          tooltip:
            'Only some selected fields belong to a binding. Fields in the same binding change together. Unbound fields can be changed independently. The groups and unbound selected fields are listed below.',
        }),
        separate: (count: number): StatusTagTranslationSchema => ({
          label: `${count} separate ${count === 1 ? 'binding' : 'bindings'}`,
          tooltip:
            'The selected fields belong to separate bindings. Fields within each group follow each other, but changing one group does not update another. The selected fields do not all share a single binding.',
        }),
        otherProperty: (count: number): StatusTagTranslationSchema => ({
          label: `${count} ${count === 1 ? 'binding' : 'bindings'} to other properties`,
          tooltip:
            'Some selected fields are bound to differently named properties, such as width to height. The selected properties do not all share a single binding. The groups below show exactly which fields follow each other, followed by any unbound selected fields.',
        }),
        blockers: (count: number): StatusTagTranslationSchema => ({
          label: `${count} ${count === 1 ? 'blocker' : 'blockers'}`,
          tooltip:
            'The fields below are calculated automatically, so their bindings cannot be changed here. Switch them to manual values first. The affected fields and reasons are:',
        }),
        created: (count: number): StatusTagTranslationSchema => ({
          label: `${count} ${count === 1 ? 'binding will' : 'bindings will'} be created`,
          tooltip:
            'The selected fields below will share one binding and receive a common value. Changing any of these fields will then update the others. Affected fields:',
        }),
        removed: (count: number): StatusTagTranslationSchema => ({
          label: `${count} ${count === 1 ? 'field will' : 'fields will'} be unbound`,
          tooltip:
            'The selected fields below will be removed from their existing bindings. They can then be changed independently of each other and of the other fields in their former bindings. Fields being unbound:',
        }),
        disconnections: (count: number): StatusTagTranslationSchema => ({
          label: `${count} additional ${count === 1 ? 'connection will' : 'connections will'} be removed`,
          tooltip:
            'The requested change will also disconnect the selected fields from the former fields below. They will no longer follow each other. Connections between the listed fields that are not affected by the requested changes are preserved.',
        }),
      },
      blockReasons: {
        'auto-width': 'Width is calculated automatically.',
        'auto-height': 'Height is calculated automatically.',
        'auto-layout-gap': 'Gap is calculated automatically.',
        'auto-corner-radius': 'Corner radius is calculated automatically.',
      },
    },
    cloneComponent: {
      title: 'Clone component',
      positiveAction: 'Clone',
      sections: {
        children: {
          title: 'Components',
          options: {
            clone: {
              label: 'Clone',
              tooltip: 'Clone this component. Its children can be selected separately.',
              headerTooltip: 'Clone all components in this list.',
            },
            ignore: {
              label: 'Skip',
              tooltip: 'Skip this component and its descendants.',
              headerTooltip:
                'Skip all optional components. The source component and front pockets of selected pocket clusters remain selected.',
            },
          },
        } satisfies CloneComponentDialogSectionTranslationSchema<CloneRelatedModelActionSchema>,
        holes: {
          title: 'Holes',
          options: {
            clone: {
              label: 'Clone',
              tooltip: 'Clone this hole on its cloned component.',
              headerTooltip: 'Clone all listed holes belonging to the selected components.',
            },
            ignore: {
              label: 'Skip',
              tooltip: 'Skip this hole.',
              headerTooltip: 'Skip all listed holes.',
            },
          },
        } satisfies CloneComponentDialogSectionTranslationSchema<CloneRelatedModelActionSchema>,
        stitchLines: {
          title: 'Stitch lines',
          options: {
            clone: {
              label: 'Clone',
              tooltip: 'Clone this stitch line.',
              headerTooltip: 'Clone all listed stitch lines belonging to selected components and holes.',
            },
            ignore: {
              label: 'Skip',
              tooltip: 'Skip this stitch line.',
              headerTooltip: 'Skip all listed stitch lines.',
            },
          },
        } satisfies CloneComponentDialogSectionTranslationSchema<CloneRelatedModelActionSchema>,
        pocketOpenings: {
          title: 'Pocket openings',
          options: {
            clone: {
              label: 'Clone',
              tooltip: 'Clone this pocket opening and assign it to the cloned pockets that use it.',
              headerTooltip:
                'Clone all listed pocket openings and assign them to the cloned pockets. Each shared opening is cloned once.',
            },
            'keep-original': {
              label: 'Original',
              tooltip: 'Keep the original pocket opening assigned to the cloned pockets that use it.',
              headerTooltip:
                'Keep the original pocket openings assigned to all cloned pockets. No pocket openings are cloned.',
            },
            'set-to-default': {
              label: 'Default',
              tooltip: 'Assign the default pocket opening to the cloned pockets that use this opening.',
              headerTooltip: 'Assign the default pocket opening to all cloned pockets. No pocket openings are cloned.',
            },
          },
        } satisfies CloneComponentDialogSectionTranslationSchema<ClonePocketOpeningActionSchema>,
        pocketItems: {
          title: 'Pocket items',
          options: {
            'keep-original': {
              label: 'Original',
              tooltip: 'Keep this item in the cloned pockets that use it.',
              headerTooltip: 'Keep all listed items in their cloned pockets.',
            },
            ignore: {
              label: 'Skip',
              tooltip: 'Leave this item out of the cloned pockets.',
              headerTooltip: 'Leave all listed items out of the cloned pockets.',
            },
          },
        } satisfies CloneComponentDialogSectionTranslationSchema<ClonePocketItemActionSchema>,
        bindings: {
          title: 'Bindings',
          options: {
            ignore: {
              label: 'Skip',
              tooltip: 'Do not apply this binding to the cloned elements.',
              headerTooltip: 'Do not copy any bindings. The cloned elements will remain unbound.',
            },
            'bind-separately': {
              label: 'To new',
              tooltip: 'Duplicate this binding, and use it on the cloned counterparts of the elements it belongs to.',
              headerTooltip:
                'Create separate bindings for each existing binding, and use them on the cloned counterparts of the elements they currently belong to.',
            },
            'add-to-existing': {
              label: 'To existing',
              tooltip: 'Use this existing binding to bind the cloned elements to their originals.',
              headerTooltip: 'Use all applicable existing bindings to bind the cloned elements to their originals.',
            },
          },
        } satisfies CloneComponentDialogSectionTranslationSchema<CloneRelatedBindingActionSchema>,
      } satisfies Record<CloneSectionKey, CloneComponentDialogSectionTranslationSchema>,
    },
    globalSettings: {
      title: 'Settings',
      positiveAction: 'OK',
    },
    export: {
      title: 'Export',
      positiveAction: 'Export',
      preview: 'Preview',
      preparationFailed: {
        title: 'Unable to prepare export',
        description: 'The project could not be calculated. Try preparing the export again.',
        action: 'Recalculate',
      },
      errors: {
        oversizedComponents: 'The following components do not fit on the selected page with the current settings:',
        exportFailed: 'The export failed.',
      },
    },
    license: {
      title: 'Licence',
      positiveAction: 'OK',
    },
    scaling: {
      title: 'Scaling',
      description:
        'Hold a ruler up to your screen and use the slider to make the ruler shown on screen 10 cm long. This will make the graphics appear at the correct scale.',
      positiveAction: 'Apply',
    },
    createProject: {
      title: 'Create new project',
      positiveAction: 'Create',
      errors: {
        saveFailed: 'Failed to save project.',
      },
    },
    unsavedChangesGuard: {
      title: 'Unsaved changes',
      description: 'Do you want to save your changes before leaving?',
      positiveAction: 'Save',
      negativeAction: 'Continue without saving',
    },
    editDialog: {
      negativeAction: 'Cancel',
    },
  } satisfies Record<string, DialogTranslationSchema>,
  nativeDialogs: {
    openProjectPath: {
      title: 'Open project',
      positiveAction: 'Open',
      extensionName: 'Gomb JSON files',
    },
    saveProjectPath: {
      title: 'Save project',
      positiveAction: 'Save',
      extensionName: 'Gomb JSON files',
    },
    saveProjectAsPath: {
      title: 'Save project',
      positiveAction: 'Save',
      extensionName: 'Gomb JSON files',
    },
    createProjectPath: {
      title: 'Select project file location',
      positiveAction: 'Select',
      extensionName: 'Gomb JSON files',
    },
  } satisfies Record<string, NativeDialogTranslationSchema>,
  defaultNames: {
    'pocket-item': 'Pocket item',
    'project': 'Project',
    'assembly': 'Assembly',
    'root-panel-face': 'Face',
    'root-panel-face-binding-field': 'Face binding field',
    'root-panel': 'Assembly',
    'panel': 'Panel',
    'guide': 'Guide',
    'pocket-cluster': 'Pocket cluster',
    'front-pocket': 'Front pocket',
    't-pocket': 'T-pocket',
    't-pocket-stitch-line': 'Pocket stitching',
    'component-bounds-stitch-line': 'Stitching',
    'hole': 'Hole',
    'straight-pocket-opening': 'Straight',
    'recessed-pocket-opening': 'Recessed',
    'slanted-pocket-opening': 'Slanted',
    'optical-illusion-pocket-opening': 'Optical illusion',
    'equal-binding': 'Equality',
    'pocket-item-binding-field': 'Field',
    'root-panel-binding-field': 'Field',
    'panel-binding-field': 'Field',
    'guide-binding-field': 'Field',
    'pocket-cluster-binding-field': 'Field',
    'front-pocket-binding-field': 'Field',
    't-pocket-binding-field': 'Field',
    'hole-binding-field': 'Field',
    'recessed-binding-field': 'Field',
    'slanted-binding-field': 'Field',
    'optical-illusion-binding-field': 'Field',
    'component-bounds-stitch-line-binding-field': 'Field',
    't-pocket-stitch-line-binding-field': 'Field',
  } satisfies Record<IdPrefixSchema, string>,
  data: {
    pocketItemGroups: {
      cards: 'Cards',
      'african-banknotes': 'Banknotes - Africa',
      'asian-banknotes': 'Banknotes - Asia',
      'european-banknotes': 'Banknotes - Europe',
      'north-american-banknotes': 'Banknotes - North America',
      'oceanian-banknotes': 'Banknotes - Australia and Oceania',
      'south-american-banknotes': 'Banknotes - South America',
    } satisfies Record<Exclude<TranslatedPocketItemTemplateGroupIdSchema, 'custom'>, string>,
    colors: {
      black: 'Black',
      darkGray: 'Dark grey',
      mediumGray: 'Medium grey',
      lightGray: 'Light grey',
      white: 'White',
      darkBrown: 'Dark brown',
      mediumBrown: 'Medium brown',
      lightBrown: 'Light brown',
      natural: 'Natural',
      bone: 'Bone',
      burgundy: 'Burgundy',
      red: 'Red',
      pink: 'Pink',
      orange: 'Orange',
      yellow: 'Yellow',
      navy: 'Navy',
      indigo: 'Indigo',
      mediumBlue: 'Medium blue',
      lightBlue: 'Light blue',
      purple: 'Purple',
      darkGreen: 'Dark green',
      olive: 'Olive',
      mediumGreen: 'Medium green',
      lightGreen: 'Light green',
      cyan: 'Cyan',
      selectionBlue: 'Blue',
      selectionGreen: 'Green',
      selectionOrange: 'Orange',
      selectionYellow: 'Yellow',
      selectionWhite: 'White',
      transparent: 'Transparent',
    } satisfies Record<ColorKey, string>,
    pocketItemTemplates: {
      // Cards
      'ID-1': 'Bank card',
      'ID-2': 'Large identity card',
      'ID-3': 'Passport',

      // Currencies
      AED: 'United Arab Emirates Dirham',
      AFN: 'Afghan Afghani',
      ALL: 'Albanian Lek',
      AMD: 'Armenian Dram',
      AOA: 'Angolan Kwanza',
      ARS: 'Argentine Peso',
      AUD: 'Australian Dollar',
      AWG: 'Aruban Florin',
      AZN: 'Azerbaijani Manat',
      BAM: 'Bosnia-Herzegovina Mark',
      BBD: 'Barbadian Dollar',
      BDT: 'Bangladeshi Taka',
      BHD: 'Bahraini Dinar',
      BIF: 'Burundian Franc',
      BMD: 'Bermudan Dollar',
      BND: 'Brunei Dollar',
      BOB: 'Bolivian Boliviano',
      BRL: 'Brazilian Real',
      BSD: 'Bahamian Dollar',
      BTN: 'Bhutanese Ngultrum',
      BWP: 'Botswanan Pula',
      BYN: 'Belarusian Ruble',
      BZD: 'Belize Dollar',
      CAD: 'Canadian Dollar',
      CDF: 'Congolese Franc',
      CHF: 'Swiss Franc',
      CLP: 'Chilean Peso',
      CNY: 'Chinese Yuan',
      COP: 'Colombian Peso',
      CRC: 'Costa Rican Colón',
      CUP: 'Cuban Peso',
      CVE: 'Cape Verdean Escudo',
      CZK: 'Czech Koruna',
      DJF: 'Djiboutian Franc',
      DKK: 'Danish Krone',
      DOP: 'Dominican Peso',
      DZD: 'Algerian Dinar',
      EGP: 'Egyptian Pound',
      ERN: 'Eritrean Nakfa',
      ETB: 'Ethiopian Birr',
      EUR: 'Euro',
      FJD: 'Fijian Dollar',
      FKP: 'Falkland Islands Pound',
      GBP: 'British Pound',
      GEL: 'Georgian Lari',
      GHS: 'Ghanaian Cedi',
      GIP: 'Gibraltar Pound',
      GMD: 'Gambian Dalasi',
      GNF: 'Guinean Franc',
      GTQ: 'Guatemalan Quetzal',
      GYD: 'Guyanese Dollar',
      HKD: 'Hong Kong Dollar',
      HNL: 'Honduran Lempira',
      HTG: 'Haitian Gourde',
      HUF: 'Hungarian Forint',
      IDR: 'Indonesian Rupiah',
      ILS: 'Israeli New Shekel',
      INR: 'Indian Rupee',
      IQD: 'Iraqi Dinar',
      IRR: 'Iranian Rial',
      ISK: 'Icelandic Króna',
      JMD: 'Jamaican Dollar',
      JOD: 'Jordanian Dinar',
      JPY: 'Japanese Yen',
      KES: 'Kenyan Shilling',
      KGS: 'Kyrgyz Som',
      KHR: 'Cambodian Riel',
      KMF: 'Comorian Franc',
      KPW: 'North Korean Won',
      KRW: 'South Korean Won',
      KWD: 'Kuwaiti Dinar',
      KYD: 'Cayman Islands Dollar',
      KZT: 'Kazakhstani Tenge',
      LAK: 'Laotian Kip',
      LBP: 'Lebanese Pound',
      LKR: 'Sri Lankan Rupee',
      LRD: 'Liberian Dollar',
      LSL: 'Lesotho Loti',
      LYD: 'Libyan Dinar',
      MAD: 'Moroccan Dirham',
      MDL: 'Moldovan Leu',
      MGA: 'Malagasy Ariary',
      MKD: 'Macedonian Denar',
      MMK: 'Myanmar Kyat',
      MNT: 'Mongolian Tugrik',
      MOP: 'Macanese Pataca',
      MRU: 'Mauritanian Ouguiya',
      MUR: 'Mauritian Rupee',
      MVR: 'Maldivian Rufiyaa',
      MWK: 'Malawian Kwacha',
      MXN: 'Mexican Peso',
      MYR: 'Malaysian Ringgit',
      MZN: 'Mozambican Metical',
      NAD: 'Namibian Dollar',
      NGN: 'Nigerian Naira',
      NIO: 'Nicaraguan Córdoba',
      NOK: 'Norwegian Krone',
      NPR: 'Nepalese Rupee',
      NZD: 'New Zealand Dollar',
      OMR: 'Omani Rial',
      PEN: 'Peruvian Sol',
      PGK: 'Papua New Guinean Kina',
      PHP: 'Philippine Peso',
      PKR: 'Pakistani Rupee',
      PLN: 'Polish Zloty',
      PYG: 'Paraguayan Guarani',
      QAR: 'Qatari Riyal',
      RON: 'Romanian Leu',
      RSD: 'Serbian Dinar',
      RUB: 'Russian Ruble',
      RWF: 'Rwandan Franc',
      SAR: 'Saudi Riyal',
      SBD: 'Solomon Islands Dollar',
      SCR: 'Seychellois Rupee',
      SDG: 'Sudanese Pound',
      SEK: 'Swedish Krona',
      SGD: 'Singapore Dollar',
      SHP: 'St. Helena Pound',
      SLE: 'Sierra Leonean Leone',
      SOS: 'Somali Shilling',
      SRD: 'Surinamese Dollar',
      SSP: 'South Sudanese Pound',
      STN: 'São Tomé & Príncipe Dobra',
      SYP: 'Syrian Pound',
      SZL: 'Swazi Lilangeni',
      THB: 'Thai Baht',
      TJS: 'Tajikistani Somoni',
      TMT: 'Turkmenistani Manat',
      TND: 'Tunisian Dinar',
      TOP: "Tongan Pa'anga",
      TRY: 'Turkish Lira',
      TTD: 'Trinidad & Tobago Dollar',
      TWD: 'New Taiwan Dollar',
      TZS: 'Tanzanian Shilling',
      UAH: 'Ukrainian Hryvnia',
      UGX: 'Ugandan Shilling',
      USD: 'US Dollar',
      UYU: 'Uruguayan Peso',
      UZS: 'Uzbekistani Som',
      VES: 'Venezuelan Bolívar',
      VND: 'Vietnamese Dong',
      VUV: 'Vanuatu Vatu',
      WST: 'Samoan Tala',
      XAF: 'Central African CFA Franc',
      XCD: 'East Caribbean Dollar',
      XCG: 'Caribbean Guilder',
      XOF: 'West African CFA Franc',
      XPF: 'CFP Franc',
      YER: 'Yemeni Rial',
      ZAR: 'South African Rand',
      ZMW: 'Zambian Kwacha',
      ZWG: 'Zimbabwean Gold',

      // Custom
      custom: 'Custom',
    } satisfies Record<PocketItemTemplateIdSchema, string>,
  },
  validation: {
    name: {
      empty: 'Name cannot be empty.',
      duplicate: 'This name is already in use.',
    },
    number: {
      invalidFormat: 'Invalid number format.',
      integerOnly: 'Only whole numbers are allowed.',
      minimumExclusive: (value: string) => `Value must be greater than ${value}.`,
      minimumInclusive: (value: string) => `Minimum value: ${value}.`,
      maximumExclusive: (value: string) => `Value must be less than ${value}.`,
      maximumInclusive: (value: string) => `Maximum value: ${value}.`,
      step: (value: string) => `Step: ${value}.`,
    },
    primitive: {
      required: 'This value is required.',
      invalid: 'Invalid value.',
    },
    hexColor: {
      invalid: 'Invalid hexadecimal colour.',
    },
    file: {
      existing: 'A file already exists at this path.',
      invalid: 'The specified path is invalid or not writable.',
      validationFailed: 'The file path could not be validated.',
    },
  },
  limits: {
    pocketOpeningAffectedPockets: (pocketNames: readonly string[]): string => `(${pocketNames.join(', ')})`,
    reasons: {
      'stitch-offset-exceeds-route-length': (value: string): string =>
        `The offsets must leave a positive route length when geometry exists (minimum offset: ${value} mm).`,
      'cluster-size-and-pocket-count': (value: string): string =>
        `The cluster size and pocket count limit the spacing to ${value} mm.`,
      't-pocket-tab-width-exceeds-half-width': (value: string): string =>
        `The shoulder inset applies inward from both sides, so it cannot exceed ${value} mm.`,
      't-pocket-taper-exceeds-half-width': (value: string): string =>
        `The bottom taper applies inward from both sides, so it cannot exceed ${value} mm.`,
      'stretch-component-size': (value: string): string =>
        `The component size sets the minimum stretch to ${value} mm.`,
      'stretch-opposite-edge': (value: string): string => `The opposite edge sets the minimum stretch to ${value} mm.`,
      'parent-corner-radius': (value: string): string => `The parent corner requires a radius of at least ${value} mm.`,
      'corner-radius-exceeds-edge-length': (value: string): string =>
        `The available edge length limits the radius to ${value} mm.`,
      'corner-radii-share-edge': (value: string): string => `The adjacent corner limits the radius to ${value} mm.`,
      'pocket-opening-corner-radius-ignored': (): string => 'Corner rounding is ignored on the pocket opening side.',
      'pocket-opening-width': (value: string): string =>
        `The available opening width limits this value to ${value} mm.`,
      'pocket-opening-boundary': (value: string): string => `The pocket outline limits this value to ${value} mm.`,
      'pocket-opening-depth': (value: string): string => `The pocket depth limits the recess depth to ${value} mm.`,
      'optical-illusion-pocket-opening-insets-share-width': (value: string): string =>
        `The opening width and the opposite inset limit this inset to ${value} mm.`,
      'optical-illusion-pocket-opening-radius-exceeds-leading-length': (value: string): string =>
        `The leading straight section limits the radius to ${value} mm.`,
      'optical-illusion-pocket-opening-radius-exceeds-trailing-length': (value: string): string =>
        `The trailing straight section limits the radius to ${value} mm.`,
      'optical-illusion-pocket-opening-radii-share-slanted-length': (value: string): string =>
        `The two rounded transitions share the diagonal and limit this radius to ${value} mm.`,
      'slanted-pocket-opening-offset-exceeds-pocket': (value: string): string =>
        `The pocket shape limits the offset to ${value} mm.`,
    } satisfies Record<LimitReasonSchema, (value: string) => string>,
  },
  formatters: {
    size: (size: string) => `${size}mm`,
    dimensions: (width: string, height: string) => `${width}mm × ${height}mm`,
    dimensionsShort: (width: string, height: string) => `${width}×${height}`,
    timeago: (date: number): string => format(date, language),
    number: {
      max2: (value: number) => numberFormats.max[2].format(value),
      max1: (value: number) => numberFormats.max[1].format(value),
      fixed2: (value: number): string => numberFormats.fixed[2].format(value),
    },
  },
}
