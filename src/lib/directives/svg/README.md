# DcfSvgDirective (`ngx-decaf-svg`)

Inlines a local SVG asset through `NgxMediaService`, which sanitizes the SVG before insertion.
The directive accepts only local `.svg` paths; it ignores remote URLs, protocol-relative URLs,
path traversal, backslashes, and other file types.

```html
<div ngx-decaf-svg="/assets/icons/search.svg"></div>
```
