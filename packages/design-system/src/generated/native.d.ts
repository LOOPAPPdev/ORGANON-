// GERADO por packages/design-system/scripts/build.mjs a partir de tokens/*.json e themes/*.json. Não edite: altere a fonte DTCG e rode o build.
export type OrganonNativeTheme = {
  readonly color: {
    readonly bg: string;
    readonly text: string;
    readonly action: string;
    readonly textMuted: string;
    readonly field: string;
    readonly bgDark: string;
    readonly onAction: string;
    readonly surface: string;
    readonly actionSoft: string;
    readonly actionHover: string;
    readonly actionPressed: string;
    readonly fieldHover: string;
    readonly border: string;
    readonly borderStrong: string;
    readonly bgSubtle: string;
    readonly focus: string;
    readonly overlay: string;
    readonly danger: string;
    readonly warning: string;
    readonly success: string;
    readonly onDanger: string;
    readonly brandBlue: string;
    readonly brandBlack: string;
    readonly brandCanvas: string;
    readonly brandOnBlue: string;
    readonly brandOnBlack: string;
    readonly brandWordmark: string;
  };
  readonly viz: {
    readonly '1': string;
    readonly '2': string;
    readonly '3': string;
    readonly '4': string;
    readonly ink: string;
    readonly gray: string;
  };
  readonly illustration: {
    readonly color: {
      readonly red: string;
      readonly blue: string;
      readonly navy: string;
      readonly ink: string;
      readonly yellow: string;
      readonly green: string;
      readonly bg: string;
    };
    readonly size: {
      readonly sm: number;
      readonly md: number;
      readonly lg: number;
    };
  };
  readonly font: {
    readonly size: {
      readonly display: number;
      readonly h3: number;
      readonly titleMd: number;
      readonly bodyLg: number;
      readonly body: number;
      readonly cta: number;
      readonly label: number;
      readonly page: number;
      readonly caption: number;
    };
    readonly lineHeight: {
      readonly display: number;
      readonly h3: number;
      readonly titleMd: number;
      readonly body: number;
      readonly label: number;
      readonly page: number;
      readonly caption: number;
    };
    readonly weight: {
      readonly title: string;
      readonly body: string;
      readonly heading: string;
    };
  };
  readonly radius: {
    readonly pill: number;
    readonly hair: number;
    readonly tile: number;
    readonly field: number;
    readonly panel: number;
    readonly media: number;
    readonly xl: number;
    readonly item: number;
    readonly tag: number;
  };
  readonly space: {
    readonly '1': number;
    readonly '2': number;
    readonly '3': number;
    readonly '4': number;
    readonly '5': number;
    readonly '6': number;
    readonly '7': number;
    readonly '8': number;
    readonly '9': number;
    readonly '10': number;
    readonly '12': number;
    readonly '16': number;
    readonly '24': number;
  };
  readonly layout: {
    readonly gutter: number;
    readonly sectionY: number;
    readonly gapCard: number;
    readonly gapSplit: number;
    readonly container: number;
    readonly containerNarrow: number;
    readonly containerWide: number;
    readonly containerSite: number;
    readonly containerMedia: number;
    readonly navH: number;
    readonly heroMinH: number;
    readonly featureRowH: number;
    readonly featureMockH: number;
    readonly showcasePanelH: number;
    readonly heroFieldW: number;
  };
  readonly control: {
    readonly hitMin: number;
    readonly sm: number;
    readonly md: number;
    readonly lg: number;
  };
  readonly grid: {
    readonly cols: number;
    readonly gutter: number;
    readonly maxW: number;
    readonly readW: number;
    readonly masterW: number;
    readonly kpiH: number;
  };
  readonly density: {
    readonly rowH: number;
    readonly cardPad: number;
    readonly gap: number;
    readonly compactRowH: number;
    readonly compactCardPad: number;
    readonly compactGap: number;
  };
  readonly logo: {
    readonly sm: number;
    readonly md: number;
    readonly lg: number;
    readonly xl: number;
  };
  readonly surface: {
    readonly canvas: string;
    readonly card: string;
    readonly raised: string;
    readonly muted: string;
  };
  readonly role: {
    readonly textPrimary: string;
    readonly textSecondary: string;
    readonly borderSubtle: string;
    readonly accent: string;
    readonly success: string;
    readonly warning: string;
    readonly danger: string;
  };
  readonly diagram: {
    readonly surface: string;
    readonly root: string;
    readonly border: string;
    readonly core: string;
    readonly coreW: number;
    readonly text: string;
    readonly muted: string;
  };
  readonly shadow: {
    readonly sm: {
      readonly shadowColor: string;
      readonly shadowOffset: {
        readonly width: number;
        readonly height: number;
      };
      readonly shadowOpacity: number;
      readonly shadowRadius: number;
      readonly elevation: number;
    };
    readonly float: {
      readonly shadowColor: string;
      readonly shadowOffset: {
        readonly width: number;
        readonly height: number;
      };
      readonly shadowOpacity: number;
      readonly shadowRadius: number;
      readonly elevation: number;
    };
    readonly overlay: {
      readonly shadowColor: string;
      readonly shadowOffset: {
        readonly width: number;
        readonly height: number;
      };
      readonly shadowOpacity: number;
      readonly shadowRadius: number;
      readonly elevation: number;
    };
  };
  readonly z: {
    readonly nav: number;
    readonly sheet: number;
    readonly modal: number;
    readonly dropdown: number;
    readonly toast: number;
    readonly tooltip: number;
  };
  readonly motion: {
    readonly duration: {
      readonly fast: number;
      readonly base: number;
      readonly slow: number;
    };
    readonly easing: {
      readonly standard: readonly [number, number, number, number];
      readonly decel: readonly [number, number, number, number];
      readonly emphasized: readonly [number, number, number, number];
    };
    readonly panel: {
      readonly dur: number;
      readonly ease: readonly [number, number, number, number];
    };
    readonly overlay: {
      readonly dur: number;
      readonly ease: readonly [number, number, number, number];
    };
    readonly segmented: {
      readonly dur: number;
      readonly ease: readonly [number, number, number, number];
    };
    readonly disclosure: {
      readonly dur: number;
      readonly chevron: number;
      readonly ease: readonly [number, number, number, number];
    };
    readonly crossfade: number;
  };
  readonly shell: {
    readonly rail: {
      readonly w: number;
      readonly wMin: number;
      readonly wMax: number;
    };
    readonly sidebar: {
      readonly w: number;
      readonly wMin: number;
      readonly wMax: number;
    };
    readonly inspector: {
      readonly w: number;
      readonly wMin: number;
      readonly wMax: number;
    };
    readonly canvas: {
      readonly wMin: number;
    };
    readonly toolbar: {
      readonly h: number;
      readonly hCompact: number;
    };
    readonly hitFine: number;
    readonly backdrop: {
      readonly blur: number;
      readonly opacity: number;
    };
  };
  readonly mobile: {
    readonly frame: {
      readonly width: number;
      readonly height: number;
    };
    readonly header: {
      readonly height: number;
    };
    readonly bottomBar: {
      readonly height: number;
    };
    readonly drawer: {
      readonly width: number;
    };
    readonly fab: {
      readonly size: number;
    };
    readonly touch: {
      readonly min: number;
      readonly default: number;
      readonly terminal: number;
      readonly large: number;
    };
    readonly content: {
      readonly padding: number;
      readonly gap: number;
    };
  };
  readonly typography: {
    readonly display: {
      readonly fontSize: number;
      readonly lineHeight: number;
      readonly fontWeight: string;
    };
    readonly h3: {
      readonly fontSize: number;
      readonly lineHeight: number;
      readonly fontWeight: string;
    };
    readonly titleMd: {
      readonly fontSize: number;
      readonly lineHeight: number;
      readonly fontWeight: string;
    };
    readonly bodyLg: {
      readonly fontSize: number;
      readonly lineHeight: number;
      readonly fontWeight: string;
    };
    readonly body: {
      readonly fontSize: number;
      readonly lineHeight: number;
      readonly fontWeight: string;
    };
    readonly cta: {
      readonly fontSize: number;
      readonly lineHeight: number;
      readonly fontWeight: string;
    };
    readonly label: {
      readonly fontSize: number;
      readonly lineHeight: number;
      readonly fontWeight: string;
    };
  };
};
export type OrganonNativeMobile = {
  readonly frame: {
    readonly width: number;
    readonly height: number;
  };
  readonly header: {
    readonly height: number;
  };
  readonly bottomBar: {
    readonly height: number;
  };
  readonly drawer: {
    readonly width: number;
  };
  readonly fab: {
    readonly size: number;
  };
  readonly touch: {
    readonly min: number;
    readonly default: number;
    readonly terminal: number;
    readonly large: number;
  };
  readonly content: {
    readonly padding: number;
    readonly gap: number;
  };
};
export declare const light: OrganonNativeTheme;
export declare const dark: OrganonNativeTheme;
export declare const mobile: OrganonNativeMobile;
