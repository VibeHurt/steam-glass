# Steam Glass

> [!IMPORTANT]
> **Steam Glass Acrylic is required for the full glass effect.** Without the plugin, native window transparency and blur do not work. Install the full bundle and enable the plugin in Millennium. The CSS styling remains available on its own.

**Steam Glass** is a translucent Millennium theme for the Steam desktop client. It gives the Library, Store, and Community a consistent look, with customizable accent colors and text readability options. Steam Glass supports native Windows Acrylic on Windows 11.

## Preview

![Steam Glass in action. The Library panels pick up the changing desktop colors.](assets/demo.gif)

## Features

- Translucent panels in the Library, on Store pages, and across Friend Activity, Workshop, and Discussions.
- A shared accent color with an optional separate accent for dialogs and secondary windows.
- Adjustable text color and shadows. Achievement and Library news dialogs use a denser background for readability.
- Native Windows Acrylic blur for supported windows when the plugin is enabled.

## Installation

Install Millennium for Steam first. Native Acrylic blur requires Windows 11 with **Transparency effects** enabled.

| Archive | Contents |
| --- | --- |
| `steam-glass-full.zip` | The theme and the Steam Glass Acrylic plugin. Use this for a first installation with native blur. |
| `steam-glass.zip` | The theme alone. Use this to update the theme when Steam Glass Acrylic is already installed. |

1. Download an archive from **Releases** and close Steam through **Steam → Exit**.
2. Open the `millennium` folder next to `steam.exe`. For the full bundle, extract the `themes` and `plugins` folders into `millennium`. For the theme-only archive, extract the `steam-glass` folder into `millennium/themes`.
3. Launch Steam and select **Steam Glass** in Millennium's theme settings. To enable native blur, enable **Steam Glass Acrylic** and allow theme scripts.
4. Restart Steam.

The theme manifest should be at `millennium/themes/steam-glass/skin.json`. The full bundle also installs `millennium/plugins/steam-glass-acrylic/plugin.json`. Millennium may show a dependency warning when the plugin is absent. You can continue using the theme without native window blur.

## Settings

Open **Millennium → Themes → Steam Glass → Configure → Appearance**.

| Setting | Default | What it changes |
| --- | --- | --- |
| Steam Accent | Custom Color | The accent across the client, including Downloads. Choose a custom color, the Windows accent, the Millennium accent, or Steam blue. |
| Secondary Window Accent | Shared Accent | The accent for Steam settings, game properties, and other supported windows. A separate color is optional. |
| Text Shadow | Soft Shadow | Improves text readability over translucent panels. |
| Text Color | Lightened | Improves contrast for secondary text. |

Set custom colors on the **Colors** tab. The Windows accent option requires theme scripts.

## Upgrading from an older build

Exit Steam. Move the old `TranslucentWindowsBlur` theme folder out of `millennium/themes` and the `steam-acrylic-local` plugin folder out of `millennium/plugins`. Install the full bundle, then select **Steam Glass** and enable **Steam Glass Acrylic** again. Millennium stores theme settings under the folder name, so you may need to reapply your preferences.

## Feedback

If something looks wrong, open an issue with the affected page or window, your Steam, Millennium, and theme versions, and a screenshot with personal information removed.

Created by **VibeHurt** with AI assistance.
