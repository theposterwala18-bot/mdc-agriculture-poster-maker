# Static share previews
Every public catalogue route gets its own stable HTTPS /share/<id>.html. The HTML's
metadata and visible poster thumbnail are static, even without JavaScript. Its Edit
button points at the exact already-shipped editor route. Existing direct editor links
are unchanged. No personal text, uploaded photo, session, payment, tracking, or
server runtime is used. A page is not created for retired or unknown IDs.

The deploy workflow and Verify V9 Gallery workflow generate the complete current
set after verified gallery unpacking (Python 3.12, Pillow 11.3.0). The generated
HTML/JPEG files are not checked into Git; deployment uploads dist including them.

For local gallery and share testing:
```sh
python3 -m pip install Pillow==11.3.0
npm run share:generate
node --test tests/*.test.mjs
npm run build
```
The ordinary legacy Vite test/build remains usable without Python; to preview
the static sharing pages locally, run share:generate first. Vite postbuild copies
the generated pages into preview-build when available.
Social JPEGs have a square matte and no cropping of the source design. The image
is a public gallery thumbnail preview, not a user's paid HD export. Actual social
platform cache/rendering must be checked after publication (not simulated by sending
messages or posting to accounts during local QA).
