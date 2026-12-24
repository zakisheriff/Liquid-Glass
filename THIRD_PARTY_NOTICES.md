# Third-party notices

## Phosphor Icons

The interface icons in `demo/public/icons` and the search / clear masks in
`src/components/internal/inputSymbols.ts` are from Phosphor Icons
(https://phosphoricons.com, version 2.1.1), used under the MIT License:

    MIT License
    
    Copyright (c) 2023 Phosphor Icons
    
    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:
    
    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.
    
    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.

## Liquid Glass (unzoid)

How the tab bar's lens bends icons and the bar's edge at its rim (`curlPull` in
`src/engine/refraction.ts`, and `src/engine/bentEdge.ts`) follows the optics of
https://github.com/unzoid/liquid-glass, used under the MIT License:

    MIT License

    Copyright (c) 2026 Glass HQ
    Copyright (c) 2026 unzoid
    Copyright (c) 2026 ktiays (UiUi)
    Copyright (c) 2025-2026 ktiays (IPR)
    Copyright (c) 2024-Present ktiays (Respring)

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:
    
    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.
    
    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.

## Liquid Glass UI

`src/vendor/liquid-glass-ui` holds the WebGL engine, page snapshot and glass
surface from https://github.com/bilalgursen/liquid-glass, which draw the inside
of the tab bar, segmented control and agent tab bar lenses. `dom-snapshot.ts`
is changed where marked. Used under the MIT License:

    MIT License

    Copyright (c) 2026 Bilal Abdullah Gürşen

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.

Its glass material and lens bend adapt work under the same MIT License by:

    Copyright (c) 2026 Glass HQ
    Copyright (c) 2026 unzoid
    Copyright (c) 2026 ktiays (UiUi)
    Copyright (c) 2025-2026 ktiays (IPR)
    Copyright (c) 2024-Present ktiays (Respring)

## Fonts

No font files are shipped. Text uses the visitor's system font (SF Pro on
Apple devices) and falls back to Inter (SIL Open Font License) loaded from
Google Fonts on the demo site.
