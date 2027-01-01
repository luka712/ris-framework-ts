# Third-party notices

`ris-framework` is distributed under the Apache License 2.0 (see `LICENSE` and `NOTICE`). Copyright 2026 Luka Erkapic.

The published library depends on [`ris-ktx2`](https://github.com/luka712/ris-ktx2-ts) as an external dependency. `ris-ktx2` is MIT licensed. Copyright (c) 2026 Luka Erkapic.

`ris-ktx2` ships separate single-threaded and multi-threaded WebAssembly files (`ris_ktx2.wasm` and `ris_ktx2_mt.wasm`) that include Khronos libktx, produced from [KTX-Software](https://github.com/KhronosGroup/KTX-Software). The Apache License 2.0 text is in `LICENSES/Apache-2.0.txt`.

## Khronos KTX-Software

Copyright 2010-2024 The Khronos Group Inc. and contributors.

SPDX-License-Identifier: Apache-2.0

https://github.com/KhronosGroup/KTX-Software

Upstream license overview (v4.4.2): https://github.com/KhronosGroup/KTX-Software/blob/v4.4.2/LICENSE.md

KTX-Software bundles other projects, including basis_universal. Those C/C++ sources are not redistributed as source here; they are compiled into `ris_ktx2.wasm` and `ris_ktx2_mt.wasm`, which the external `ris-ktx2` dependency ships.

## Basis Universal

Copyright Binomial LLC.

SPDX-License-Identifier: Apache-2.0

https://github.com/BinomialLLC/basis_universal
