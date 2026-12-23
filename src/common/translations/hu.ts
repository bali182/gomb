import { format, register } from 'timeago.js'
import hu from 'timeago.js/lib/lang/hu'
import type { BindingFieldAdderState } from '../components/binding-editors/bindingFieldUtils'
import type { BindingFieldBlockReasonSchema } from '../schemas/bindings'
import type { RootPanelFaceSideSchema } from '../schemas/components'
import type {
  HasEntryComponentSchema,
  HasExitComponentSchema,
  StitchLineCommonConfigSchema,
} from '../schemas/stitching'
import type {
  EditorFieldTranslations,
  EnumTranslationSchema,
  SectionTranslationSchema,
  StatusTagTranslationSchema,
} from '../schemas/translation'

import { GOMB_EXTENSION } from '../constants/fileExtensions'
import type { LimitReasonSchema } from '../schemas/limits'
import type { ColorSettingsSchema, LanguageSchema } from '../schemas/settings'
import type { TranslationSchema } from './translationSchema'

const language: LanguageSchema = 'hu-HU'

register(language, hu)

const numberFormats = {
  max: {
    1: new Intl.NumberFormat(language, { maximumFractionDigits: 1 }),
    2: new Intl.NumberFormat(language, { maximumFractionDigits: 2 }),
  },
  fixed: {
    2: new Intl.NumberFormat(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  },
}

export const HU = {
  app: {
    title: 'Gomb',
    subtitle: 'Egyszerű alkalmazás bőrdíszműves projektek tervezéséhez.',
  },
  projects: {
    dropzone: {
      dropProjectFile: `Projektfájl (.${GOMB_EXTENSION}) megnyitásához húzd ide.`,
    },
    buttons: {
      createProject: 'Projekt létrehozása',
      openProject: 'Projekt megnyitása',
      migrateProject: 'Migrál',
    },
    actions: {
      delete: 'Törlés',
    },
    recents: {
      searchPlaceholder: 'Keresés…',
      remove: 'Eltávolítás a legutóbbi projektek közül. A projektfájl nem törlődik.',
      newerProjectVersion: 'A migrációhoz az alkalmazás újabb verziója szükséges.',
      empty: {
        noProjects: {
          title: 'Még nincs projekted',
          description: 'Hozz létre egy új projektet a kezdéshez.',
        },
        noSearchResults: {
          title: 'Nincs találat',
          description: 'Próbálj másik keresési kifejezést.',
        },
      },
    },
    errors: {
      notFound: {
        title: 'A projekt nem található',
        description: 'A megnyitni kívánt projekt nem létezik.',
      },
      openFailed: {
        title: 'Hiba!',
        description:
          'A projektfájl olvasása vagy feldolgozása nem sikerült. A tartalma sérült vagy ezzel a verzióval nem kompatibilis lehet.',
        back: 'Vissza',
      },
    },
  },
  project: {
    subProjectTypes: {
      assembly: 'Összeállítási terv',
      // pattern: 'Szabásminta',
    },
    rootPanelFaces: {
      flip: 'Fordítás',
    },
    computing: 'Számítás folyamatban…',
    tree: {
      sections: {
        components: 'Elemek',
        pocketItems: 'Zsebtartalom',
        pocketOpenings: 'Zsebnyílások',
        bindings: 'Kötések',
      },
      noPocketItems: {
        title: 'Még nincs zsebtartalom.',
        description: 'A Létrehozás gombbal választhatsz sablont.',
      },
      noBindings: {
        title: 'Még nincs kötés',
        description: 'A Létrehozás gombbal adhatsz hozzá kötést.',
      },
      noModuleSelected: {
        title: 'Nincs kiválasztott terv',
        description: 'Válassz vagy hozz létre egy tervet.',
      },
    },
    toast: {
      migrationFailed: 'A projekt migrálása vagy visszamentése nem sikerült.',
      dropProjectFileInvalidExtension: `Csak .${GOMB_EXTENSION} projektfájlt lehet megnyitni.`,
      dropProjectFileMultipleFiles: 'Egyszerre csak egy projektfájlt dobj be.',
      openFailed: 'A projekt megnyitása nem sikerült.',
      saveFailed: 'A projekt mentése nem sikerült.',
      saveSucceeded: 'Mentve.',
    },
    export: {
      pageName: (name: string, pageNumber: number): string => `${name}-${String(pageNumber).padStart(3, '0')}`,
    },
    menus: {
      file: {
        name: 'Fájl',
        file: {
          name: 'Fájl',
          open: 'Megnyitás',
          save: 'Mentés',
          saveAs: 'Mentés másként',
        },
        export: {
          name: 'Projekt exportálása',
          export: 'Exportálás',
        },
        download: {
          name: 'Projekt letöltése',
          download: 'Letöltés',
        },
      },
      edit: {
        name: 'Szerkesztés',
        measurement: {
          name: 'Mérés',
          measurement: 'Mérés',
        },
        history: {
          name: 'Előzmények',
          undo: 'Visszavonás',
          redo: 'Újra',
        },
        increment: {
          name: 'Lépésköz',
          small: 'Kicsi',
          default: 'Alapértelmezett',
          stitch: 'Öltésméret',
        },
      },
      view: {
        name: 'Nézet',
        components: {
          name: 'Komponensek',
          componentDimensionsVisible: 'Méretek láthatósága',
          pocketItemsVisible: 'Zsebek tartalma',
        },
        scaling: {
          name: 'Méretarány',
          scaling: 'Méretarány beállítása',
        },
        stitching: {
          name: 'Varrás',
          stitchLinesVisible: 'Vonalak láthatósága',
          stitchHolesVisible: 'Lyukak láthatósága',
          stitchHoleFootprintVisible: 'Helyigény láthatósága',
          stitchesVisible: 'Cérna láthatósága',
          stitchCountVisible: 'Lyukszám láthatósága',
        },
      },
      about: {
        name: 'Névjegy',
        resources: {
          name: 'Források',
          viewSourceCode: 'Forráskód megtekintése',
          reportIssue: 'Hiba jelentése',
          viewLicense: 'Licenc megtekintése',
        },
        downloadApp: {
          name: 'Alkalmazás letöltése',
          downloadApp: 'Letöltés',
        },
      },
    },
    editors: {
      faceLayoutTitle: (name: string): string => `${name} elrendezése`,
      tabs: {
        components: {
          layout: 'Elrendezés',
          contents: 'Tartalom',
          pockets: 'Zsebek',
        },
        stitchLines: {
          settings: 'Beállítások',
          overrides: 'Felülírások',
        },
        project: {
          stitching: 'Varrás',
          colors: 'Színek',
          stroke: 'Körvonal',
        },
      },
      pocketOpeningPreview: {
        description: 'A zseb tényleges alakja a méreteitől és az elrendezésétől függ.',
      },
      actions: {
        bindings: {
          add: 'Létrehozás',
        },
        pocketItems: {
          add: 'Létrehozás',
          rotate: 'Forgatás',
          searchTemplates: 'Sablon keresése…',
        },
        pocketOpenings: {
          add: 'Létrehozás',
          edit: 'Zsebnyílás szerkesztése',
          setDefault: 'Beállítás alapértelmezettként',
        },
        common: {
          clone: 'Duplikálás',
          editBindings: 'Kötések szerkesztése',
          deleteBindings: 'Kötések bontása',
          delete: 'Törlés',
          flipHorizontal: 'Vízszintes tükrözés',
          flipVertical: 'Függőleges tükrözés',
        },
        components: {
          addPanel: 'Panel hozzáadása',
          addGuide: 'Pozícionáló hozzáadása',
          addRootPanel: 'Összeállítási terv hozzáadása',
          addPocketCluster: 'Zsebcsoport hozzáadása',
          addFrontPocket: 'Elülső zseb hozzáadása',
          addTPocket: 'T-zseb hozzáadása',
          addHole: 'Lyuk hozzáadása',
          addStitching: 'Varrás hozzáadása',
          addPocketStitching: 'Zsebvarrás hozzáadása',
          exportToPng: 'Exportálás PNG-be',
        },
        holes: {
          addStitching: 'Varrás hozzáadása',
        },
      },
      sections: {
        bindings: {
          title: 'Kötések',
          empty: 'Üres',
          addFields: {
            title: 'Mezők hozzáadása',
            firstFieldTitle: 'Válaszd ki a kötés első mezőjét',
            components: 'Komponensek',
            pocketOpenings: 'Zsebnyílások',
            modelId: {
              label: 'Elem',
              tooltip: 'Válaszd ki, melyik elem mezőjét szeretnéd használni.',
              placeholder: 'Válassz elemet…',
            },
            property: {
              label: 'Tulajdonság',
              tooltip: 'Csak a megfelelő, más kötésben még nem szereplő mezők jelennek meg.',
              placeholder: 'Mező…',
            },
            noMatches: 'Nincs megfelelő mező vagy elem',
          } satisfies SectionTranslationSchema<BindingFieldAdderState>,
          linkedAuto: 'Ez a mező kötésben szerepel. Az automatikus módhoz előbb bontsd a mező kötését.',
        },
        globalSettings: {
          app: {
            title: 'Általános',
            theme: { label: 'Téma' },
            language: { label: 'Nyelv' },
          },
        },
        common: {
          cornerRadius: {
            title: 'Saroklekerekítés',
            autoCornerRadius: {
              placeholder: 'Auto',
              tooltip: 'A varrásvonal lekerekítése az általa követett komponens sarkaihoz igazodik.',
            },
            measurement: {
              label: 'Méretezés',
              tooltip: 'Az egyes sarkok lekerekítését állítja be.',
            },
            topLeftRadius: {
              label: 'Bal felső sarok',
              tooltip: 'A bal felső sarok lekerekítését állítja be.',
            },
            topRightRadius: {
              label: 'Jobb felső sarok',
              tooltip: 'A jobb felső sarok lekerekítését állítja be.',
            },
            bottomLeftRadius: {
              label: 'Bal alsó sarok',
              tooltip: 'A bal alsó sarok lekerekítését állítja be.',
            },
            bottomRightRadius: {
              label: 'Jobb alsó sarok',
              tooltip: 'A jobb alsó sarok lekerekítését állítja be.',
            },
          },
          size: {
            title: 'Méret',
            width: {
              label: 'Szélesség',
              tooltip: 'Ennek a komponensnek a teljes szélességét állítja be.',
            },
            height: {
              label: 'Magasság',
              tooltip: 'Ennek a komponensnek a teljes magasságát állítja be.',
            },
          },
        },
        components: {
          position: {
            title: 'Pozíció',
            xAnchor: {
              label: 'Vízszintes igazítás',
              tooltip: 'Beállítja, hogy az elem a szülőkomponens bal, középső vagy jobb oldalához igazodjon.',
            },
            xOffset: {
              label: 'X eltolás',
              tooltip: 'A kiválasztott igazítástól vízszintesen mozdítja el az elemat.',
            },
            yAnchor: {
              label: 'Függőleges igazítás',
              tooltip: 'Beállítja, hogy az elem a szülőkomponens felső, középső vagy alsó oldalához igazodjon.',
            },
            yOffset: {
              label: 'Y eltolás',
              tooltip: 'A kiválasztott igazítástól függőlegesen mozdítja el az elemat.',
            },
          },

          anchor: {
            title: 'Igazítás',
            heightFill: {
              label: 'Kitöltött magasságnál nincs mit igazítani.',
              tooltip:
                'A komponens kitölti a szülő magasságát, ezért a felső, középső és alsó igazítás ugyanoda helyezné. Az igazításhoz válts fix magasságra.',
            },
            widthFill: {
              label: 'Kitöltött szélességnél nincs mit igazítani.',
              tooltip:
                'A komponens kitölti a szülő szélességét, ezért a bal, középső és jobb igazítás ugyanoda helyezné. Az igazításhoz válts fix szélességre.',
            },
            offAxisAnchor: {
              label: 'Igazítás',
              tooltip: 'A komponens helyét állítja be a szülőkomponens elején, közepén vagy végén.',
            },
          },
          autoSize: {
            title: 'Méret',
            stretchActive: 'A méretkorrekció aktív!',
            width: {
              label: 'Szélesség',
              placeholder: 'Kitöltés',
              tooltip: 'Rögzített szélességet állít be. A Kitöltés a komponenst a szülőjéhez igazítja.',
            },
            height: {
              label: 'Magasság',
              placeholder: 'Kitöltés',
              tooltip: 'Rögzített magasságot állít be. A Kitöltés a komponenst a szülőjéhez igazítja.',
            },
            autoWidth: {
              tooltip: 'A komponens szélességét a szülőjéhez igazítja.',
            },
            autoHeight: {
              tooltip: 'A komponens magasságát a szülőjéhez igazítja.',
            },
          },
          layout: {
            title: 'Elrendezés',
            mainAxisAnchor: {
              label: 'Igazítás',
              tooltip:
                'A gyerekek teljes csoportját igazítja az elrendezés irányában, a sorrendjük megváltoztatása nélkül.',
            },
            layoutOrientation: {
              label: 'Irány',
              tooltip: 'A gyermekkomponenseket vízszintes sorba vagy függőleges oszlopba rendezi.',
            },
            layoutGap: {
              label: 'Köz',
              placeholder: 'Kitöltés',
              tooltip:
                'Rögzített távolságot állít be a gyermekkomponensek között. A Kitöltés a panel kitöltéséhez igazítja a távolságokat.',
            },
            autoLayoutGap: {
              tooltip: 'A gyermekkomponensek közötti távolságokat a panel kitöltéséhez igazítja.',
            },
            fillChild: {
              label: 'Egy gyerek kitölti a fennmaradó helyet.',
              tooltip:
                'Egy gyerek az elrendezés irányában Kitöltésre van állítva, ezért a csoport igazítása nem állítható. Az igazításhoz állíts be minden gyereknek fix méretet ebben az irányban.',
            },
            fillGap: {
              label: 'A köz kitölti a fennmaradó helyet.',
              tooltip:
                'A köz Kitöltésre van állítva, ezért a csoport igazítása nem állítható. Az igazításhoz válts fix közre.',
            },
            fillChildAndGap: {
              label: 'Egy gyerek és a köz kitölti a fennmaradó helyet.',
              tooltip:
                'Egy gyerek és a köz is Kitöltésre van állítva, ezért a csoport igazítása nem állítható. Az igazításhoz adj a gyerekeknek fix méretet az elrendezés irányában, és válts fix közre.',
            },
          },
          stretch: {
            title: 'Méretkorrekció',
            horizontal: {
              label: 'Vízszintes',
              tooltip: 'A bal és jobb élt mozgatja. A pozitív érték kifelé, a negatív befelé mozgatja őket.',
            },
            vertical: {
              label: 'Függőleges',
              tooltip: 'A felső és alsó élt mozgatja. A pozitív érték kifelé, a negatív befelé mozgatja őket.',
            },
            topStretch: {
              label: 'Felső oldal',
              tooltip: 'A felső élt mozgatja. A pozitív érték kifelé, a negatív befelé mozgatja.',
            },
            rightStretch: {
              label: 'Jobb oldal',
              tooltip: 'A jobb élt mozgatja. A pozitív érték kifelé, a negatív befelé mozgatja.',
            },
            bottomStretch: {
              label: 'Alsó oldal',
              tooltip: 'Az alsó élt mozgatja. A pozitív érték kifelé, a negatív befelé mozgatja.',
            },
            leftStretch: {
              label: 'Bal oldal',
              tooltip: 'A bal élt mozgatja. A pozitív érték kifelé, a negatív befelé mozgatja.',
            },
          },
          pockets: {
            title: 'Zsebek',
            orientation: {
              label: 'Nyílás',
              tooltip: 'Kiválasztja, hogy a zseb melyik éle maradjon nyitva a kártyák vagy bankjegyek behelyezéséhez.',
            },
            pocketStep: {
              label: 'Eltolás',
              tooltip: 'Az egymást követő zsebek egymáshoz képesti eltolását állítja be.',
            },
          },
          tPocket: {
            title: 'T-zseb',
            tPocketTabWidth: {
              label: 'Fül szélessége',
              tooltip: 'A T alakú zsebek kártyatartó füleinek szélességét állítja be.',
            },
            tPocketTaper: {
              label: 'Keskenyedés',
              tooltip: 'A T alakú zseb oldalfalainak dőlését állítja be.',
            },
          },
          pocketOpening: {
            title: 'Zsebnyílás',
          },
          straightPocketOpening: {
            straightDescription: 'Az egyenes zsebnyílásnak nincsenek további beállításai.',
          },
          recessedPocketOpening: {
            geometry: {
              title: 'Geometria',
              recessOuterInset: {
                label: 'Külső betolás',
                tooltip: 'A külső töréspont távolsága a nyílás két szélétől, mm-ben.',
              },
              recessInnerOffset: {
                label: 'Belső eltolás',
                tooltip:
                  'A belső töréspont távolsága a nyílás közepétől kifelé, mindkét oldalon szimmetrikusan, mm-ben.',
              },
              recessDepth: {
                label: 'Mélység',
                tooltip: 'A kivágás mélysége a nyílástól a zseb belseje felé mérve, mm-ben.',
              },
            },
            cornerRadius: {
              title: 'Lekerekítés',
              recessOuterRadius: {
                label: 'Külső sugár',
                tooltip: 'A nyílás egyenes éléből a kivágásba vezető átmenet sugara, mm-ben.',
              },
              recessInnerRadius: {
                label: 'Belső sugár',
                tooltip: 'A kivágás alsó részébe vezető átmenet sugara, mm-ben.',
              },
            },
          },
          opticalIllusionPocketOpeningCredit: {
            designBy: 'Tervező:',
          },
          opticalIllusionPocketOpening: {
            geometry: {
              title: 'Geometria',
              illusionSide: {
                label: 'Alacsonyabb oldal',
                tooltip: 'A nyílás alacsonyabb végét választja ki; a forma a clusterrel együtt fordul.',
              },
              illusionStartInset: {
                label: 'Kezdő betolás',
                tooltip:
                  'Az átló kezdetének távolsága az alacsonyabb oldali széltől a front pocketnél, mm-ben. A teljes clusterre vonatkozik.',
              },
              illusionEndInset: {
                label: 'Záró betolás',
                tooltip:
                  'Az átló végének távolsága a magasabb oldali széltől a leghátsó pocketnél, mm-ben. A teljes clusterre vonatkozik.',
              },
            },
            cornerRadius: {
              title: 'Lekerekítés',
              illusionLeadingRadius: {
                label: 'Kezdő sugár',
                tooltip: 'A kezdő egyenesből a ferde szakaszba vezető átmenet sugara, mm-ben.',
              },
              illusionTrailingRadius: {
                label: 'Záró sugár',
                tooltip: 'A ferde szakaszból a záró egyenesbe vezető átmenet sugara, mm-ben.',
              },
            },
          },
          slantedPocketOpening: {
            geometry: {
              title: 'Geometria',
              slantSide: {
                label: 'Alacsonyabb oldal',
                tooltip: 'Kiválasztja, melyik nyílásvégpont mozduljon befelé, rövidítve a zseb adott oldalát.',
              },
              slantOffset: {
                label: 'Eltérés',
                tooltip: 'A kiválasztott nyílásvégpontot ennyivel mozgatja a zseb belseje felé, mm-ben.',
              },
            },
          },
          contents: {
            title: 'Elhelyezés',
            noItemsCreated: 'Még nincs létrehozott elem.',
            noItemsAdded: 'Még nincs elem a zsebben.',
            addItem: 'Hozzáadás',
            noItemsCreatedTooltip: 'Az Elemek fájában, a Zsebtartalom szekcióban tudsz elemet létrehozni.',
            allItemsAddedTooltip: 'Már minden meglévő elem benne van a zsebben.',
            itemsHidden: {
              label: 'A tartalom megjelenítése ki van kapcsolva.',
              tooltip:
                'A módosítások nem látszanak, amíg a tartalom rejtve van. A Nézet → Elemek menüben kapcsold be a Zsebek tartalma opciót.',
            },
            itemIds: {
              label: 'Zseb tartalma',
              tooltip: 'A zsebben elhelyezett elemek.',
            },
            itemCrossAxisOffset: {
              label: 'Oldaleltolás',
              tooltip:
                'A zseb középvonalától tolja el a tárgyat. Pozitív érték felső/alsó nyílásnál jobbra, bal/jobb oldali nyílásnál lefelé tol; negatív érték az ellenkező irányba.',
            },
            itemOpeningOffset: {
              label: 'Kiemelés',
              tooltip:
                'A zseb zárt szélétől a nyílás felé tolja a tárgyat. Nulla értéknél a tárgy a zseb zárt széléhez igazodik.',
            },
          },
        },
        stitchLines: {
          components: {
            title: 'Átvarrt rétegek',
            entryComponentId: {
              label: 'Varrás felülete',
              tooltip: 'A varrás által elsőként átszúrt anyagréteg.',
            },
            exitComponentId: {
              label: 'Lyukasztás határa',
              tooltip:
                'A varrás által utolsóként átszúrt anyagréteg. Ezt és az elsőtől a közbeeső összes réteget is átszúrjuk.',
            },
          } satisfies SectionTranslationSchema<HasEntryComponentSchema & HasExitComponentSchema>,
          settings: {
            title: 'Varrás',
            stitchMargin: {
              label: 'Margó',
              tooltip: 'A varrásvonal és az anyag széle közötti távolságot állítja be.',
            },
            stitchHoleLength: {
              label: 'Lyuk hossza',
              tooltip: 'Az egyes öltéslyukak hosszát állítja be.',
            },
            stitchHoleDistance: {
              label: 'Lyuktávolság',
              tooltip: 'Az egymást követő öltéslyukak közötti távolságot állítja be.',
            },
            stitchHoleThickness: {
              label: 'Lyuk vastagsága',
              tooltip: 'Az egyes öltéslyukak szélességét állítja be.',
            },
            stitchLineThickness: {
              label: 'Vonal vastagsága',
              tooltip: 'A látható varrásvonal vastagságát állítja be.',
            },
          },
          pocketStitching: {
            title: 'Zsebvarrás',
            startOffset: {
              label: 'Kezdő eltolás',
              tooltip:
                'A lyukasztás indulási végét mozgatja, ahol az első öltéslyuk van. A pozitív érték hosszabbít, a negatív rövidít.',
            },
            endOffset: {
              label: 'Végeltolás',
              tooltip:
                'A lyukasztás befejezési végét mozgatja, ahol nem kötelező öltéslyuknak lennie. A pozitív érték hosszabbít, a negatív rövidít.',
            },
            stitchDirection: {
              label: 'Lyukasztás iránya',
              tooltip: 'Megváltoztatja, milyen irányban fut a varrásvonal a zseb mentén.',
            },
          },
          sidesAndCorners: {
            title: 'Varrásvonal',
            startOffset: {
              label: 'Eltolás',
              tooltip:
                'A lyukasztás indulási végét állítja, ahol az első öltéslyuk van. A pozitív érték egyenesen hosszabbít, a negatív oldalakon és sarkokon át rövidít, a vonal hossza mentén. Teljesen lekerekített zárt körön a pozitív érték a lyukasztás irányába, a negatív azzal ellentétesen tolja a kezdőpontot.',
            },
            endOffset: {
              label: 'Eltolás',
              tooltip:
                'A lyukasztás befejezési végét állítja, ahol nem kötelező öltéslyuknak lennie. A pozitív érték egyenesen hosszabbít, a negatív oldalakon és sarkokon át rövidít, a vonal hossza mentén. Zárt körön nincs hatása.',
            },
            stitchDirection: {
              label: 'Lyukasztás iránya',
              tooltip:
                'Váltás a normál és a fordított lyukkiosztási irány között. A nyíl a kiválasztott oldalak vagy sarok aktuális haladási irányát mutatja.',
            },
            top: {
              label: 'Felső oldal',
              tooltip: 'Be vagy kikapcsolja a varrást a felső élen.',
            },
            right: {
              label: 'Jobb oldal',
              tooltip: 'Be vagy kikapcsolja a varrást a jobb élen.',
            },
            bottom: {
              label: 'Alsó oldal',
              tooltip: 'Be vagy kikapcsolja a varrást az alsó élen.',
            },
            left: {
              label: 'Bal oldal',
              tooltip: 'Be vagy kikapcsolja a varrást a bal élen.',
            },
            topLeftCorner: {
              label: 'Bal felső sarok',
              tooltip: 'Be vagy kikapcsolja a varrást a bal felső sarokban.',
            },
            topRightCorner: {
              label: 'Jobb felső sarok',
              tooltip: 'Be vagy kikapcsolja a varrást a jobb felső sarokban.',
            },
            bottomRightCorner: {
              label: 'Jobb alsó sarok',
              tooltip: 'Be vagy kikapcsolja a varrást a jobb alsó sarokban.',
            },
            bottomLeftCorner: {
              label: 'Bal alsó sarok',
              tooltip: 'Be vagy kikapcsolja a varrást a bal alsó sarokban.',
            },
          },
        },
        project: {
          basic: {
            title: 'Általános',
            name: {
              label: 'Név',
              tooltip: 'A projektnél megjelenő nevet állítja be.',
            },
            filePath: {
              label: 'Fájl útvonala',
              tooltip: 'Megmutatja, hová van mentve a projekt a számítógépen.',
            },
          },
          stitching: {
            stitchMargin: {
              label: 'Margó',
              tooltip: 'A varrásvonal és az anyag széle közötti távolságot állítja be.',
            },
            stitchHoleDistance: {
              label: 'Lyuktávolság',
              tooltip: 'Az egymást követő öltéslyukak közötti távolságot állítja be.',
            },
            stitchHoleLength: {
              label: 'Lyuk hossza',
              tooltip: 'Az egyes öltéslyukak hosszát állítja be.',
            },
          } satisfies Partial<EditorFieldTranslations<keyof StitchLineCommonConfigSchema>>,
          colors: {
            pocketItemColor: {
              label: 'Zsebtartalom',
              tooltip: 'A zsebekben látható kártyák és bankjegyek színe.',
            },
            leatherColor: {
              label: 'Bőr',
              tooltip: 'A bőrdarabok kitöltőszíne.',
            },
            strokeColor: {
              label: 'Körvonal',
              tooltip: 'A bőrdarabok körvonalának színe.',
            },
            stitchLineColor: {
              label: 'Varrásvonal',
              tooltip: 'A varrásvonal színe.',
            },
            stitchHoleColor: {
              label: 'Öltéslyuk',
              tooltip: 'Az öltéslyukak színe.',
            },
            threadColor: {
              label: 'Cérna',
              tooltip: 'A cérna színe.',
            },
          } satisfies Partial<EditorFieldTranslations<keyof ColorSettingsSchema>>,
          stroke: {
            outlineThickness: {
              label: 'Körvonal',
              tooltip: 'A bőrdarabok körvonalának vastagsága.',
            },
            stitchLineThickness: {
              label: 'Varrásvonal',
              tooltip: 'A varrásvonal vastagsága.',
            },
            stitchHoleThickness: {
              label: 'Öltéslyuk',
              tooltip: 'Az öltéslyukak szélessége.',
            },
            threadThickness: {
              label: 'Cérna',
              tooltip: 'A cérna vastagsága.',
            },
          } satisfies EditorFieldTranslations<string>,
        },
        export: {
          layout: {
            title: 'Elrendezés',
            gap: {
              label: 'Köz',
              tooltip: 'Az exportált komponensek közötti távolságot állítja be az oldalon.',
            },
            padding: {
              label: 'Belső margó',
              tooltip: 'Az exportált komponensek és az oldal szélei közötti üres területet állítja be.',
            },
          },
          content: {
            title: 'Tartalom',
            showNames: {
              label: 'Nevek',
              tooltip: 'A komponensek nevét is belefoglalja az exportált fájlba.',
            },
            showDimensions: {
              label: 'Méretek',
              tooltip: 'A komponensek méreteit is belefoglalja az exportált fájlba.',
            },
            showParentNames: {
              label: 'Szülőnevek',
              tooltip: 'A komponens feliratai alatt megjeleníti a közvetlen szülő nevét.',
            },
            childMarkers: {
              label: 'Illesztések',
              tooltip:
                'Megjelöli, hol kell illeszkedniük a komponensek éleinek. Segít a ragasztás helyének bejelölésében.',
            },
            cutHelperDistance: {
              label: 'Segédvonal',
              tooltip: 'A komponens körül rajzolt vágási segédvonal távolságát állítja be. A 0 elrejti a segédvonalat.',
            },
          },
          page: {
            title: 'Oldal',
            pageless: {
              label: 'Végtelenített papír',
              tooltip: 'Minden komponenst egyetlen, lefelé növekvő papírra rendez, oldalelválasztás nélkül.',
            },
            format: {
              label: 'Formátum',
              tooltip: 'Az exportált fájl formátumát választja ki.',
            },
            page: {
              label: 'Papírméret',
              tooltip: 'Az exporthoz használt papírméretet választja ki.',
            },
            orientation: {
              label: 'Tájolás',
              tooltip: 'Kiválasztja, hogy az oldal álló vagy fekvő legyen.',
            },
            layout: {
              label: 'Elrendezés',
              tooltip: 'Kiválasztja, hogyan rendezze el az exportált komponenseket az oldalakon.',
            },
          },
        },
      },
      enums: {
        bindings: {
          blockReason: {
            'auto-width': 'Az összekötéshez állítsd kézire a szélesség megadását.',
            'auto-height': 'Az összekötéshez állítsd kézire a magasság megadását.',
            'auto-layout-gap': 'Az összekötéshez állítsd kézire a hézag megadását.',
            'auto-corner-radius': 'Az összekötéshez állítsd kézire a lekerekítések megadását.',
          } satisfies EnumTranslationSchema<BindingFieldBlockReasonSchema>,
          fields: {
            width: 'Szélesség',
            height: 'Magasság',
            topLeftRadius: 'Bal felső lekerekítés',
            topRightRadius: 'Jobb felső lekerekítés',
            bottomLeftRadius: 'Bal alsó lekerekítés',
            bottomRightRadius: 'Jobb alsó lekerekítés',
            layoutOrientation: 'Elrendezés iránya',
            mainAxisAnchor: 'Elrendezés igazítása',
            layoutGap: 'Elrendezés térköze',
            offAxisAnchor: 'Elem igazítása',
            topStretch: 'Felső él korrekciója',
            rightStretch: 'Jobb él korrekciója',
            bottomStretch: 'Alsó él korrekciója',
            leftStretch: 'Bal él korrekciója',
            pocketStep: 'Zsebek távolsága',
            orientation: 'Zsebnyílás iránya',
            openingId: 'Zsebnyílás',
            itemCrossAxisOffset: 'Tartalom oldaleltolása',
            itemIds: 'Zseb tartalma',
            itemOpeningOffset: 'Tartalom kiemelése',
            tPocketTabWidth: 'T-zseb fülszélessége',
            tPocketTaper: 'T-zseb keskenyedése',
            xAnchor: 'Vízszintes igazítás',
            yAnchor: 'Függőleges igazítás',
            xOffset: 'X eltolás',
            yOffset: 'Y eltolás',
            recessOuterInset: 'Ívelt: külső betolás',
            recessInnerOffset: 'Ívelt: belső eltolás',
            recessOuterRadius: 'Ívelt: külső lekerekítés',
            recessInnerRadius: 'Ívelt: belső lekerekítés',
            recessDepth: 'Ívelt: mélység',
            slantOffset: 'Ferde: eltérés',
            slantSide: 'Ferde: alacsonyabb oldal',
            illusionSide: 'Illúzió: alacsonyabb oldal',
            illusionStartInset: 'Illúzió: kezdő betolás',
            illusionEndInset: 'Illúzió: záró betolás',
            illusionLeadingRadius: 'Illúzió: kezdő lekerekítés',
            illusionTrailingRadius: 'Illúzió: záró lekerekítés',
            stitchMargin: 'Varrás margója',
            stitchHoleLength: 'Öltéslyuk hossza',
            stitchHoleDistance: 'Öltéslyukak távolsága',
            stitchHoleThickness: 'Öltéslyuk vastagsága',
            stitchLineThickness: 'Varrásvonal vastagsága',
            startOffset: 'Varrás kezdő eltolása',
            endOffset: 'Varrás végi eltolása',
            stitchDirection: 'Varrás iránya',
          },
        },
        globalSettings: {
          theme: {
            light: 'Világos',
            dark: 'Sötét',
          },
        },
        common: {
          autoDimension: {
            auto: 'Auto',
            manual: 'Kézi',
          },
          anchor: {
            vertical: {
              start: 'Fent',
              middle: 'Középen',
              end: 'Lent',
            },
            horizontal: {
              start: 'Balra',
              middle: 'Középen',
              end: 'Jobbra',
            },
          },
          autoCornerRadius: {
            false: 'Manuális',
            true: 'Automatikus',
          },
        },
        components: {
          rootPanelFaceSide: {
            front: 'eleje',
            back: 'hátulja',
          } satisfies EnumTranslationSchema<RootPanelFaceSideSchema>,
          rootPanelFaceName: {
            front: 'Előoldal',
            back: 'Hátoldal',
          } satisfies EnumTranslationSchema<RootPanelFaceSideSchema>,
          pocketOpening: {
            straight: 'Egyenes',
            recessed: 'Ívelt',
            slanted: 'Ferde',
            'optical-illusion': 'Optikai illúzió',
          },
          pocketOpeningSide: {
            start: 'Kezdőpont',
            end: 'Végpont',
          },
          pocketOrientation: {
            up: 'Fent',
            down: 'Lent',
            left: 'Balra',
            right: 'Jobbra',
          },
          itemOrientation: {
            landscape: 'Fekvő',
            portrait: 'Álló',
          },
          layoutOrientation: {
            horizontal: 'Vízszintes',
            vertical: 'Függőleges',
          },
        },
        export: {
          exportFormats: {
            svg: 'SVG (Vektoros rajz)',
            pdf: 'PDF (Dokumentum)',
            png: 'PNG (Kép)',
          },
          exportOrientation: {
            portrait: 'Álló',
            landscape: 'Fekvő',
          },
          exportPageLayout: {
            stacked: 'Egymás alatt',
            compact: 'Helytakarékos',
          },
        },
      },
      controls: {
        stretchBinder: {
          title: 'Méretkorrekciók összekötése',
          label: 'Kötés',
          multipleBindings: 'Az oldalak több külön kötésben szerepelnek, ezért itt nem szerkeszthetők együtt.',
          bindAll: 'Összes összekötése',
          clear: 'Összes kötés bontása',
          selectAnother: 'Válassz még egy oldalt az összekötéshez.',
          save: 'Mentés',
        },
        radiusBinder: {
          title: 'Rádiuszok összekötése',
          label: 'Kötés',
          multipleBindings: 'A sarkok több külön kötésben szerepelnek, ezért itt nem szerkeszthetők együtt.',
          bindAll: 'Összes összekötése',
          clear: 'Összes kötés bontása',
          selectAnother: 'Válassz még egy sarkot az összekötéshez.',
          save: 'Mentés',
        },
        pocketItemCombobox: {
          noItem: 'Nincs',
          noMatchingValues: 'Nincs egyező tárgy.',
        },
        colorSwatchPicker: {
          reset: 'Visszaállítás',
        },
        filePicker: {
          browse: 'Tallózás',
        },
        stitchHoleDistance: {
          noMatchingValues: 'Nincs egyező érték.',
        },
        selects: {
          notApplicable: 'Nem alkalmazható…',
        },
      },
      emptyStates: {
        selectBindingComponent: {
          title: 'Válassz még egy komponenst',
          description: 'Válassz még egy komponenst, lyukat vagy varrásvonalat a közös mezők kiválasztásához.',
        },
        selectBindingOpening: {
          title: 'Válassz még egy zsebnyílást',
          description: 'Válassz még egy zsebnyílást a közös mezők kiválasztásához.',
        },
        missingFrontPocket: {
          title: 'Üres zsebzsoport',
          amountPlaceholder: 'Darabszám',
          description:
            'Egy üres zsebcsoport nem tartalmaz anyagdarabot. Adj hozzá tetszőleges számú zsebet a rendeltetésszerű használathoz.',
          actions: {
            one: '1 Zseb',
            two: '2 Zseb',
            three: '3 Zseb',
            pockets: 'Zsebek',
          },
          additionalDescription: 'A zsebek száma később bármikor módosítható a fában vagy ebben a szerkesztőben.',
        },
      },
    },
    errors: {
      patternNotSupported: 'A szabásminta szerkesztése még nem érhető el.',
      moduleNotFound: {
        title: 'A terv nem található',
        description: 'A megnyitni kívánt terv nem létezik.',
      },
      computationFailed: {
        title: 'A terv kiszámítása nem sikerült',
        description: 'A számítás hibával leállt. Újrapróbálhatod ugyanazt a műveletet.',
        retry: 'Újrapróbálás',
        back: 'Vissza a projektekhez',
      },
      noModules: {
        title: 'Még nincs terved',
        description: 'Hozz létre egy új tervet a szerkesztés megkezdéséhez.',
      },
    },
  },
  dialogs: {
    projectMigration: {
      title: 'A projekt migrációt igényel',
      description: 'Ez a projekt régebbi formátumban készült. Megnyitás előtt migráljuk és visszamentjük.',
      positiveAction: 'Migrál',
      negativeAction: 'Mégse',
    },
    newerProjectVersion: {
      title: 'Újabb projektverzió',
      description: 'Ez a projekt az alkalmazás újabb verzióját igényli, ezért itt nem nyitható meg.',
      positiveAction: 'Bezárás',
    },
    editBindings: {
      title: 'Kötések szerkesztése',
      commonProperties: 'Közös mezők',
      bindAll: 'Összes összekötése',
      unbindAll: 'Összes kötés bontása',
      positiveAction: 'Módosítások mentése',
      bindingGroup: (number: number): string => `${number}. kötés`,
      unboundFields: 'Kötetlen kijelölt mezők',
      reset: 'Visszaállítás',
      resetExplanation: 'Elveti az ehhez a mezőhöz megadott kézi módosítást.',
      externalDisconnections: 'Kijelölésen kívüli elemek mezői',
      internalDisconnections: 'Kijelölt elemek más mezői',
      tags: {
        common: {
          label: '1 közös kötés',
          tooltip:
            'A kijelölt mezők már közös kötésben vannak. Az összekötött mezők értéke együtt változik: bármelyiküket módosítod, a többi is ugyanazt az értéket kapja. Az alábbi felsorolás a kötés összes mezőjét tartalmazza, a kijelölésen kívülieket is.',
        } satisfies StatusTagTranslationSchema,
        partial: (bound: number, unbound: number): StatusTagTranslationSchema => ({
          label: `${bound} kötött, ${unbound} kötetlen mező`,
          tooltip:
            'A kijelölt mezők közül csak néhány van kötésben. Az ugyanahhoz a kötéshez tartozó mezők értéke együtt változik. A kötetlen mezők tőlük függetlenül módosíthatók. A kötési csoportok és a kötetlen kijelölt mezők alább láthatók.',
        }),
        separate: (count: number): StatusTagTranslationSchema => ({
          label: `${count} külön kötés`,
          tooltip:
            'A kijelölt mezők külön kötésekhez tartoznak. Egy kötésen belül a mezők értéke együtt változik, de az egyik kötés mezőinek módosítása nem módosítja a másik kötés mezőit. A kijelölt mezők ezért nincsenek mind közös kötésben.',
        }),
        otherProperty: (count: number): StatusTagTranslationSchema => ({
          label: `${count} kötés más mezővel`,
          tooltip:
            'A kijelölt mezők között van olyan, amely más nevű mezővel van összekötve, például szélesség magassággal. Ettől a kijelölt, azonos nevű mezők még nincsenek mind közös kötésben. Alább külön csoportokban láthatók az összekötött mezők és a kötetlen kijelölt mezők.',
        }),
        blockers: (count: number): StatusTagTranslationSchema => ({
          label: `${count} akadály`,
          tooltip:
            'Az alábbi mezők értékét automatikus számítás határozza meg, ezért itt nem módosíthatók a kötéseik. Előbb kézi értékadásra kell állítani őket. Az akadályozó mezők és az okok:',
        }),
        created: (count: number): StatusTagTranslationSchema => ({
          label: `${count} kötés létrejön`,
          tooltip:
            'Az alábbi kijelölt mezők közös kötésbe kerülnek. Közös értéket kapnak, és ezután bármelyiküket módosítod, a többi is ugyanazt az értéket kapja. Érintett mezők:',
        }),
        removed: (count: number): StatusTagTranslationSchema => ({
          label: `${count} mező kötése megszűnik`,
          tooltip:
            'Az alábbi kijelölt mezők kikerülnek a meglévő kötéseikből. Ezután egymástól és a korábbi kötéseik többi mezőjétől függetlenül módosíthatók. Leválasztott mezők:',
        }),
        disconnections: (count: number): StatusTagTranslationSchema => ({
          label: `${count} további mező leválik`,
          tooltip:
            'A kért módosítás miatt az alábbi mezők sem maradnak közös kötésben a kijelölt mezőkkel. Az értékük ezután a kijelölt mezőktől függetlenül módosítható. A felsorolt mezők közötti, a módosítások által nem érintett kötések megmaradnak.',
        }),
      },
      blockReasons: {
        'auto-width': 'Automatikusan számított szélesség.',
        'auto-height': 'Automatikusan számított magasság.',
        'auto-layout-gap': 'Automatikusan számított hézag.',
        'auto-corner-radius': 'Automatikusan számított saroksugár.',
      },
    },
    cloneComponent: {
      title: 'Komponens duplikálása',
      positiveAction: 'Duplikálás',
      remainingRelatedItems: (count: number): string => `(+${count} másik)`,
      actions: {
        original: 'Eredeti',
        clone: 'Duplikálás',
        skip: 'Kihagyás',
      },
      sections: {
        children: {
          title: 'Komponensek',
          options: {
            clone: {
              tooltip: 'A komponens duplikálása. A gyerekkomponensek külön választhatók ki.',
              headerTooltip: 'A listában szereplő összes komponens duplikálása.',
            },
            skip: {
              tooltip: 'A komponens és a hozzá tartozó összes gyerekkomponens kihagyása.',
              headerTooltip:
                'Az összes kihagyható komponens kihagyása. A kiinduló komponens és a kijelölt zsebcsoportok elülső zsebei kijelölve maradnak.',
            },
          },
        },
        holes: {
          title: 'Lyukak',
          options: {
            clone: {
              tooltip: 'A lyuk duplikálása a lemásolt komponensen.',
              headerTooltip: 'A kijelölt komponensekhez tartozó összes felsorolt lyuk duplikálása.',
            },
            skip: {
              tooltip: 'A lyuk kihagyása.',
              headerTooltip: 'Az összes felsorolt lyuk kihagyása.',
            },
          },
        },
        stitchLines: {
          title: 'Varrásvonalak',
          options: {
            clone: {
              tooltip: 'A varrásvonal duplikálása.',
              headerTooltip: 'A kijelölt komponensekhez és lyukakhoz tartozó összes felsorolt varrásvonal duplikálása.',
            },
            skip: {
              tooltip: 'A varrásvonal kihagyása.',
              headerTooltip: 'Az összes felsorolt varrásvonal kihagyása.',
            },
          },
        },
        pocketOpenings: {
          title: 'Zsebnyílások',
          options: {
            clone: {
              tooltip: 'A zsebnyílás duplikálása. Az ezt használó zsebek másolatai az új nyílást kapják.',
              headerTooltip:
                'Az összes felsorolt zsebnyílás duplikálása a lemásolt zsebek számára. Minden közösen használt nyílásról csak egy másolat készül.',
            },
            original: {
              tooltip: 'Az ezt a nyílást használó zsebek másolatai is az eredeti zsebnyílást használják.',
              headerTooltip:
                'Minden lemásolt zseb megtartja az eredeti zsebnyílását. A zsebnyílásokról nem készül másolat.',
            },
            skip: {
              tooltip: 'Az ezt a nyílást használó zsebek másolatai az alapértelmezett zsebnyílást kapják.',
              headerTooltip:
                'Minden lemásolt zseb az alapértelmezett zsebnyílást kapja. A zsebnyílásokról nem készül másolat.',
            },
          },
        },
        pocketItems: {
          title: 'Zsebtartalom',
          options: {
            original: {
              tooltip: 'Az elem megmarad az ezt használó zsebek másolataiban.',
              headerTooltip: 'Minden felsorolt elem megmarad a hozzá tartozó zsebek másolataiban.',
            },
            skip: {
              tooltip: 'Az elem kimarad a zsebek másolataiból.',
              headerTooltip: 'Minden felsorolt elem kimarad a zsebek másolataiból.',
            },
          },
        },
        bindings: {
          title: 'Kötések',
          options: {
            skip: {
              tooltip: 'A lemásolt elemek kimaradnak ebből a kötésből.',
              headerTooltip: 'A lemásolt elemek kimaradnak a kötésekből.',
            },
            clone: {
              tooltip: 'A kötésről külön másolat készül a lemásolt elemek között.',
              headerTooltip: 'Minden meglévő kötésről külön másolat készül a hozzá tartozó elemek másolatai között.',
            },
            original: {
              tooltip: 'A lemásolt elemek bekerülnek a meglévő kötésbe.',
              headerTooltip: 'A lemásolt elemek bekerülnek minden alkalmazható meglévő kötésbe.',
            },
          },
        },
      },
    },
    globalSettings: {
      title: 'Beállítások',
      positiveAction: 'OK',
    },
    export: {
      title: 'Exportálás',
      positiveAction: 'Exportálás',
      preview: 'Előnézet',
      preparationFailed: {
        title: 'Az export előkészítése sikertelen',
        description: 'A projektet nem sikerült kiszámítani. Próbáld újra az export előkészítését.',
        action: 'Újraszámítás',
      },
      errors: {
        oversizedComponents: 'A következő komponensek nem férnek el a kiválasztott lapon a jelenlegi beállításokkal:',
        exportFailed: 'Az exportálás nem sikerült.',
      },
    },
    license: {
      title: 'Licenc',
      positiveAction: 'Rendben',
    },
    scaling: {
      title: 'Méretarány',
      description:
        'Tarts egy vonalzót a képernyőhöz, és a csúszkával állítsd be, hogy a képernyőn látható vonalzó 10 cm hosszú legyen. Így a grafika megfelelő méretarányban jelenik meg.',
      positiveAction: 'Alkalmaz',
    },
    createProject: {
      title: 'Új projekt létrehozása',
      steps: {
        basics: {
          title: 'Alapok',
          description: 'A projekt nevét később is megváltoztathatod.',
        },
        stitching: {
          title: 'Varrás',
          description: 'Szemléltető ábra. A méretek a projekt vagy a varrás szerkesztőjében állíthatók.',
        },
        colors: {
          title: 'Színek',
          description: 'A színeket később a projekt szerkesztőjében is módosíthatod.',
        },
        stroke: {
          title: 'Körvonal',
          description: 'A vastagságokat később a projekt vagy a varrásvonal szerkesztőjében módosíthatod.',
        },
      },
      actions: {
        back: 'Vissza',
        next: 'Tovább',
        submit: 'Létrehozás',
      },
      errors: {
        saveFailed: 'A projekt mentése nem sikerült.',
      },
    },
    unsavedChangesGuard: {
      title: 'Nem mentett módosítások',
      description: 'Szeretnéd menteni a módosításokat a kilépés előtt?',
      positiveAction: 'Mentés',
      negativeAction: 'Folytatás mentés nélkül',
    },
    editDialog: {
      negativeAction: 'Mégse',
    },
  },
  nativeDialogs: {
    openProjectPath: {
      title: 'Projekt megnyitása',
      positiveAction: 'Megnyitás',
      extensionName: 'Gomb JSON fájlok',
    },
    saveProjectPath: {
      title: 'Projekt mentése',
      positiveAction: 'Mentés',
      extensionName: 'Gomb JSON fájlok',
    },
    saveProjectAsPath: {
      title: 'Projekt mentése másként',
      positiveAction: 'Mentés',
      extensionName: 'Gomb JSON fájlok',
    },
    createProjectPath: {
      title: 'Projektfájl helyének kiválasztása',
      positiveAction: 'Kiválasztás',
      extensionName: 'Gomb JSON fájlok',
    },
  },
  defaultNames: {
    'pocket-item': 'Zsebtartalom',
    'project': 'Projekt',
    'assembly': 'Terv',
    'root-panel-face': 'Face',
    'root-panel': 'Terv',
    'panel': 'Panel',
    'guide': 'Pozícionáló',
    'pocket-cluster': 'Zsebcsoport',
    'front-pocket': 'Elülső zseb',
    't-pocket': 'T-zseb',
    't-pocket-stitch-line': 'Zsebvarrás',
    'component-bounds-stitch-line': 'Varrás',
    'hole': 'Lyuk',
    'straight-pocket-opening': 'Egyenes',
    'recessed-pocket-opening': 'Ívelt',
    'slanted-pocket-opening': 'Ferde',
    'optical-illusion-pocket-opening': 'Optikai illúzió',
    'equal-binding': 'Kötés',
    'pocket-item-binding-field': 'Mező',
    'root-panel-binding-field': 'Mező',
    'root-panel-face-binding-field': 'Mező',
    'panel-binding-field': 'Mező',
    'guide-binding-field': 'Mező',
    'pocket-cluster-binding-field': 'Mező',
    'front-pocket-binding-field': 'Mező',
    't-pocket-binding-field': 'Mező',
    'hole-binding-field': 'Mező',
    'recessed-binding-field': 'Mező',
    'slanted-binding-field': 'Mező',
    'optical-illusion-binding-field': 'Mező',
    'component-bounds-stitch-line-binding-field': 'Mező',
    't-pocket-stitch-line-binding-field': 'Mező',
  },
  data: {
    pocketItemGroups: {
      cards: 'Kártyák',
      'african-banknotes': 'Bankjegyek - Afrika',
      'asian-banknotes': 'Bankjegyek - Ázsia',
      'european-banknotes': 'Bankjegyek - Európa',
      'north-american-banknotes': 'Bankjegyek - Észak-Amerika',
      'oceanian-banknotes': 'Bankjegyek - Ausztrália és Óceánia',
      'south-american-banknotes': 'Bankjegyek - Dél-Amerika',
    },
    colors: {
      black: 'Fekete',
      darkGray: 'Sötétszürke',
      mediumGray: 'Középszürke',
      lightGray: 'Világosszürke',
      white: 'Fehér',
      darkBrown: 'Sötétbarna',
      mediumBrown: 'Középbarna',
      lightBrown: 'Világosbarna',
      natural: 'Natúr',
      bone: 'Csont',
      burgundy: 'Bordó',
      red: 'Piros',
      pink: 'Rózsaszín',
      orange: 'Narancssárga',
      yellow: 'Sárga',
      navy: 'Tengerészkék',
      indigo: 'Indigókék',
      mediumBlue: 'Középkék',
      lightBlue: 'Világoskék',
      purple: 'Lila',
      darkGreen: 'Sötétzöld',
      olive: 'Olívazöld',
      mediumGreen: 'Középzöld',
      lightGreen: 'Világoszöld',
      cyan: 'Cián',
      selectionBlue: 'Kék',
      selectionGreen: 'Zöld',
      selectionOrange: 'Narancssárga',
      selectionYellow: 'Sárga',
      selectionWhite: 'Fehér',
      transparent: 'Átlátszó',
    },
    pocketItemTemplates: {
      // Cards
      'ID-1': 'Bankkártya',
      'ID-2': 'Nagy igazolvány',
      'ID-3': 'Útlevél',

      // Currencies
      AED: 'EAE-dirham',
      AFN: 'Afgán afghani',
      ALL: 'Albán lek',
      AMD: 'Örmény dram',
      AOA: 'Angolai kwanza',
      ARS: 'Argentin peso',
      AUD: 'Ausztrál dollár',
      AWG: 'Arubai florin',
      AZN: 'Azerbajdzsáni manat',
      BAM: 'Bosznia-hercegovinai márka',
      BBD: 'Barbadosi dollár',
      BDT: 'Bangladesi taka',
      BHD: 'Bahreini dinár',
      BIF: 'Burundi frank',
      BMD: 'Bermudai dollár',
      BND: 'Brunei dollár',
      BOB: 'Bolíviai boliviano',
      BRL: 'Brazil real',
      BSD: 'Bahamai dollár',
      BTN: 'Bhutáni ngultrum',
      BWP: 'Botswanai pula',
      BYN: 'Belarusz rubel',
      BZD: 'Belize-i dollár',
      CAD: 'Kanadai dollár',
      CDF: 'Kongói frank',
      CHF: 'Svájci frank',
      CLP: 'Chilei peso',
      CNY: 'Kínai jüan',
      COP: 'Kolumbiai peso',
      CRC: 'Costa Rica-i colon',
      CUP: 'Kubai peso',
      CVE: 'Zöld-foki escudo',
      CZK: 'Cseh korona',
      DJF: 'Dzsibuti frank',
      DKK: 'Dán korona',
      DOP: 'Dominikai peso',
      DZD: 'Algériai dínár',
      EGP: 'Egyiptomi font',
      ERN: 'Eritreai nakfa',
      ETB: 'Etiópiai birr',
      EUR: 'Euró',
      FJD: 'Fidzsi dollár',
      FKP: 'Falkland-szigeteki font',
      GBP: 'Angol font',
      GEL: 'Grúz lari',
      GHS: 'Ghánai cedi',
      GIP: 'Gibraltári font',
      GMD: 'Gambiai dalasi',
      GNF: 'Guineai frank',
      GTQ: 'Guatemalai quetzal',
      GYD: 'Guyanai dollár',
      HKD: 'Hongkongi dollár',
      HNL: 'Hondurasi lempira',
      HTG: 'Haiti gourde',
      HUF: 'Magyar forint',
      IDR: 'Indonéz rúpia',
      ILS: 'Izraeli új sékel',
      INR: 'Indiai rúpia',
      IQD: 'Iraki dínár',
      IRR: 'Iráni riál',
      ISK: 'Izlandi korona',
      JMD: 'Jamaicai dollár',
      JOD: 'Jordániai dínár',
      JPY: 'Japán jen',
      KES: 'Kenyai shilling',
      KGS: 'Kirgizisztáni szom',
      KHR: 'Kambodzsai riel',
      KMF: 'Comorei frank',
      KPW: 'Észak-koreai won',
      KRW: 'Dél-koreai won',
      KWD: 'Kuvaiti dínár',
      KYD: 'Kajmán-szigeteki dollár',
      KZT: 'Kazahsztáni tenge',
      LAK: 'Laoszi kip',
      LBP: 'Libanoni font',
      LKR: 'Srí Lanka-i rúpia',
      LRD: 'Libériai dollár',
      LSL: 'Lesothoi loti',
      LYD: 'Líbiai dínár',
      MAD: 'Marokkói dirham',
      MDL: 'Moldovai lej',
      MGA: 'Madagaszkári ariary',
      MKD: 'Macedón dénár',
      MMK: 'Mianmari kyat',
      MNT: 'Mongóliai tugrik',
      MOP: 'Makaói pataca',
      MRU: 'Mauritániai ouguiya',
      MUR: 'Mauritiusi rúpia',
      MVR: 'Maldív-szigeteki rufiyaa',
      MWK: 'Malawi kwacha',
      MXN: 'Mexikói peso',
      MYR: 'Malajziai ringgit',
      MZN: 'Mozambiki metikális',
      NAD: 'Namíbiai dollár',
      NGN: 'Nigériai naira',
      NIO: 'Nicaraguai córdoba',
      NOK: 'Norvég korona',
      NPR: 'Nepáli rúpia',
      NZD: 'Új-zélandi dollár',
      OMR: 'Ománi riál',
      PEN: 'Perui sol',
      PGK: 'Pápua új-guineai kina',
      PHP: 'Fülöp-szigeteki peso',
      PKR: 'Pakisztáni rúpia',
      PLN: 'Lengyel zloty',
      PYG: 'Paraguayi guarani',
      QAR: 'Katari riál',
      RON: 'Román lej',
      RSD: 'Szerb dinár',
      RUB: 'Orosz rubel',
      RWF: 'Ruandai frank',
      SAR: 'Szaúdi riál',
      SBD: 'Salamon-szigeteki dollár',
      SCR: 'Seychelle-szigeteki rúpia',
      SDG: 'Szudáni font',
      SEK: 'Svéd korona',
      SGD: 'Szingapúri dollár',
      SHP: 'Szent Ilona-i font',
      SLE: 'Sierra Leone-i leone',
      SOS: 'Szomáli shilling',
      SRD: 'Suriname-i dollár',
      SSP: 'Dél-szudáni font',
      STN: 'São Tomé és Príncipe-i dobra',
      SYP: 'Szíriai font',
      SZL: 'Szvázi lilangeni',
      THB: 'Thai baht',
      TJS: 'Tádzsikisztáni somoni',
      TMT: 'Türkmenisztáni manat',
      TND: 'Tunéziai dínár',
      TOP: 'Tongai paanga',
      TRY: 'Török líra',
      TTD: 'Trinidad és Tobago-i dollár',
      TWD: 'Tajvani új dollár',
      TZS: 'Tanzániai shilling',
      UAH: 'Ukrán hrivnya',
      UGX: 'Ugandai shilling',
      USD: 'Amerikai dollár',
      UYU: 'Uruguayi peso',
      UZS: 'Üzbegisztáni szom',
      VES: 'Venezuelai bolívar',
      VND: 'Vietnámi dong',
      VUV: 'Vanuatui vatu',
      WST: 'Szamoai tala',
      XAF: 'Közép-afrikai CFA-frank',
      XCD: 'Kelet-karibi dollár',
      XCG: 'Karibi gulden',
      XOF: 'Nyugat-afrikai CFA-frank',
      XPF: 'CFP-frank',
      YER: 'Jemeni riál',
      ZAR: 'Dél-afrikai rand',
      ZMW: 'Zambiai kwacha',
      ZWG: 'Zimbabwei arany',

      // Custom
      custom: 'Egyedi',
    },
  },
  validation: {
    name: {
      empty: 'A név nem lehet üres.',
      duplicate: 'Ez a név már foglalt.',
    },
    number: {
      invalidFormat: 'Érvénytelen számformátum.',
      integerOnly: 'Csak egész érték adható meg.',
      minimumExclusive: (value: string): string => `Az értéknek nagyobbnak kell lennie, mint ${value}.`,
      minimumInclusive: (value: string): string => `Minimum érték: ${value}.`,
      maximumExclusive: (value: string): string => `Az értéknek kisebbnek kell lennie, mint ${value}.`,
      maximumInclusive: (value: string): string => `Maximum érték: ${value}.`,
      step: (value: string): string => `Lépésköz: ${value}.`,
    },
    primitive: {
      required: 'Kötelező érték.',
      invalid: 'Érvénytelen érték.',
    },
    hexColor: {
      invalid: 'Érvénytelen hexadecimális szín.',
    },
    file: {
      existing: 'A fájl már létezik ezen az útvonalon.',
      invalid: 'A megadott útvonal érvénytelen vagy nem írható.',
      validationFailed: 'A fájlútvonal ellenőrzése nem sikerült.',
    },
  },
  limits: {
    pocketOpeningAffectedPockets: (pocketNames: readonly string[]): string => `(${pocketNames.join(', ')})`,
    reasons: {
      'stitch-offset-exceeds-route-length': (value: string): string =>
        `Az eltolások után a létező varrásvonalból pozitív hossznak kell maradnia (legkisebb eltolás: ${value} mm).`,
      'cluster-size-and-pocket-count': (value: string): string =>
        `A zsebcsoport mérete és a zsebek száma miatt a lépésköz legfeljebb ${value} mm.`,
      't-pocket-tab-width-exceeds-half-width': (value: string): string =>
        `A vállbevágás mindkét oldalról befelé értendő, ezért legfeljebb ${value} mm lehet.`,
      't-pocket-taper-exceeds-half-width': (value: string): string =>
        `Az alsó szűkítés mindkét oldalról befelé értendő, ezért legfeljebb ${value} mm lehet.`,
      'stretch-component-size': (value: string): string =>
        `A komponens mérete miatt a nyújtás legalább ${value} mm lehet.`,
      'stretch-opposite-edge': (value: string): string => `A szemközti él miatt a nyújtás legalább ${value} mm lehet.`,
      'parent-corner-radius': (value: string): string => `A szülő sarka miatt a sugár legalább ${value} mm.`,
      'corner-radius-exceeds-edge-length': (value: string): string =>
        `A rendelkezésre álló oldalhossz miatt a sugár legfeljebb ${value} mm.`,
      'corner-radii-share-edge': (value: string): string => `A szomszédos sarok miatt a sugár legfeljebb ${value} mm.`,
      'pocket-opening-corner-radius-ignored': (): string =>
        'A nyílás felőli oldalon a saroklekerekítést figyelmen kívül hagyjuk.',
      'pocket-opening-width': (value: string): string =>
        `A nyílás rendelkezésre álló szélessége miatt az érték legfeljebb ${value} mm.`,
      'pocket-opening-boundary': (value: string): string => `A zseb körvonala miatt az érték legfeljebb ${value} mm.`,
      'pocket-opening-depth': (value: string): string =>
        `A zseb mélysége miatt a kivágás legfeljebb ${value} mm mély lehet.`,
      'optical-illusion-pocket-opening-insets-share-width': (value: string): string =>
        `A nyílás szélessége és a szemközti betolás miatt ez a betolás legfeljebb ${value} mm.`,
      'optical-illusion-pocket-opening-radius-exceeds-leading-length': (value: string): string =>
        `A kezdő egyenes szakasz miatt a sugár legfeljebb ${value} mm.`,
      'optical-illusion-pocket-opening-radius-exceeds-trailing-length': (value: string): string =>
        `A záró egyenes szakasz miatt a sugár legfeljebb ${value} mm.`,
      'optical-illusion-pocket-opening-radii-share-slanted-length': (value: string): string =>
        `A két lekerekítés a ferde szakaszon osztozik, ezért ez a sugár legfeljebb ${value} mm.`,
      'slanted-pocket-opening-offset-exceeds-pocket': (value: string): string =>
        `A zseb alakja miatt az eltérés legfeljebb ${value} mm.`,
    } satisfies Record<LimitReasonSchema, (value: string) => string>,
  },
  formatters: {
    size: (size: string): string => `${size}mm`,
    dimensions: (width: string, height: string): string => `${width}mm × ${height}mm`,
    dimensionsShort: (width: string, height: string) => `${width}×${height}`,
    timeago: (date: number): string => format(date, language),
    number: {
      max1: (value: number): string => numberFormats.max[1].format(value),
      max2: (value: number): string => numberFormats.max[2].format(value),
      fixed2: (value: number): string => numberFormats.fixed[2].format(value),
    },
  },
} satisfies TranslationSchema
