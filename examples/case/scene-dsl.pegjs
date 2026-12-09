// 场景 DSL：key = value；value 支持 res:// 资源引用、时间线 a:b,c:d、布尔、数字、普通字符串
start
  = _ pairs:line* _ {
      const out = {};
      for (const pair of pairs) out[pair[0]] = pair[1];
      return out;
    }

line = _ key:key _ "=" _ value:value _ nl? { return [key, value]; }

key = $([A-Za-z_][A-Za-z0-9_]*)

value
  = refValue
  / timelineValue
  / "true" { return true; }
  / "false" { return false; }
  / n:$([0-9]+ ("." [0-9]+)?) { return Number(n); }
  / '"' s:$([^"]*) '"' { return s; }
  / s:$([^\r\n]+) { return s.trim(); }

refValue = "res://" p:$([A-Za-z0-9_./-]+) { return { "$ref": "res://" + p }; }

timelineValue
  = first:frame rest:(_ "," _ frame)* {
      return { "$timeline": [first, ...rest.map((r) => r[3])] };
    }

frame = t:number _ ":" _ v:number { return { time: Number(t), value: Number(v) }; }

number = $([0-9]+ ("." [0-9]+)?)
nl = "\r\n" / "\n" / "\r"
_ = [ \t]*
