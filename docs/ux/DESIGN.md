# Design: Book Swap theme

The single source for colors, type, shapes and spacing. Screens and mockups use the roles below,
never the hex values. Spec item: M10. Plan: [`docs/plans/m3-theme.md`](../plans/m3-theme.md).

## Direction

Clean and smart with a soft touch: petrol leads, pastel lavender accents, surfaces stay light and quiet.

| | Color | Used for |
| --- | --- | --- |
| Seed | Petrol `#005453` | primary and the neutral surfaces |
| Accent | Pastel lavender `#CDB9F0` | secondary and tertiary |

The schemes were generated with Google's `material-color-utilities` 0.4.0 (tonal spot), with the
primary softened (chroma 30) and the secondary and tertiary palettes taken from the accent.
The seed and the accent are inputs: they do not appear in the schemes as they are.

## Color roles

| Role | Light | Dark |
| --- | --- | --- |
| `primary` | `#246867` | `#91D2D0` |
| `onPrimary` | `#FFFFFF` | `#003736` |
| `primaryContainer` | `#ADEEEC` | `#00504F` |
| `onPrimaryContainer` | `#00504F` | `#ADEEEC` |
| `inversePrimary` | `#91D2D0` | `#246867` |
| `secondary` | `#635B70` | `#CDC2DB` |
| `onSecondary` | `#FFFFFF` | `#342D40` |
| `secondaryContainer` | `#E9DEF8` | `#4B4358` |
| `onSecondaryContainer` | `#4B4358` | `#E9DEF8` |
| `tertiary` | `#675686` | `#D1BDF5` |
| `onTertiary` | `#FFFFFF` | `#372855` |
| `tertiaryContainer` | `#EBDDFF` | `#4E3E6D` |
| `onTertiaryContainer` | `#4E3E6D` | `#EBDDFF` |
| `background` | `#F4FBF9` | `#0E1514` |
| `onBackground` | `#161D1C` | `#DDE4E3` |
| `surface` | `#F4FBF9` | `#0E1514` |
| `onSurface` | `#161D1C` | `#DDE4E3` |
| `surfaceVariant` | `#DAE5E3` | `#3F4948` |
| `onSurfaceVariant` | `#3F4948` | `#BEC9C7` |
| `surfaceTint` | `#246867` | `#91D2D0` |
| `inverseSurface` | `#2B3231` | `#DDE4E3` |
| `inverseOnSurface` | `#ECF2F1` | `#2B3231` |
| `error` | `#BA1A1A` | `#FFB4AB` |
| `onError` | `#FFFFFF` | `#690005` |
| `errorContainer` | `#FFDAD6` | `#93000A` |
| `onErrorContainer` | `#93000A` | `#FFDAD6` |
| `outline` | `#6F7978` | `#889392` |
| `outlineVariant` | `#BEC9C7` | `#3F4948` |
| `scrim` | `#000000` | `#000000` |
| `surfaceBright` | `#F4FBF9` | `#343A3A` |
| `surfaceDim` | `#D5DBDA` | `#0E1514` |
| `surfaceContainerLowest` | `#FFFFFF` | `#090F0F` |
| `surfaceContainerLow` | `#EFF5F4` | `#161D1C` |
| `surfaceContainer` | `#E9EFEE` | `#1A2120` |
| `surfaceContainerHigh` | `#E3E9E8` | `#252B2B` |
| `surfaceContainerHighest` | `#DDE4E3` | `#2F3636` |

Contrast was checked on 32 text and background pairs. The lowest is 6.1:1 in light
(`primary on surface`) and 5.0:1 in dark (`inversePrimary on inverseSurface`). The minimum we accept is 4.5:1.

## Where each color goes

| Element | Roles |
| --- | --- |
| Main button, FAB | `primary` / `onPrimary` |
| Selected tab in the navigation bar | `secondaryContainer` / `onSecondaryContainer` |
| Book card | `surfaceContainerLowest` / `onSurface` with an `outlineVariant` border, details in `onSurfaceVariant` |
| Error message | `errorContainer` / `onErrorContainer`, always with an icon and text |

### Book status

| Status | Label on a card | Pin on the map |
| --- | --- | --- |
| available | `primaryContainer` / `onPrimaryContainer` | `primary` |
| reserved | `tertiaryContainer` / `onTertiaryContainer` | `tertiary` |
| given | `surfaceVariant` / `onSurfaceVariant` | `outline` |

Status is never shown by color alone: the label has text, and each pin has its own icon.

## Dynamic color

On Android 12 and above the app uses the wallpaper colors, as the course brief requires. The schemes
above are the fallback on older devices, and the ones shown in the mockups. Roles keep their meaning
in both cases, so a screen that uses roles needs no change.

## Typography

The system font, which covers Hebrew and English. Material 3 sizes, by role:

| Role | Size / line height (sp) | Used for |
| --- | --- | --- |
| `headlineSmall` | 24 / 32 | book title on the details screen |
| `titleLarge` | 22 / 28 | top app bar |
| `titleMedium` | 16 / 24 | book title on a card |
| `bodyLarge` | 16 / 24 | description, text fields |
| `bodyMedium` | 14 / 20 | author, distance, note |
| `labelLarge` | 14 / 20 | buttons |
| `labelMedium` | 12 / 16 | status label, navigation bar |

## Shapes, spacing and sizes

| Token | Values |
| --- | --- |
| Corners | small 8 dp (status label), medium 12 dp (card), large 16 dp (sheet, dialog) |
| Spacing | xs 4, s 8, m 12, l 16, xl 24, xxl 32 dp |
| Icons | 20 and 24 dp |
| Touch target | at least 48 dp |
| Content width | at most 600 dp, centered on wide screens |
