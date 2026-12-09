// 示例 DSL 语法（Peggy/PEG.js）。核心内置编译：条目 source="dsl" + grammar="本文件"
// 每行 key = value；value 支持 true/false、整数、双引号字符串、裸字符串。
start
  = first:line rest:(nl line)* nl? {
      const out = {};
      for (const pair of [first, ...rest.map((r) => r[1])]) {
        out[pair[0]] = pair[1];
      }
      return out;
    }

line = _ key:key _ "=" _ value:value _ { return [key, value]; }

key = $([a-zA-Z_][a-zA-Z0-9_]*)

value
  = "true" { return true; }
  / "false" { return false; }
  / n:$([0-9]+) { return parseInt(n, 10); }
  / '"' s:$([^"]*) '"' { return s; }
  / s:$([^ \t]+) { return s; }

nl = "\r\n" / "\n" / "\r"
_ = [ \t]*
