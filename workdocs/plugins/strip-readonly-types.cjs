exports.handlers = {
  beforeParse: function (e) {
    if (typeof e.source !== "string") {
      return;
    }
    e.source = e.source
      .replace(/@(param|return|type|typedef|property) \{readonly /g, "@$1 {")
      .replace(/@(param|return|type|typedef|property) \{Array<readonly /g, "@$1 {Array<")
      .replace(
        /@(param|return|type|typedef|property) \{([A-Za-z_$][\w$.]*)\["([^"\]]+)"\]\}/g,
        "@$1 {$2.$3}"
      )
      .replace(
        /(@(?:param|return|type|typedef|property) \{[^@]*?)\((string\s*&\s*\{\})\)/g,
        "$1string"
      )
      .replace(
        /@(param|return|type|typedef|property) \{([^@]+?)\}/g,
        function (match, tag, type) {
          const fixed = type
            .replace(/^[A-Za-z_$][\w$.]*\s+is\s+/, "")
            .replace(
              /([A-Za-z_$][\w$.]*)\[("([^"\]]+)"|'([^'\]]+)')\]/g,
              "$1.$3$4"
            );
          const jsdocSafe = fixed
            .replace(/\breadonly\s+/g, "")
            .replace(/typeof import\([^)]*\)/g, "object")
            .replace(/\btypeof\s+[A-Za-z_$][\w$.]*/g, "object")
            .replace(/\bkeyof\s+[A-Za-z_$][\w$.]*/g, "string")
            .replace(/\[([^\[\]]*,[^\[\]]*)\]/g, function (_m, items) {
              return "Array<".concat(items.split(",").map((i) => i.trim()).join("|"), ">");
            })
            .replace(/([A-Za-z_$][\w$.]*(?:<[^<>]*>)?)\[\]/g, "Array<$1>")
            .replace(/(Array<(?:[^<>]|<[^<>]*>)*>)\[\]/g, "Array<$1>")
            .replace(/(Array<(?:[^<>]|<[^<>]*>)*>)\[\]/g, "Array<$1>")
            .replace(/^\([^)]*\)\s*=>.*$/, "Function")
            .replace(/\(([A-Za-z_$][\w$.<> |"'`]*)\s*&\s*\{\s*\}\)/g, "$1")
            .replace(/^\(([^()]*)\)$/, "$1");
          return jsdocSafe === type ? match : "@".concat(tag, " {", jsdocSafe, "}");
        }
      );
  },
};
